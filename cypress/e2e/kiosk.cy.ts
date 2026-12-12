import { stubAudio } from '../support/audio';
import { basePath, country, cs, expectPath, pl, sk, uk, url } from '../support/site';

const messages = { cs, pl, sk }[country];
const words = { cs: 'panenka', sk: 'bábika', pl: 'lalka' };
const gameLink = (game: string) => `a[href="${basePath}/kiosk/game/${game}"], a[href="${basePath}/kiosk/game/${game}/"]`;

describe(`Kiosk (${country})`, () => {
  beforeEach(() => cy.viewport(1440, 1000));

  it('displays all four games and returns from vocabulary using the kiosk back control', () => {
    cy.visit(url('/kiosk'));
    for (const [slug, label] of [
      ['slovicka', messages.header.forkids_words],
      ['pexeso', messages.header.forkids_memorygame],
      ['quiz', messages.header.forkids_imagequiz],
    ]) {
      cy.contains(gameLink(slug), label)
        .should('be.visible')
        .find<HTMLImageElement>('img')
        .should(($images) => expect($images[0].naturalWidth).to.be.greaterThan(0));
    }
    cy.get(gameLink('stories')).should('be.visible');
    cy.get(gameLink('slovicka')).click();
    expectPath('/kiosk/game/slovicka');
    cy.contains('p', words[country]).should('be.visible');
    cy.reload();
    cy.contains('p', words[country]).should('be.visible');
    cy.get('button').find('img[alt="Back"]').click();
    expectPath('/kiosk');
  });

  it('renders the memory game and image quiz from direct Ukrainian links', () => {
    cy.visit(url('/uk/kiosk/game/pexeso'));
    cy.contains('button', uk.utils.new_game).should('be.visible');
    cy.get('img[alt="card back"]').should('have.length', 19);
    cy.visit(url('/uk/kiosk/game/quiz'), { onBeforeLoad: stubAudio });
    cy.get('button img[alt]:not([alt="Back"])').should('have.length', 3);
    cy.get('@playedAudio').should('have.been.called');
  });

  it('keeps vocabulary cards within the kiosk on desktop and mobile', () => {
    cy.visit(url('/kiosk/game/slovicka'));
    const checkCards = (columnCount: number) => {
      cy.get('.movapp-kiosk-scrollbar button > img[id]').should(($images) => {
        expect($images.length).to.be.greaterThan(2);
        const cards = [...$images].map((image) => image.getBoundingClientRect());
        const pane = $images[0].closest('.movapp-kiosk-scrollbar')!.getBoundingClientRect();
        expect(cards.filter((card) => card.top === cards[0].top)).to.have.length(columnCount);
        for (const card of cards) {
          expect(card.left).to.be.at.least(pane.left);
          expect(card.right).to.be.at.most(pane.right);
        }
      });
    };

    checkCards(3);
    cy.get('.movapp-kiosk-scrollbar').parent().should('have.css', 'padding', '0px 64px');
    cy.get('button img[alt="Back"]').parent().should('have.css', 'padding', '0px 30px');
    cy.contains('p', words[country]).parent().should('have.css', 'padding', '20px 0px');
    cy.viewport(390, 844);
    cy.visit(url('/kiosk'));
    cy.get(gameLink('slovicka')).should('be.visible').click();
    expectPath('/kiosk/game/slovicka');
    checkCards(1);
    cy.get('.movapp-kiosk-scrollbar').scrollTo('bottom');
    cy.get('.movapp-kiosk-scrollbar button > img[id]').last().should('be.visible');
    cy.get('button img[alt="Back"]').should('be.visible').click();
    expectPath('/kiosk');
  });

  it('keeps the user in the game when requested and returns to the menu after the next timeout', () => {
    cy.clock(Date.now(), ['setTimeout', 'clearTimeout']);
    cy.visit(url('/uk/kiosk/game/slovicka'));
    cy.get('button img[alt="Back"]').should('be.visible');
    cy.contains('p', 'лялька').should('be.visible');

    cy.tick(5 * 60 * 1000);
    cy.contains('[role="dialog"]', uk.kiosk.stillHere).should('be.visible');
    cy.contains('[role="dialog"] button', uk.kiosk.stayOnPage).click();
    cy.get('[role="dialog"]:visible').should('not.exist');
    cy.tick(30 * 1000);
    expectPath('/uk/kiosk/game/slovicka');

    cy.tick(5 * 60 * 1000);
    cy.contains('[role="dialog"]', uk.kiosk.stillHere).should('be.visible');
    cy.tick(30 * 1000);
    expectPath('/uk/kiosk');
  });

  it('opens the kiosk story catalogue', () => {
    cy.visit(url('/uk/kiosk/game/stories'));
    cy.contains('p', uk.header.forkids_stories).should('be.visible');

    if (country !== 'pl') {
      cy.contains('a', 'Червона Шапочка').click();
      expectPath('/uk/kiosk/stories/cervena-karkulka');
      cy.reload();
      cy.contains('h2', 'Червона Шапочка').should('be.visible');
      cy.get('input[type="range"]').should('be.visible');
    }
  });

  it('returns HTTP 404 for an unpublished game', () => {
    cy.request({ url: url('/kiosk/game/unknown-movapp-game'), failOnStatusCode: false })
      .its('status')
      .should('eq', 404);
  });
});
