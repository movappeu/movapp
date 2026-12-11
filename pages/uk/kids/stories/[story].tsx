import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../kids/stories/[story]';

export { default, getStaticPaths } from '../../../kids/stories/[story]';
export const getStaticProps = withLocale('uk', load);
