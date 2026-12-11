import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../kids/pdf/[kidsDictionaryId]';

export { default, getStaticPaths } from '../../../kids/pdf/[kidsDictionaryId]';
export const getStaticProps = withLocale('uk', load);
