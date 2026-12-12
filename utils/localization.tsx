import type { GetStaticProps } from 'next';
import type { ParsedUrlQuery } from 'querystring';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getCountryVariant, Language } from './locales';

export const getServerSideTranslations = (locale: string = getCountryVariant()) => serverSideTranslations(locale, ['common']);

export const withLocale =
  <Props extends { [key: string]: unknown }, Params extends ParsedUrlQuery>(
    locale: Language,
    load: GetStaticProps<Props, Params>
  ): GetStaticProps<Props, Params> =>
  (context) =>
    load({ ...context, locale });

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(await getServerSideTranslations(locale)),
    },
  };
};
