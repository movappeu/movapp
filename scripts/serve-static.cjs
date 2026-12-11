const { stat } = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const { createServer } = require('node:http');
const { extname, resolve, sep } = require('node:path');

const contentTypes = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

async function getFileStats(file) {
  try {
    return await stat(file);
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
  }
}

function sendFile(request, response, file, size, status) {
  response.writeHead(status, {
    'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream',
    'Content-Length': size,
  });
  if (request.method === 'HEAD') return response.end();
  createReadStream(file)
    .on('error', (error) => response.destroy(error))
    .pipe(response);
}

async function startStaticServer({ port = 3000, root = 'out', basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '' } = {}) {
  const host = '127.0.0.1';
  const staticRoot = resolve(root);
  const index = await getFileStats(resolve(staticRoot, 'index.html'));
  if (!index?.isFile()) throw new Error(`Build the static site before serving ${staticRoot}`);

  const notFound = resolve(staticRoot, '404.html');
  const notFoundStats = await getFileStats(notFound);
  const server = createServer(async (request, response) => {
    if (request.method !== 'HEAD' && request.method !== 'GET') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    let url;
    let pathname;
    try {
      url = new URL(request.url, 'http://localhost');
      pathname = decodeURIComponent(url.pathname);
      if (pathname.includes('\0')) throw new URIError('Invalid path');
    } catch {
      response.writeHead(400).end();
      return;
    }

    try {
      if (pathname === basePath || pathname.startsWith(`${basePath}/`)) {
        const file = resolve(staticRoot, `.${pathname.slice(basePath.length)}`);
        if (file === staticRoot || file.startsWith(`${staticRoot}${sep}`)) {
          const stats = await getFileStats(file);
          if (stats?.isDirectory()) {
            const directoryIndex = resolve(file, 'index.html');
            const directoryIndexStats = await getFileStats(directoryIndex);
            if (directoryIndexStats?.isFile()) {
              if (!url.pathname.endsWith('/')) {
                response.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
                return;
              }
              return sendFile(request, response, directoryIndex, directoryIndexStats.size, 200);
            }
          } else if (stats?.isFile() && !url.pathname.endsWith('/')) {
            return sendFile(request, response, file, stats.size, 200);
          }
        }
      }

      if (notFoundStats?.isFile()) return sendFile(request, response, notFound, notFoundStats.size, 404);
      response.writeHead(404).end();
    } catch (error) {
      console.error(error);
      response.writeHead(500).end();
    }
  });

  await new Promise((resolveListen, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolveListen);
  });
  return { server, origin: `http://${host}:${server.address().port}` };
}

if (require.main === module) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  startStaticServer({ port: Number(process.env.PORT ?? 3000), basePath })
    .then(({ origin }) => console.log(`Static site at ${origin}${basePath}/`))
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}

module.exports = { startStaticServer };
