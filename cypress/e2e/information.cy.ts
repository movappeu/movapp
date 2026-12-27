import { country, cs, expectPath, pl, sk, uk, url } from '../support/site';

const messages = { cs, pl, sk }[country];

for (const [prefix, copy] of [
  ['', messages],
  ['/uk', uk],
] as const) {
  describe(`Information pages (${prefix ? 'uk' : country})`, () => {
    it('provides contact details, social links and a feedback link', () => {
      cy.visit(url(`${prefix}/contacts`));
      cy.contains('main h1', copy.contacts_page.title).should('be.visible');
      cy.get(`main a[href="mailto:${copy.contacts_page.email_contact_link}"]`).should('be.visible');
      cy.get('footer a[href^="https://github.com/movappeu/movapp/issues/new"]').should('be.visible');
      cy.get('main a[href*="facebook.com/movappcz"]').should('be.visible');
    });

    it('links to both app stores from the desktop download page', () => {
      cy.visit(url(`${prefix}/apps`));
      cy.contains('main h1', copy.apps.download_app).should('be.visible');
      cy.get('main a[href^="https://apps.apple.com/"][href*="id1617768476"]').should('be.visible');
      cy.get('main a[href^="https://play.google.com/"][href*="id=cz.movapp.app"]').should('be.visible');
    });

    it('opens the privacy policy from a direct link', () => {
      cy.visit(url(`${prefix}/privacy-policy`));
      cy.contains('main h1', 'Movapp privacy policy').should('be.visible');
      cy.contains('main p', 'personal data').should('be.visible');
      expectPath(`${prefix}/privacy-policy`);
    });
  });
}

describe('Mobile app store redirects', () => {
  for (const [platform, userAgent, store] of [
    ['Android', 'Mozilla/5.0 (Linux; Android 13)', 'https://play.google.com/store/apps/details?id=cz.movapp.app*'],
    ['iOS', 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)', 'https://apps.apple.com/**/id1617768476*'],
  ]) {
    it(`opens the correct store for ${platform}`, () => {
      // Check the outbound request and keep Cypress on the app origin.
      cy.intercept('GET', store, { statusCode: 302, headers: { location: url('/privacy-policy') } }).as('store');
      cy.visit(url('/apps'));
      cy.window().then((window) => {
        Object.defineProperty(window.navigator, 'userAgent', { value: userAgent, configurable: true });
      });
      cy.contains('header a:visible', 'Українська').click();
      cy.wait('@store').then(({ response }) => expect(response?.statusCode).to.equal(302));
      cy.contains('main h1', 'Movapp privacy policy').should('be.visible');
    });
  }
});
