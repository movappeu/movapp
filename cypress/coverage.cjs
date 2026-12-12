const { createCoverageMap } = require('istanbul-lib-coverage');
const { createContext } = require('istanbul-lib-report');
const { createSourceMapStore } = require('istanbul-lib-source-maps');
const { create } = require('istanbul-reports');

module.exports = (on) => {
  const coverage = createCoverageMap({});

  on('task', {
    collectCoverage(pages) {
      pages.forEach((page) => coverage.merge(JSON.parse(page)));
      return null;
    },
  });

  on('after:run', async () => {
    if (coverage.files().length === 0) {
      throw new Error('No browser coverage collected. Start Next.js with MOVAPP_COVERAGE=1 and run Cypress again.');
    }

    const coverageMap = await createSourceMapStore().transformCoverage(coverage);
    const context = createContext({ dir: 'coverage/cypress', coverageMap });
    for (const format of ['html', 'json-summary', 'text-summary']) {
      create(format).execute(context);
    }
  });
};
