import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../alphabet/pdf/[alphabetId]';

export { default, getStaticPaths } from '../../../alphabet/pdf/[alphabetId]';
export const getStaticProps = withLocale('uk', load);
