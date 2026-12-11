const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const country = process.env.NEXT_PUBLIC_COUNTRY_VARIANT ?? 'cs';

if (basePath && !/^\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+$/.test(basePath)) {
  throw new Error('NEXT_PUBLIC_BASE_PATH must be empty or a path with a leading slash and no trailing slash');
}
if (!['cs', 'sk', 'pl'].includes(country)) {
  throw new Error('NEXT_PUBLIC_COUNTRY_VARIANT must be cs, sk or pl');
}

const redirects = {
  '/cz': '/',
  '/uk/cz': '/uk',
  '/raketa': '/dictionary#casopis_raketa_detem',
  '/uk/raketa': '/uk/dictionary#casopis_raketa_detem',
  '/cs/newsletter': 'https://airtable.com/appLciQqZNGDR3J6W/shrImIIFcXtg4JYLE',
};

module.exports = { basePath, country, redirects };
