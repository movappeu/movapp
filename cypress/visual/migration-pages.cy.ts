import { stubAudio } from '../support/audio';
import { screenshot } from '../support/screenshot';
import { cs, uk, url } from '../support/site';

const predictableGame = (window: Cypress.AUTWindow) => {
  cy.stub(window.Math, 'random').returns(0.42);
  stubAudio(window);
};

describe('Additional page and interaction baselines', () => {
  beforeEach(() => cy.viewport(1440, 900));

  const views = [
    { path: '/dictionary', name: 'dictionary-categories', selector: 'main button', text: 'Základní fráze' },
    { path: '/uk/dictionary', name: 'dictionary-uk', selector: 'main h1', text: uk.dictionary_page.title.cs },
    { path: '/exercise', name: 'exercise-setup', selector: 'main button', text: 'Základy' },
    { path: '/kids/stories', name: 'story-catalogue', selector: 'main a', text: 'O červené Karkulce' },
    { path: '/wiki', name: 'wiki-index', selector: 'main h1', text: 'Zdroje a návody pro učení ukrajinštiny' },
    { path: '/dictionary/pdf/recdabyHkJhGf7U5D', name: 'dictionary-print', selector: 'h1', text: 'Základní fráze' },
    { path: '/kids/pdf/uk', name: 'coloring-print', selector: 'table p', text: 'panenka' },
    { path: '/uk/kids/stories/pdf/cervena-karkulka', name: 'story-print', selector: 'table tr', text: 'Червона Шапочка' },
    { path: '/kiosk/game/slovicka', name: 'kiosk-vocabulary', selector: 'p', text: 'panenka' },
    { path: '/uk/kiosk/game/stories', name: 'kiosk-story-catalogue', selector: 'p', text: uk.header.forkids_stories },
    { path: '/uk/kiosk/stories/cervena-karkulka', name: 'kiosk-story-reader', selector: 'h2', text: 'Червона Шапочка' },
  ];

  for (const { path, name, selector, text } of views) {
    it(`matches ${name}`, () => {
      cy.visit(url(path));
      cy.contains(selector, text).should('be.visible');
      screenshot(name);
    });
  }

  it('matches the dictionary export dialog', () => {
    cy.visit(url('/dictionary'));
    cy.contains('main button', 'Základní fráze').click();
    cy.contains('[role="region"] button', cs.export_translations.export_phrases).click();
    cy.contains('[role="dialog"] h2', 'Exportovat Základní fráze').parent().should('have.css', 'opacity', '1');
    cy.get('[role="dialog"]').find('[data-transition]').should('not.exist');
    cy.get('[role="dialog"] code')
      .then(($preview) => {
        const preview = $preview[0];
        const { fonts } = preview.ownerDocument;

        expect(preview).to.have.css('font-family', '"Roboto Mono", monospace');
        return fonts.load('16px "Roboto Mono"', preview.textContent ?? '');
      })
      .should('not.be.empty');
    screenshot('dictionary-export-dialog');
  });

  it('matches the open mobile navigation', () => {
    cy.viewport(390, 844);
    cy.visit(url('/'));
    cy.get('header:visible > div').first().find('svg').click();
    cy.contains('header a:visible', cs.header.alphabet_link_name).should('be.visible');
    screenshot('navigation-mobile-open');
  });

  it('matches the Ukrainian dictionary on mobile', () => {
    cy.viewport(390, 844);
    cy.visit(url('/uk/dictionary'));
    cy.contains('main h1', uk.dictionary_page.title.cs).should('be.visible');
    cy.get('#search').should('be.visible');
    screenshot('dictionary-uk-mobile');
  });

  it('matches the first exercise question', () => {
    cy.visit(url('/exercise'), { onBeforeLoad: predictableGame });
    cy.contains('main button', 'Základy').click();
    cy.contains('main button', 'Začít').click();
    cy.contains('main div', /^1\/10$/).should('be.visible');
    cy.get('main h5').closest('.opacity-0').should('have.css', 'opacity', '1');
    screenshot('exercise-question');
  });

  it('matches an image quiz question', () => {
    cy.visit(url('/kids/image-quiz'), { onBeforeLoad: predictableGame });
    cy.get('main article img').should('have.length', 3);
    screenshot('image-quiz');
  });

  it('matches a memory game after the cards are dealt', () => {
    cy.visit(url('/kids/memory-game'), { onBeforeLoad: predictableGame });
    const cards = 'main [class*="_board__"] > div';
    cy.get(cards).should('have.length', 16);
    cy.get(`${cards} [class*="_begin__"]`).should('not.exist');
    screenshot('memory-game');
  });
});

describe('Signpost baseline', { baseUrl: null }, () => {
  it('matches the country choices', () => {
    cy.viewport(1440, 900);
    cy.intercept('https://plausible.io/**', { body: '' });
    cy.visit('singpost/index.html');
    cy.contains('h1', 'We are Movapp.').should('be.visible');
    cy.document()
      .then(({ fonts }) => fonts.load('16px Roboto', 'We are Movapp. Nauč se ukrajinsky! Вивчай чеську!'))
      .should('not.be.empty');
    screenshot('country-signpost');
  });
});
