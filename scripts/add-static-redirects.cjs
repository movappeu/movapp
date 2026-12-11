const { copyFile, cp, mkdir, readdir, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { loadEnvConfig } = require('@next/env');

loadEnvConfig(process.cwd());
const { basePath, country, redirects } = require('../utils/static-config.cjs');

const output = 'out';
const escapeAttribute = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

async function writeRedirect(source, destination) {
  const target = destination.startsWith('/') ? `${basePath}${destination}` : destination;
  const targetUrl = JSON.stringify(target).replace(/</g, '\\u003c');
  const targetAttribute = escapeAttribute(target);
  const directory = path.join(output, source);
  await mkdir(directory, { recursive: true });
  await writeFile(
    path.join(directory, 'index.html'),
    `<!doctype html>
<html><head><meta charset="utf-8"><title>Movapp</title><meta name="robots" content="noindex">
<script>
const target = new URL(${targetUrl}, location.origin);
if (location.search) target.search += (target.search ? '&' : '?') + location.search.slice(1);
if (location.hash && !target.hash) target.hash = location.hash;
location.replace(target.href);
</script>
<meta http-equiv="refresh" content="0;url=${targetAttribute}"></head>
<body><a href="${targetAttribute}">Movapp</a></body></html>\n`
  );
}

async function addLocaleAliases(source, target, segments = []) {
  const entries = await readdir(path.join(output, target, ...segments), { withFileTypes: true });
  if (entries.some((entry) => entry.isFile() && entry.name === 'index.html')) {
    const slug = segments.length ? `/${segments.map(encodeURIComponent).join('/')}` : '';
    await writeRedirect(path.join(source, ...segments), `${target}${slug}` || '/');
  }
  for (const entry of entries) {
    if (entry.isDirectory() && (segments.length || !['uk', 'ua', country, '_next'].includes(entry.name))) {
      await addLocaleAliases(source, target, [...segments, entry.name]);
    }
  }
}

async function main() {
  // Next emits /404/index.html with directory output. Pages looks for /404.html.
  await copyFile(path.join(output, '404', 'index.html'), path.join(output, '404.html'));
  await Promise.all(Object.entries(redirects).map(([source, destination]) => writeRedirect(source, destination)));
  await addLocaleAliases('/ua', '/uk');
  await addLocaleAliases(`/${country}`, '');
  await cp('singpost', path.join(output, 'singpost'), { recursive: true });
  await writeFile(path.join(output, '.nojekyll'), '');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
