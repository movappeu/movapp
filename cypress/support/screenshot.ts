const visibleImages = (body: HTMLBodyElement) => {
  const { clientHeight, clientWidth } = body.ownerDocument.documentElement;
  return [...body.querySelectorAll('img')].filter((image) => {
    const { width, height, top, bottom, left, right } = image.getBoundingClientRect();
    return width > 0 && height > 0 && top < clientHeight && bottom > 0 && left < clientWidth && right > 0;
  });
};

export const screenshot = (name: string) => {
  let screenshotPath: string;
  cy.document().then((document) => document.fonts.ready);
  cy.get('body').then(($body) => {
    if ($body.find('footer').length) cy.get('footer a[href*="template=feedback.yml"]', { timeout: 15000 }).should('be.visible');
  });
  cy.get<HTMLBodyElement>('body', { timeout: 15000 })
    .should(($body) => {
      for (const image of visibleImages($body[0])) {
        expect(image.naturalWidth, image.alt || image.src).to.be.greaterThan(1);
      }
    })
    .then(($body) => Promise.all(visibleImages($body[0]).map((image) => image.decode())));
  cy.screenshot(name, {
    capture: 'viewport',
    overwrite: true,
    onAfterScreenshot: (_, props) => {
      screenshotPath = props.path;
    },
  }).then(() => cy.task('compareScreenshot', { name, screenshotPath }));
};
