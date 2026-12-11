import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../404';

export { default } from '../404';
export const getStaticProps = withLocale('uk', load);
