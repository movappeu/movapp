import { GetStaticPaths, GetStaticProps } from 'next';
import { ParsedUrlQuery } from 'querystring';
import Wiki from 'components/sections/Wiki';
import { getCountryVariant } from 'utils/locales';
import { getServerSideTranslations } from 'utils/localization';
import { getWikiArticles, getWikiPage } from 'utils/wiki';

interface UrlParams extends ParsedUrlQuery {
  article: string;
}

export const getStaticPaths: GetStaticPaths<UrlParams> = async () => {
  const articles = await getWikiArticles();
  return {
    paths: articles.map((article) => ({ params: { article } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<{ html: string; title: string }, UrlParams> = async ({
  params,
  locale = getCountryVariant(),
}) => {
  const article = params?.article ?? '';
  if (!(await getWikiArticles()).includes(article)) {
    return { notFound: true };
  }

  const language = locale === 'uk' ? 'uk' : getCountryVariant();
  return {
    props: {
      ...(await getWikiPage(article, language)),
      ...(await getServerSideTranslations(language)),
    },
  };
};

export default Wiki;
