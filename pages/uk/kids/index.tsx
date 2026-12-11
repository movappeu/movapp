import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../kids/index';

export { default } from '../../kids/index';
export const getStaticProps = withLocale('uk', load);
