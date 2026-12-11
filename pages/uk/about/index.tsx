import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../about/index';

export { default } from '../../about/index';
export const getStaticProps = withLocale('uk', load);
