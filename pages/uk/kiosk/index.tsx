import { withLocale } from 'utils/localization';
import { getStaticProps as load } from '../../kiosk/index';

export { default } from '../../kiosk/index';
export const getStaticProps = withLocale('uk', load);
