import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../dictionary/index';

export { default } from '../../dictionary/index';
export const getStaticProps = withLocale('uk', load);
