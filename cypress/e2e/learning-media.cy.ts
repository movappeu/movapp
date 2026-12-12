import { stubAudio } from '../support/audio';
import { country, cs, pl, sk, url } from '../support/site';

const messages = { cs, pl, sk }[country];

describe(`Learning audio and games (${country})`, () => {
  it('plays a letter from the selected Ukrainian alphabet', () => {
    cy.visit(url('/alphabet'), { onBeforeLoad: stubAudio });
    cy.contains('main button', messages.alphabet_page.uk.name).click();
    cy.get<HTMLAudioElement>('main button[aria-label] audio')
      .first()
      .then(($audio) => {
        const source = $audio[0].src;
        expect(source).to.match(/\.mp3$/);
        cy.wrap($audio).parent('button').click();
        cy.get('@playedAudio').should('have.been.calledWith', source);
      });
  });

  if (country !== 'pl') {
    it('can play and pause the story audio', () => {
      cy.visit(url('/kids/stories/cervena-karkulka'), { onBeforeLoad: (window) => stubAudio(window, false) });
      cy.get('.controls input[type="range"]').should('be.visible').and('have.css', 'background-color', 'rgb(255, 255, 255)');
      cy.get('.controls button').eq(2).click();
      cy.get('@playedAudio').should('have.been.calledWith', 'https://data.movapp.eu/bilingual-reading/cervena-karkulka-uk.mp3');
      cy.get('@pauseAudio')
        .its('callCount')
        .then((previous: number) => {
          cy.get('.controls button').eq(2).click();
          cy.get('@pauseAudio').its('callCount').should('be.greaterThan', previous);
        });
    });
  }

  it('gives different feedback for wrong and correct image quiz choices', () => {
    cy.visit(url('/kids/image-quiz'), { onBeforeLoad: stubAudio });
    cy.get('main article img').should('have.length', 3);
    cy.get('main article button[aria-label]')
      .invoke('attr', 'aria-label')
      .then((label) => {
        const prompt = label?.slice(messages.utils.play.length + 1);
        cy.get<HTMLImageElement>('main article img').then(($images) => {
          const choices = [...$images].map((image) => image.alt);
          expect(choices).to.include(prompt);
          const wrong = choices.find((choice) => choice !== prompt);
          cy.wrap($images.filter((_, image) => image.alt === wrong))
            .closest('button')
            .click();
          cy.get('@playedAudio').should('have.been.calledWith', url('/kids/memory-game/card_flip.mp3'));
          cy.get('main article button[aria-label]').should('have.attr', 'aria-label', label);
          cy.wrap($images.filter((_, image) => image.alt === prompt))
            .closest('button')
            .click();
          cy.get('@playedAudio').should('have.been.calledWith', url('/kids/memory-game/reward_sfx.mp3'));
        });
      });
  });

  it('matches all eight bilingual memory pairs and resets the board for a new game', () => {
    cy.visit(url('/kids/memory-game'), { onBeforeLoad: stubAudio });
    const cards = 'main [class*="_board__"] > div';
    cy.get(cards).should('have.length', 16);
    cy.get(`${cards} [class*="_begin__"]`).should('not.exist');
    cy.clock(Date.now(), ['setTimeout', 'clearTimeout']);
    cy.get(cards).then(($cards) => {
      const pairs = new Map<string, number[]>();
      [...$cards].forEach((card, index) => {
        const image = card.querySelector<HTMLImageElement>('img:not([alt="card back"])');
        expect(image).not.to.be.null;
        const source = image!.src;
        pairs.set(source, [...(pairs.get(source) ?? []), index]);
      });
      expect(pairs.size).to.equal(8);
      for (const pair of pairs.values()) {
        expect(pair).to.have.length(2);
        cy.get(cards).eq(pair[0]).click().should('have.attr', 'class').and('include', '_flipped__');
        cy.tick(700);
        cy.get(cards).eq(pair[1]).click().should('have.attr', 'class').and('include', '_flipped__');
        cy.tick(450);
        cy.get(`${cards}[class*="_selected__"]`).should('not.exist');
      }
    });
    cy.get(`${cards} [class*="_win__"], ${cards} [class*="_winReward__"]`).should('exist');
    cy.tick(200);
    cy.get(`${cards} [class*="_winReward__"]`).should('exist');
    cy.contains('main button', messages.utils.new_game).click();
    cy.tick(500);
    cy.get(`${cards}[class*="_flipped__"]`).should('not.exist');
    cy.get(cards).should('have.length', 16);
  });
});
