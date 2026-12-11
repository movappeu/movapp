import './commands';

if (Cypress.env('coverage')) {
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
    if (pages.size > 0) cy.task('collectCoverage', Array.from(pages), { log: false });
  });
}
