import { country, cs, pl, sk, url } from '../support/site';

const messages = { cs, pl, sk }[country];
const basics = { cs: 'Základní fráze', sk: 'Základné frázy', pl: 'Podstawowe zwroty' }[country];
const greeting = { cs: 'Dobrý den.', sk: 'Dobrý deň.', pl: 'Dzień dobry.' }[country];
const toy = { cs: 'panenka', sk: 'bábika', pl: 'lalka' }[country];
const storyTitle = { cs: 'O červené Karkulce', sk: 'O Červenej čiapočke', pl: '' }[country];

describe(`Print pages (${country})`, () => {
  it('prints all Ukrainian letters and includes examples with transcriptions', () => {
    cy.visit(url('/alphabet/pdf/uk'));
    cy.contains('h1', messages.alphabet_page.uk.name).should('be.visible');
    cy.get('table tr').should('have.length', 33);
    cy.contains('table tr', 'А, а').find('td').should('have.length', 3).last().should('contain.text', '[');
  });

  it('prints the country alphabet from the Ukrainian locale', () => {
    cy.visit(url(`/uk/alphabet/pdf/${country}`));
    cy.contains('table tr', 'A, a').should('be.visible');
    cy.get('table tr').its('length').should('be.greaterThan', 25);
  });

  it('prints a bilingual dictionary category with the selected language first', () => {
    const category = '/dictionary/pdf/recdabyHkJhGf7U5D';
    for (const [path, title, first, second] of [
      [category, basics, greeting, 'Добрий день.'],
      [`/uk${category}`, 'Основні фрази', 'Добрий день.', greeting],
    ]) {
      cy.visit(url(path));
      cy.contains('h1', title).should('be.visible');
      cy.contains('table tr', first)
        .find('td')
        .should(($cells) => {
          expect($cells.eq(0)).to.have.text(first);
          expect($cells.eq(1)).to.have.text(second);
          expect($cells.eq(2).text()).to.match(/^\[.+\]$/);
        });
    }
  });

  it('prints children’s coloring cards with an illustration and bilingual labels', () => {
    cy.visit(url('/kids/pdf/uk'));
    cy.get<HTMLImageElement>(`img[alt="${toy}"]`).should(($images) => expect($images[0].naturalWidth).to.be.greaterThan(0));
    cy.contains('table p', toy).should('be.visible');
    cy.get('table p').should(($labels) => expect($labels.text()).to.match(/[А-Яа-яІіЇїЄє]/));
  });

  if (country !== 'pl') {
    it('prints a story with Ukrainian and local text and an illustration', () => {
      cy.visit(url('/uk/kids/stories/pdf/cervena-karkulka'));
      cy.contains('table tr', 'Червона Шапочка').should('contain.text', storyTitle);
      cy.get('table tr').its('length').should('be.greaterThan', 2);
      cy.get<HTMLImageElement>('img[alt="Червона Шапочка"]').should(($images) => expect($images[0].naturalWidth).to.be.greaterThan(0));
    });
  }
});

if (Cypress.expose('checkPdfDownloads') === true || Cypress.expose('checkPdfDownloads') === 'true') {
  describe(`Published PDF downloads (${country})`, () => {
    const pdfBaseUrl = Cypress.expose('pdfBaseUrl') as string | undefined;
    const filenames = ['ukAlphabet', `${country}Alphabet`, basics, 'Основні фрази', 'omalovanky', `${country}-omalovanky`];
    if (country !== 'pl') filenames.push(`cervena-karkulka-${country}`, 'cervena-karkulka-uk');

    it('links to a generated PDF when a Ukrainian category title contains a colon', () => {
      const path = '/pdf/dictionary/recW16IJFrODHpuBw-uk.pdf';
      cy.visit(url('/uk/dictionary'));
      cy.contains('main button', 'Шкільна програма: географія').click();
      cy.get(`[role="region"] a[href$="${path}"]`)
        .should('be.visible')
        .then(($link) => {
          expect($link.prop('href')).to.equal(url(path));
          const downloadUrl = pdfBaseUrl ? `${pdfBaseUrl.replace(/\/$/, '')}${path}` : url(path);
          cy.request({ url: downloadUrl, encoding: 'binary' }).should(({ headers, body }) => {
            expect(headers['content-type']).to.include('application/pdf');
            expect(body).to.match(/^%PDF-/);
          });
        });
    });

    for (const filename of filenames) {
      it(`serves ${filename}.pdf as a PDF`, () => {
        const path = `/pdf/${encodeURIComponent(filename)}.pdf`;
        const downloadUrl = pdfBaseUrl ? `${pdfBaseUrl.replace(/\/$/, '')}${path}` : url(path);
        cy.request({ url: downloadUrl, encoding: 'binary' }).should(({ status, headers, body }) => {
          expect(status).to.equal(200);
          expect(headers['content-type']).to.include('application/pdf');
          expect(body).to.match(/^%PDF-/);
          expect(body).to.match(/%%EOF\s*$/);
        });
      });
    }
  });
}
