import { loadEnvConfig } from '@next/env';
import { defineConfig } from 'cypress';

const { combinedEnv } = loadEnvConfig(process.cwd());
const collectCoverage = process.env.MOVAPP_COVERAGE === '1';

export default defineConfig({
  env: { ...combinedEnv, coverage: collectCoverage },
  projectId: 'f2ps33',
  e2e: {
    baseUrl: 'http://localhost:3000',
    setupNodeEvents(on, config) {
      if (collectCoverage) {
        require('./cypress/coverage.cjs')(on);
      }
      require('./cypress/visual.cjs')(on, config.env.updateVisualBaselines === true);
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.name === 'electron' && browser.isHeadless) {
          launchOptions.preferences.width = 1600;
          launchOptions.preferences.height = 1120;
        }
        return launchOptions;
      });
      return config;
    },
    retries: {
      runMode: 3,
    },
    viewportHeight: 1080,
    viewportWidth: 1920,
    video: false,
    screenshotOnRunFailure: true,
  },
});
