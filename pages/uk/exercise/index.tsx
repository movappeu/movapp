import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../exercise/index';

export { default } from '../../exercise/index';
export const getStaticProps = withLocale('uk', load);
