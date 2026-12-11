import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../kids/memory-game/index';

export { default } from '../../../kids/memory-game/index';
export const getStaticProps = withLocale('uk', load);
