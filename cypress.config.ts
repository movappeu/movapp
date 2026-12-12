import { loadEnvConfig } from '@next/env';
import { defineConfig } from 'cypress';

const { combinedEnv } = loadEnvConfig(process.cwd());
const collectCoverage = process.env.MOVAPP_COVERAGE === '1';

export default defineConfig({
  expose: {
    coverage: collectCoverage,
    NEXT_PUBLIC_COUNTRY_VARIANT: combinedEnv.NEXT_PUBLIC_COUNTRY_VARIANT ?? 'cs',
  },
  projectId: 'f2ps33',
  e2e: {
    baseUrl: 'http://localhost:3000',
    async setupNodeEvents(on, config) {
      if (collectCoverage) {
        const { default: registerCoverage } = await import('./cypress/coverage.cjs');
        registerCoverage(on);
      }
      const { default: registerVisualTasks } = await import('./cypress/visual.cjs');
      registerVisualTasks(on, config.expose.updateVisualBaselines === true || config.expose.updateVisualBaselines === 'true');
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium' && browser.name !== 'electron' && browser.isHeadless) {
          launchOptions.args.push('--window-size=1920,1120', '--force-device-scale-factor=1');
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
