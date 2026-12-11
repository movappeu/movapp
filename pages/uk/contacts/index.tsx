import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../contacts/index';

export { default } from '../../contacts/index';
export const getStaticProps = withLocale('uk', load);
