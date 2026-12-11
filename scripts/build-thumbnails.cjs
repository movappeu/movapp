const { readdir, readFile, mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { decodeBuffer, encodeWebp, resize, rotate } = require('next/dist/server/lib/squoosh/impl');
const { getOrientation, Orientation } = require('next/dist/compiled/get-orientation');
const { thumbnailSizes, thumbnailPath, originalPhotos } = require('../utils/thumbnails.cjs');

const rotations = {
  [Orientation.RIGHT_TOP]: 1,
  [Orientation.BOTTOM_RIGHT]: 2,
  [Orientation.LEFT_BOTTOM]: 3,
};

async function buildThumbnails(directory, extension, displayWidth) {
  const files = await readdir(path.join('out', directory));
  for (const file of files.filter((name) => name.endsWith(extension))) {
    const source = `${directory}/${file}`;
    if (originalPhotos.includes(source)) continue;

    const buffer = await readFile(path.join('out', source));
    const orientation = rotations[await getOrientation(buffer)];
    const decoded = await decodeBuffer(buffer);
    const original = orientation ? await rotate(decoded, orientation) : decoded;
    for (const width of thumbnailSizes[displayWidth]) {
      const target = path.join('out', thumbnailPath(source, width));
      const image = original.width > width ? await resize({ image: original, width, height: 0 }) : original;
      const optimized = await encodeWebp(image, { quality: 75 });
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, optimized);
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
