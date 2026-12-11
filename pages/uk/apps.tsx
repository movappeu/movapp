import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../apps';

export { default } from '../apps';
export const getStaticProps = withLocale('uk', load);
