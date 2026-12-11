import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../kids/image-quiz/index';

export { default } from '../../../kids/image-quiz/index';
export const getStaticProps = withLocale('uk', load);
