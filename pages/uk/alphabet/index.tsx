import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../alphabet/index';

export { default } from '../../alphabet/index';
export const getStaticProps = withLocale('uk', load);
