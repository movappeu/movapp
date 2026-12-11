import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../index';

export { default } from '../index';
export const getStaticProps = withLocale('uk', load);
