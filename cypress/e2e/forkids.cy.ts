/// <reference types="Cypress" />

const openKidsPage = (linkLabel: string) => {
  cy.visit('/');
  cy.contains('header nav button', 'Pro děti').click();
  cy.contains('header nav a', linkLabel).should('be.visible').click();
};

describe('For Kids', () => {
  it('displays vocabulary from the menu and marks the section as active', () => {
    openKidsPage('Slovíčka');
    cy.location('pathname').should('match', /\/kids\/?$/);
    cy.get('#panenka').should('be.visible');
    cy.contains('header nav button', 'Pro děti').closest('li').should('have.class', 'border-b-2');
  });

  it('opens the story catalogue from the menu', () => {
    openKidsPage('Pohádky');
    cy.location('pathname').should('match', /\/kids\/stories\/?$/);
    cy.contains('main a', 'O červené Karkulce').should('be.visible');
  });

  it('starts a new memory game from the menu', () => {
    openKidsPage('Pexeso');
    cy.location('pathname').should('match', /\/kids\/memory-game\/?$/);
    cy.contains('main button', 'Nová hra').click();
    cy.get('main img[alt="card back"]').should('have.length', 19);
  });

  it('displays three choices in the image quiz from the menu', () => {
    openKidsPage('Obrázkový kvíz');
    cy.location('pathname').should('match', /\/kids\/image-quiz\/?$/);
    cy.get('main article img').should('have.length', 3);
  });
});
