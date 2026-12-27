import { cs, uk, url } from '../support/site';
import { screenshot } from '../support/screenshot';

describe('Czech visual baselines', () => {
  beforeEach(() => cy.viewport(1440, 900));

  const views = [
    { path: '/', name: 'home-desktop', selector: 'h1', text: 'Naučte se základy' },
    { path: '/alphabet', name: 'alphabet', selector: 'button', text: cs.alphabet_page.uk.name },
    { path: '/kids', name: 'kids-vocabulary', selector: 'p', text: 'panenka' },
    { path: '/about', name: 'about', selector: 'h1', text: cs.about_page.title },
    { path: '/contacts', name: 'contacts', selector: 'h1', text: cs.contacts_page.title },
    { path: '/apps', name: 'apps', selector: 'h1', text: cs.apps.download_app },
    { path: '/privacy-policy', name: 'privacy-policy', selector: 'h1', text: 'Movapp privacy policy' },
    { path: '/wiki/ukrajinstina-v-netflixu', name: 'wiki-article', selector: 'h1', text: 'Ukrajinština v Netflixu' },
    { path: '/uk/kids/stories/cervena-karkulka', name: 'story-reader', selector: 'h2', text: 'Червона Шапочка' },
    { path: '/alphabet/pdf/uk', name: 'alphabet-print', selector: 'h1', text: cs.alphabet_page.uk.name },
  ];

  for (const { path, name, selector, text } of views) {
    it(`matches ${name}`, () => {
      cy.visit(url(path));
      cy.contains(selector, text).should('be.visible');
      screenshot(name);
    });
  }

  it('matches the mobile home page', () => {
    cy.viewport(390, 844);
    cy.visit(url('/'));
    cy.contains('h1', 'Naučte se základy').should('be.visible');
    screenshot('home-mobile');
  });

  it('matches dictionary search results', () => {
    cy.visit(url('/dictionary'));
    cy.get('#search').type('dobry den').blur();
    cy.contains('.translation_text', 'Добрий день.').should('be.visible');
    screenshot('dictionary-search');
  });

  it('matches the kiosk menu after the tile images load', () => {
    cy.viewport(1440, 1000);
    cy.visit(url('/kiosk'));
    cy.get<HTMLImageElement>('a[href*="/kiosk/game/"] img').should(($images) => {
      expect($images).to.have.length(4);
      for (const image of $images) expect(image.naturalWidth).to.be.greaterThan(0);
    });
    screenshot('kiosk-menu');
  });

  it('matches the Ukrainian 404 page', () => {
    cy.visit(url('/uk/unknown-movapp-page'), { failOnStatusCode: false });
    cy.contains('main', uk.errors.pageNotFound).should('be.visible');
    screenshot('not-found-uk');
  });
});
