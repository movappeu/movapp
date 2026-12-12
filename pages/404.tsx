import type { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { useTranslation } from 'react-i18next';
import { usePlausible } from 'next-plausible';
import NextErrorComponent from 'next/error';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { getCountryVariant } from 'utils/locales';
import { isUkrainianPath } from 'utils/sitePaths';

const Custom404 = () => {
  const { t, i18n } = useTranslation();
  const { basePath, pathname } = useRouter();
  const plausible = usePlausible();

  useEffect(() => {
    // Pages serves the same /404.html for every missing URL, including /uk.
    if (pathname === '/404' && isUkrainianPath(window.location.pathname.slice(basePath.length))) {
      void i18n.changeLanguage('uk');
    }
  }, [basePath, i18n, pathname]);

  useEffect(() => {
    plausible('404', { props: { path: document.location.pathname } });
  }, [plausible]);

  return <NextErrorComponent statusCode={404} title={t('errors.pageNotFound')} />;
};

export const getStaticProps: GetStaticProps = async ({ locale = getCountryVariant() }) => ({
  props: await serverSideTranslations(locale, ['common'], null, ['uk']),
});

export default Custom404;
