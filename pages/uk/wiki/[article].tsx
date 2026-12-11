import Wiki, { getStaticProps as getWikiProps } from 'pages/wiki/[article]';
import { withLocale } from 'utils/localization';

export { getStaticPaths } from 'pages/wiki/[article]';

export const getStaticProps = withLocale('uk', getWikiProps);

export default Wiki;
