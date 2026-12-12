/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');

const baselineFolder = path.join(__dirname, 'visual', 'baselines');

module.exports = (on, updateBaselines) => {
  let pixelmatch;

  on('task', {
    async compareScreenshot({ name, screenshotPath }) {
      pixelmatch ??= (await import('pixelmatch')).default;
      if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid screenshot name: ${name}`);
      const baselinePath = path.join(baselineFolder, `${name}.png`);

      if (updateBaselines) {
        fs.mkdirSync(baselineFolder, { recursive: true });
        fs.copyFileSync(screenshotPath, baselinePath);
        return null;
      }

      if (!fs.existsSync(baselinePath)) throw new Error(`Missing screenshot baseline: ${baselinePath}`);

      const expected = PNG.sync.read(fs.readFileSync(baselinePath));
      const actual = PNG.sync.read(fs.readFileSync(screenshotPath));
      const { width, height } = expected;

      if (actual.width !== width || actual.height !== height) {
        throw new Error(`${name}: expected ${width}×${height}, received ${actual.width}×${actual.height}. See ${screenshotPath}`);
      }

      const diff = new PNG({ width, height });
      const changed = pixelmatch(expected.data, actual.data, diff.data, width, height, { threshold: 0.1 });
      const fraction = changed / (width * height);

      if (fraction > 0.001) {
        const diffPath = screenshotPath.replace(/\.png$/, '-diff.png');
        fs.writeFileSync(diffPath, PNG.sync.write(diff));
        throw new Error(`${name}: ${(fraction * 100).toFixed(3)}% of pixels differ (limit 0.100%). See ${diffPath}`);
      }

      return null;
    },
  });
};
