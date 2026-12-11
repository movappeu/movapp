import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../../kids/stories/pdf/[storyId]';

export { default, getStaticPaths } from '../../../../kids/stories/pdf/[storyId]';
export const getStaticProps = withLocale('uk', load);
