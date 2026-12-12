describe('Country signpost', { baseUrl: null }, () => {
  it('displays the language choices, their images and the contact link', () => {
    cy.intercept('https://plausible.io/**', { body: '' });
    cy.visit(Cypress.expose('signpostUrl') || 'singpost/index.html');
    cy.contains('h1', 'We are Movapp.').should('be.visible');
    for (const [domain, flag] of [
      ['movapp.cz', 'Czech'],
      ['sk.movapp.eu', 'Slovak'],
      ['pl.movapp.eu', 'Polish'],
    ]) {
      cy.contains('a', domain).should('have.attr', 'href', `https://${domain}/`);
      cy.get<HTMLImageElement>(`img[alt="${flag} flag"]`).should(($images) => expect($images[0].naturalWidth).to.be.greaterThan(0));
    }
    cy.get('a[href="mailto:pryvit@movapp.cz"]').should('be.visible');
  });
});
