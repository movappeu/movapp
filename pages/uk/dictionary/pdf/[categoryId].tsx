import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../dictionary/pdf/[categoryId]';

export { default, getStaticPaths } from '../../../dictionary/pdf/[categoryId]';
export const getStaticProps = withLocale('uk', load);
