import { country, cs, pl, sk, uk, url } from '../support/site';

const messages = { cs, pl, sk }[country];

for (const [prefix, copy] of [
  ['', messages],
  ['/uk', uk],
] as const) {
  it(`shows the project description and links to the content license (${prefix ? 'uk' : country})`, () => {
    cy.visit(url(`${prefix}/about`));
    cy.contains('main h1', copy.about_page.title).should('be.visible');
    cy.get('main a[href="https://redtag.studio/"]').should('be.visible');
    cy.contains('main h2', copy.about_page.movapp_goal_title).should('be.visible');
    const licenseLanguage = prefix ? 'uk' : country === 'sk' ? 'cs' : country;
    cy.get(`main a[href="https://creativecommons.org/licenses/by-nc/4.0/deed.${licenseLanguage}"]`).should('be.visible');
  });
}
