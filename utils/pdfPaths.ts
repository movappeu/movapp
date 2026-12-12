import type { Language } from './locales';

// GitHub Actions rejects these characters in artifact paths.
const artifactPathCharacters = /[":<>|*?/\\\r\n]/;

export const isArtifactPathSegment = (name: string) => name !== '' && name !== '.' && name !== '..' && !artifactPathCharacters.test(name);

export const dictionaryPdfPath = (categoryId: string, title: string, language: Language): `${string}.pdf` => {
  const filename = `${title}.pdf` as const;
  return isArtifactPathSegment(filename) ? filename : `dictionary/${categoryId}-${language}.pdf`;
};
