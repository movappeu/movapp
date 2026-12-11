import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../kids/stories/index';

export { default } from '../../../kids/stories/index';
export const getStaticProps = withLocale('uk', load);
