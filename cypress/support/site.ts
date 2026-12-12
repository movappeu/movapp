export { default as cs } from '../../public/locales/cs/common.json';
export { default as pl } from '../../public/locales/pl/common.json';
export { default as sk } from '../../public/locales/sk/common.json';
export { default as uk } from '../../public/locales/uk/common.json';

export const country = (Cypress.expose('NEXT_PUBLIC_COUNTRY_VARIANT') ?? 'cs') as 'cs' | 'sk' | 'pl';
const site = new URL(Cypress.config('baseUrl') || 'http://localhost:3000');
export const basePath = site.pathname.replace(/\/$/, '');
export const url = (path: string) => `${site.origin}${basePath}${path}`;
export const expectPath = (path: string) =>
  cy.location('pathname').should((pathname) => expect(pathname.replace(/\/$/, '')).to.equal(`${basePath}${path}`.replace(/\/$/, '')));
