import './commands';

if (Cypress.expose('coverage')) {
  let pages: Set<object>;

  beforeEach(() => {
    pages = new Set();
    cy.on('window:load', (window: Cypress.AUTWindow & { __coverage__?: object }) => {
      try {
        if (window.__coverage__) pages.add(window.__coverage__);
      } catch {
        // The browser blocks access to windows on external origins.
      }
    });
  });

  afterEach(() => {
    cy.then(() => {
      if (pages.size > 0) {
        const coverage = Array.from(pages, (page) => JSON.stringify(page));
        return cy.task('collectCoverage', coverage, { log: false });
      }
    });
  });
}
