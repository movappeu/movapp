const { readdir, mkdir } = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const { thumbnailSizes, thumbnailPath, originalPhotos } = require('../utils/thumbnails.cjs');

async function buildThumbnails(directory, extension, displayWidth) {
  const files = await readdir(path.join('out', directory));
  for (const file of files.filter((name) => name.endsWith(extension))) {
    const source = `${directory}/${file}`;
    if (originalPhotos.includes(source)) continue;

    const original = sharp(path.join('out', source)).autoOrient();
    for (const width of thumbnailSizes[displayWidth]) {
      const target = path.join('out', thumbnailPath(source, width));
      await mkdir(path.dirname(target), { recursive: true });
      await original.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 75 }).toFile(target);
    }
  }
}

async function main() {
  await buildThumbnails('/kids', '.jpg', 400);
  await buildThumbnails('/images/google-play-badge', '.png', 248);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
