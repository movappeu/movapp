import { GetStaticProps } from 'next';
import Wiki from 'components/sections/Wiki';
import { getCountryVariant } from 'utils/locales';
import { getServerSideTranslations } from 'utils/localization';
import { getWikiPage } from 'utils/wiki';

export const getStaticProps: GetStaticProps = async ({ locale = getCountryVariant() }) => {
  const country = getCountryVariant();
  const language = locale === 'uk' ? 'uk' : country;
  const slug = language === 'uk' ? `uk-${country}` : country;

  return {
    props: {
      ...(await getWikiPage(slug, language)),
      ...(await getServerSideTranslations(language)),
    },
  };
};

export default Wiki;
