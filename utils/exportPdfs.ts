/* eslint-disable no-console */
import { loadEnvConfig } from '@next/env';
import { readFile, mkdir, copyFile, readdir } from 'fs/promises';
import { dirname, join, relative } from 'path';
import puppeteer, { Page } from 'puppeteer';
import stories from '../data/stories';
import { startStaticServer } from '../scripts/serve-static.cjs';
import type { DictionaryDataObject } from './getDataUtils';
import { CountryVariant, Language, getCountryVariant } from './locales';
import { dictionaryPdfPath, isArtifactPathSegment } from './pdfPaths';

// The standalone build step uses the same environment files as Next.js.
loadEnvConfig(process.cwd());

const output = 'out';
const pdfDirectory = join(output, 'pdf');
const country = getCountryVariant();
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const sites: Record<CountryVariant, string> = {
  cs: 'https://www.movapp.cz',
  sk: 'https://sk.movapp.eu',
  pl: 'https://pl.movapp.eu',
};
const publicSite = new URL(`${(process.env.NEXT_PUBLIC_SITE_ORIGIN || sites[country]).replace(/\/$/, '')}${basePath}/`);

const tagline: Record<Language, string> = {
  cs: 'Více naučných materiálů naleznete na',
  sk: 'Viac náučných materiálov nájdete na',
  pl: 'Więcej materiałów edukacyjnych można znaleźć na stronie',
  uk: 'Ви можете знайти більше навчальних матеріалів на',
};

const dateline: Record<Language, string> = {
  cs: 'Vygenerováno dne',
  sk: 'Vygenerované dňa',
  pl: 'Wygenerowany w dniu',
  uk: 'Згенеровано на',
};

interface PdfJob {
  route: string;
  filename: `${string}.pdf`;
  language: Language;
  footerTitle?: string;
  landscape?: boolean;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const getJobs = async () => {
  const html = await readFile(join(output, 'dictionary', 'index.html'), 'utf8');
  const data = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)?.[1];
  if (!data) throw new Error('The exported dictionary does not contain its page data.');
  const { dictionary } = JSON.parse(data).props.pageProps as { dictionary: DictionaryDataObject };

  const jobs: PdfJob[] = [
    { route: '/alphabet/pdf/uk', filename: 'ukAlphabet.pdf', language: country },
    { route: `/uk/alphabet/pdf/${country}`, filename: `${country}Alphabet.pdf`, language: 'uk' },
    { route: '/kids/pdf/uk', filename: 'omalovanky.pdf', language: country, landscape: true },
    { route: `/uk/kids/pdf/${country}`, filename: `${country}-omalovanky.pdf`, language: 'uk', landscape: true },
  ];
  for (const { id, name } of dictionary.categories) {
    jobs.push(
      { route: `/dictionary/pdf/${id}`, filename: dictionaryPdfPath(id, name.main, country), language: country, footerTitle: name.main },
      { route: `/uk/dictionary/pdf/${id}`, filename: dictionaryPdfPath(id, name.source, 'uk'), language: 'uk', footerTitle: name.source }
    );
  }
  for (const { slug } of stories) {
    jobs.push(
      { route: `/kids/stories/pdf/${slug}`, filename: `${slug}-${country}.pdf`, language: country },
      { route: `/uk/kids/stories/pdf/${slug}`, filename: `${slug}-uk.pdf`, language: 'uk' }
    );
  }

  // Some translated category names share one public filename, for example Smalltalk.
  const downloads = new Map<string, PdfJob>();
  for (const job of jobs) {
    if (!job.filename.split('/').every(isArtifactPathSegment)) throw new Error(`Invalid PDF path: ${job.filename}`);
    if (!downloads.has(job.filename) || job.language === country) downloads.set(job.filename, job);
  }
  return [...downloads.values()];
};

const exportPdf = async (page: Page, site: string, job: PdfJob, date: string) => {
  const url = `${site}${job.route}/`;
  const response = await page.goto(url, { waitUntil: 'load' });
  if (!response?.ok()) throw new Error(`Cannot load print page ${url}: ${response?.status() ?? 'no response'}`);

  await page.addStyleTag({ content: 'html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }' });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  const path = join(pdfDirectory, job.filename);
  await mkdir(dirname(path), { recursive: true });
  await page.pdf({
    path,
    format: 'A4',
    scale: 0.8,
    margin: { top: '10mm', left: '10mm', right: '10mm', bottom: '20mm' },
    landscape: job.landscape,
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: `
      <div style="font-size:9px;color:#808080;padding:0 35px;width:100%;">
        <p>${dateline[job.language]} ${date}.</p>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;">
          <div>${tagline[job.language]} <a style="color:blue;" href="${escapeHtml(publicSite.href)}">${escapeHtml(
      publicSite.host
    )}</a>.</div>
          <div><b>${escapeHtml(job.footerTitle ?? '')}</b> <span class="pageNumber"></span> / <span class="totalPages"></span></div>
        </div>
      </div>`,
  });
};

const addBinaryAliases = async () => {
  // Static hosting cannot issue redirects for these old binary URLs.
  const coloring = 'pdf/omalovanky.pdf';
  const cover = 'icons/movapp-cover.jpg';
  const aliases = [
    [coloring, 'omalovanky.pdf'],
    [coloring, 'kids/omalovanky.pdf'],
    [cover, 'movapp-cover.jpg'],
  ];
  for (const prefix of ['', country, 'uk', 'ua']) {
    for (const [source, alias] of aliases) {
      const destination = join(output, prefix, alias);
      await mkdir(dirname(destination), { recursive: true });
      await copyFile(join(output, source), destination);
    }
  }
};

const main = async () => {
  const jobs = await getJobs();
  await mkdir(pdfDirectory, { recursive: true });
  const { server, origin } = await startStaticServer({ port: 0, root: output, basePath });
  const now = new Date();
  const date = `${now.getDate()}.${now.getMonth() + 1}.${now.getFullYear()}`;
  try {
    const browser = await puppeteer.launch({
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
    });
    try {
      const workers = Array.from({ length: 4 }, async () => {
        const page = await browser.newPage();
        await page.setJavaScriptEnabled(false);
        let job = jobs.shift();
        while (job) {
          try {
            await exportPdf(page, `${origin}${basePath}`, job, date);
          } catch (error) {
            throw new Error(`Cannot print ${job.route} as ${job.filename}`, { cause: error });
          }
          job = jobs.shift();
        }
      });
      const results = await Promise.allSettled(workers);
      for (const result of results) {
        if (result.status === 'rejected') throw result.reason;
      }
    } finally {
      await browser.close();
    }
  } finally {
    server.close();
  }

  await addBinaryAliases();

  const entries = await readdir(output, { recursive: true, withFileTypes: true });
  const invalidPaths = entries
    .filter((entry) => !isArtifactPathSegment(entry.name))
    .map((entry) => relative(output, join(entry.parentPath, entry.name)));
  if (invalidPaths.length) throw new Error(`Invalid paths in the static site artifact: ${JSON.stringify(invalidPaths)}`);
};

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
