/// <reference types="cypress" />

import type { DictionaryDataObject } from '../../utils/getDataUtils';

describe('Test Movapp - Exercise page', () => {
  it('Test czech version of exercise', () => {
    cy.visit('/exercise');
    cy.contains('button', 'Základy').click();
    cy.contains('button', 'Začít').click();
    cy.contains('main div', /^1\/10$/).should('be.visible');
  });

  it('Test some categories of exercise', () => {
    cy.visit('/exercise');
    cy.contains('button', 'Město').click();
    cy.contains('button', 'Práce').click();
    cy.contains('button', 'Začít').click();
    cy.contains('main div', /^1\/10$/).should('be.visible');
  });

  it('keeps an incorrect answer open, completes a session, and restarts', () => {
    const translations = { Так: 'Ano', Ні: 'Ne', Привіт: 'Ahoj', Дякую: 'Děkuji' };
    const pairs = Object.entries(translations);
    const phrases = Object.fromEntries(
      pairs.map(([uk, cs]) => {
        const sound_url = '/kids/memory-game/card_flip.mp3';
        return [
          uk,
          {
            id: uk,
            main: { translation: cs, transcription: cs, sound_url },
            source: { translation: uk, transcription: uk, sound_url },
            image_url: null,
          },
        ];
      })
    );
    const dictionary: DictionaryDataObject = {
      source: 'uk',
      main: 'cs',
      categories: [
        { id: 'basics', name: { main: 'Základy', source: 'Основи' }, description: '', phrases: Object.keys(phrases), metacategories: [] },
        { id: 'selection', name: { main: 'Základy', source: 'Основи' }, description: '', phrases: [], metacategories: ['basics'] },
      ],
      phrases,
    };

    cy.intercept('GET', '**/uk-cs-dictionary.json', { body: dictionary });
    cy.visit('/exercise?debug=true');
    cy.contains('main button', 'Základy').click();
    cy.get('input[name="size"][value="1"]').check();
    cy.contains('main button', 'Začít').click();
    cy.contains('main div', /^1\/1$/).should('be.visible');

    cy.get('main h5')
      .should('be.visible')
      .invoke('text')
      .then((question) => {
        const correct = translations[question as keyof typeof translations];
        const incorrect = correct === translations.Так ? translations.Ні : translations.Так;
        expect(correct).to.be.a('string');
        cy.contains('main button', new RegExp(`^${incorrect}$`))
          .click()
          .should('have.css', 'background-color', 'rgb(204, 204, 204)');
        cy.contains('main button', 'Pokračovat').should('not.be.visible');
        // The color can reach its final value before the feedback animation releases the choices.
        cy.contains('main button', new RegExp(`^${correct}$`))
          .should('be.enabled')
          .click();
      });

    cy.contains('main button', 'Pokračovat').should('be.visible').click();
    cy.contains('main h4', 'Gratulujeme!').should('be.visible');
    cy.get('main a[href*="template=feedback.yml"]').should(($link) => {
      const params = new URL($link.attr('href')!).searchParams;
      expect(params.get('language')).to.equal('cs');
      expect(params.get('page')).to.match(/\/exercise\/?$/);
    });
    cy.contains('main button', 'Spustit znovu').click();
    cy.contains('main div', /^1\/1$/).should('be.visible');
  });
});
