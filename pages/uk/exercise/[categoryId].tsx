import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../exercise/[categoryId]';

export { default, getStaticPaths } from '../../exercise/[categoryId]';
export const getStaticProps = withLocale('uk', load);
