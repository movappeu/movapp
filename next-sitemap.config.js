/* eslint-disable @typescript-eslint/no-var-requires, @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const { loadEnvConfig } = require('@next/env');

loadEnvConfig(process.cwd());

const sites = {
  cs: 'https://www.movapp.cz',
  sk: 'https://sk.movapp.eu',
  pl: 'https://pl.movapp.eu',
};

const country = process.env.NEXT_PUBLIC_COUNTRY_VARIANT ?? 'cs';
const outDir = 'out';
const localizedExclusions = ['/exercise/re*', '/kiosk*', '/dictionary/pdf/*', '/kids/pdf/*', '/kids/stories/pdf/*', '/alphabet/pdf/*'];
if (country !== 'cs') localizedExclusions.push('/wiki*');

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: `${(process.env.NEXT_PUBLIC_SITE_ORIGIN || sites[country] || sites.cs).replace(/\/$/, '')}${
    process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  }`,
  outDir,
  generateRobotsTxt: true,
  exclude: ['/404', '/uk/404', ...localizedExclusions, ...localizedExclusions.map((route) => `/uk${route}`)],
  priority: null,
  changefreq: null,
  generateIndexSitemap: false,
  transform: async (_config, route) => {
    if (!fs.existsSync(path.join(outDir, decodeURIComponent(route), 'index.html'))) return null;
    return { loc: route, trailingSlash: true };
  },
  additionalPaths: async () => {
    const files = await fs.promises.readdir(path.join(outDir, 'pdf'));
    return files.filter((file) => file.endsWith('.pdf')).map((file) => ({ loc: `/pdf/${encodeURIComponent(file)}`, trailingSlash: false }));
  },
};
