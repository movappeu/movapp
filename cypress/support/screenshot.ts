export const screenshot = (name: string) => {
  let screenshotPath: string;
  cy.document().then((document) => document.fonts.ready);
  cy.get('body').then(($body) => {
    if ($body.find('footer').length) cy.get('footer button', { timeout: 15000 }).should('be.visible');
  });
  cy.get('body', { timeout: 15000 }).should(($body) => {
    const body = $body[0];
    const viewportHeight = body.ownerDocument.documentElement.clientHeight;
    for (const image of body.querySelectorAll('img')) {
      const bounds = image.getBoundingClientRect();
      if (bounds.width && bounds.height && bounds.top < viewportHeight && bounds.bottom > 0) {
        expect(image.naturalWidth, image.alt || image.src).to.be.greaterThan(1);
      }
    }
  });
  cy.screenshot(name, {
    capture: 'viewport',
    overwrite: true,
    onAfterScreenshot: (_, props) => {
      screenshotPath = props.path;
    },
  }).then(() => cy.task('compareScreenshot', { name, screenshotPath }));
};
