import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../../kiosk/stories/[story]';

export { default, getStaticPaths } from '../../../kiosk/stories/[story]';
export const getStaticProps = withLocale('uk', load);
