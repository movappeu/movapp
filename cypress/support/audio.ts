export const stubAudio = (window: Cypress.AUTWindow, finishPlayback = true) => {
  const media = window.HTMLMediaElement.prototype;
  const playedAudio = cy.stub().as('playedAudio');
  cy.stub(media, 'load').callsFake(function (this: HTMLMediaElement) {
    window.queueMicrotask(() => this.dispatchEvent(new window.Event('canplay')));
  });
  cy.stub(media, 'play').callsFake(function (this: HTMLMediaElement) {
    playedAudio(this.src);
    if (finishPlayback) window.queueMicrotask(() => this.dispatchEvent(new window.Event('ended')));
    return Promise.resolve();
  });
  cy.stub(media, 'pause').as('pauseAudio');
};
