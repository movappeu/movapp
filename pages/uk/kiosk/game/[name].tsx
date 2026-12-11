import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../kiosk/game/[name]';

export { default, getStaticPaths } from '../../../kiosk/game/[name]';
export const getStaticProps = withLocale('uk', load);
