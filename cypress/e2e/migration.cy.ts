/// <reference types="cypress" />

import { basePath, country, cs, expectPath, pl, sk, uk, url } from '../support/site';

const variants = {
  cs: {
    messages: cs,
    dictionaryTitle: cs.dictionary_page.title.cs,
    language: 'Česky',
    category: 'Základní fráze',
    search: 'dobry den',
    greeting: 'Dobrý den.',
    toy: 'panenka',
  },
  sk: {
    messages: sk,
    dictionaryTitle: sk.dictionary_page.title.sk,
    language: 'Slovensky',
    category: 'Základné frázy',
    search: 'dobry den',
    greeting: 'Dobrý deň.',
    toy: 'bábika',
  },
  pl: {
    messages: pl,
    dictionaryTitle: pl.dictionary_page.title.pl,
    language: 'Polski',
    category: 'Podstawowe zwroty',
    search: 'dzien dobry',
    greeting: 'Dzień dobry.',
    toy: 'lalka',
  },
};

const variant = variants[country];

const categoryNameUk = 'Основні фрази';
const greetingUk = 'Добрий день.';
const openBasicPhrases = () => {
  cy.visit(url('/dictionary'));
  cy.contains('main button', `${variant.category} - ${categoryNameUk}`).click().should('have.attr', 'aria-expanded', 'true');
};

describe(`Static hosting regression checks (${country})`, () => {
  it('switches the dictionary language on mobile and keeps it after reload', () => {
    cy.viewport('iphone-8');
    cy.visit(url('/dictionary'));
    cy.contains('main h1', variant.dictionaryTitle).should('be.visible');

    cy.contains('header a:visible', 'Українська').click();
    expectPath('/uk/dictionary');
    cy.reload();
    cy.contains('main h1', uk.dictionary_page.title[country]).should('be.visible');

    cy.contains('header a:visible', variant.language).click();
    expectPath('/dictionary');
    cy.contains('main h2', variant.messages.dictionary_page.subtitle).should('be.visible');
  });

  it('keeps old Ukrainian deep links working', () => {
    cy.visit(url('/ua/dictionary'));
    expectPath('/uk/dictionary');
    cy.contains('main h1', uk.dictionary_page.title[country]).should('be.visible');
  });

  it('keeps the dictionary search field white before and after scrolling', () => {
    const checkSearchField = () => {
      cy.get<HTMLInputElement>('#search').should(($input) => {
        expect($input).to.have.css('background-color', 'rgb(255, 255, 255)');
        const input = $input[0];
        const placeholder = input.ownerDocument.defaultView?.getComputedStyle(input, '::placeholder');
        expect(placeholder?.color).to.equal('rgb(156, 163, 175)');
      });
    };

    cy.visit(url('/dictionary'));
    checkSearchField();
    cy.scrollTo(0, 600);
    cy.window().its('scrollY').should('be.greaterThan', 0);
    cy.get('#search').should(($input) => {
      expect($input[0].getBoundingClientRect().top).to.be.closeTo(56, 1);
    });
    checkSearchField();
  });

  it('finds phrases without accents and in Ukrainian, then restores categories after clearing', () => {
    cy.visit(url('/dictionary'));
    cy.get('#search').type(variant.search);
    cy.contains('.translation_text', variant.greeting).should('be.visible');
    cy.contains('.translation_text', greetingUk).should('be.visible');

    cy.get('#search').clear().type(greetingUk);
    cy.contains('.translation_text', variant.greeting).should('be.visible');
    cy.get('#search').clear().type('zzzz-phrase-does-not-exist');
    cy.contains('main', variant.messages.dictionary_page.not_found_results).should('be.visible');

    cy.get('#search').clear().should('have.value', '');
    cy.contains('main button', variant.category).should('be.visible');
  });

  it('gives both custom export separator fields a white background', () => {
    openBasicPhrases();
    cy.contains('[role="region"] button', variant.messages.export_translations.export_phrases).click();
    cy.get('[role="dialog"]').within(() => {
      for (const id of ['trans_custom', 'phrase_custom']) {
        cy.get(`#${id}`).check();
        cy.get(`label[for="${id}"] input`).should('be.visible').and('have.css', 'background-color', 'rgb(255, 255, 255)');
      }
    });
  });

  it('downloads bilingual text with the selected separator and transcriptions', () => {
    openBasicPhrases();
    cy.contains('[role="region"] button', variant.messages.export_translations.export_phrases).click();
    cy.contains('[role="dialog"] h2', `${variant.messages.export_translations.export} ${variant.category}`)
      .closest('[role="dialog"]')
      .within(() => {
        cy.get('#trans_tab').check();
        cy.get('#include_transcriptions').check();
        cy.get('a[download]').should('have.attr', 'download', `${variant.category}.txt`);
        cy.get('a[download]')
          .should('have.attr', 'href')
          .and('match', /^blob:/);
        cy.get('a[download]').click();
      });

    const download = `${Cypress.config('downloadsFolder')}/${variant.category}.txt`;
    cy.readFile(download, 'utf8').should((text: string) => {
      expect(text).to.include(`[${variant.category}]\t[${categoryNameUk}]`);
      const greetingLine = text.split('\n').find((line) => line.startsWith(`${variant.greeting} [`));
      expect(greetingLine).to.include(`\t${greetingUk} [`);
    });
  });

  it('opens a category exercise from the dictionary and preserves quick start after reload', () => {
    openBasicPhrases();
    cy.contains('[role="region"] a', variant.messages.header.exercises_link_name).invoke('removeAttr', 'target').click();
    cy.location('pathname').should('include', `${basePath}/exercise/`);
    cy.location('search').should('include', 'quickStart=true');
    cy.contains('main', '1/10').should('be.visible');
    cy.reload();
    cy.contains('main', '1/10').should('be.visible');
  });

  it('returns a localized 404 for an unknown exercise', () => {
    const missing = url('/uk/exercise/movapp-test-missing-category');
    cy.request({ url: missing, failOnStatusCode: false }).its('status').should('eq', 404);
    cy.visit(missing, { failOnStatusCode: false });
    cy.contains('main', uk.errors.pageNotFound).should('be.visible');
  });

  it('serves children’s vocabulary and a packaged sound file', () => {
    cy.visit(url('/kids'));
    cy.contains('main', variant.toy).should('be.visible');
    cy.request(url('/kids/memory-game/card_flip.mp3')).its('headers.content-type').should('include', 'audio/');
  });

  if (country === 'cs' || country === 'sk') {
    it('opens a Ukrainian story directly and reloads its bilingual reader', () => {
      const story = '/uk/kids/stories/cervena-karkulka';
      cy.visit(url(story));
      cy.contains('main h2', 'Червона Шапочка').should('be.visible');
      cy.reload();
      expectPath(story);
      cy.contains('main h2', 'Червона Шапочка').should('be.visible');
      cy.get('main input[type="range"]').should('be.visible');
      cy.get(`main a[href="${basePath}/pdf/cervena-karkulka-uk.pdf"]`).should('be.visible');
    });
  }

  if (country === 'cs') {
    it('opens the printed Raketa link at its dictionary category', () => {
      cy.visit(url('/raketa'));
      expectPath('/dictionary');
      cy.location('hash').should('equal', '#casopis_raketa_detem');
      cy.contains('main button', 'Časopis Raketa dětem').should('have.attr', 'aria-expanded', 'true');
    });

    it('preserves the former Czech home URL', () => {
      cy.visit(url('/cz'));
      expectPath('/');
      cy.contains('main h1', 'Naučte se základy').should('be.visible');
    });

    it('follows an internal wiki link and reloads the article', () => {
      cy.visit(url('/wiki'));
      cy.get(`main a[href="${basePath}/wiki/ukrajinstina-v-netflixu"]`).click();
      expectPath('/wiki/ukrajinstina-v-netflixu');
      cy.reload();
      cy.contains('main h1', 'Ukrajinština v Netflixu').should('be.visible');
    });

    it('serves the Ukrainian Wiki and preserves its About page deep link', () => {
      cy.visit(url('/uk/wiki'));
      cy.contains('main h1', 'вивчення чеської мови').should('be.visible');
      cy.visit(url('/uk/about'));
      cy.get('main a[href*="/wiki/istorija"]').click();
      expectPath('/uk/wiki/istorija');
      cy.contains('main h1', 'Movapp - історія').should('be.visible');
      cy.visit(url('/uk/wiki/unknown-movapp-article'), { failOnStatusCode: false });
      cy.contains('main', uk.errors.pageNotFound).should('be.visible');
    });
  }
});
