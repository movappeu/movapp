import { getCountryVariant, Language } from './locales';

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const withBasePath = (path: string) => (path.startsWith('/') && !path.startsWith('//') ? `${basePath}${path}` : path);

const siteOrigins = {
  cs: 'https://www.movapp.cz',
  sk: 'https://sk.movapp.eu',
  pl: 'https://pl.movapp.eu',
};

export const absoluteSiteUrl = (path: string) =>
  `${(process.env.NEXT_PUBLIC_SITE_ORIGIN || siteOrigins[getCountryVariant()]).replace(/\/$/, '')}${withBasePath(path)}`;

export const isUkrainianPath = (path: string) => /^\/uk(?:[/?#]|$)/.test(path);

export const localizePath = (path: string, language: Language) => {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const unlocalized = isUkrainianPath(path) ? path.slice(3) : path;
  const prefix = language === 'uk' ? '/uk' : '';
  return `${prefix}${unlocalized.startsWith('/') ? unlocalized : `/${unlocalized}`}`;
};
