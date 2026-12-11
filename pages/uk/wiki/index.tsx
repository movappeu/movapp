import Wiki, { getStaticProps as getWikiProps } from 'pages/wiki';
import { withLocale } from 'utils/localization';

export const getStaticProps = withLocale('uk', getWikiProps);

export default Wiki;
