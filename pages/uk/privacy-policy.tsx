import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../privacy-policy';

export { default } from '../privacy-policy';
export const getStaticProps = withLocale('uk', load);
