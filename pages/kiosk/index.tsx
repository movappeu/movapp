import { withBasePath } from 'utils/sitePaths';
import { NextPage, GetStaticProps } from 'next';
import Image from 'next/image';
import { getServerSideTranslations } from 'utils/localization';
import { useTranslation } from 'react-i18next';

/** Components */
import GameTile from '../../components/basecomponents/Kiosk/GameTile';

const KioskHome: NextPage = () => {
  const { t } = useTranslation();

  return (
    <div className="flex h-full w-full flex-col items-center overflow-y-auto px-4 pb-4">
      <Image
        src={withBasePath('/images/movapp-logo-kiosk.svg')}
        width={186}
        height={55}
        alt="Movapp logo"
        className="mb-6 h-auto w-32 sm:mb-14 sm:w-[186px]"
      />
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        <GameTile name="Slovíčka" image="slovicka.png" title={t('header.forkids_words')} />
        <GameTile name="Pexeso" image="pexeso.png" title={t('header.forkids_memorygame')} />
        <GameTile name="Stories" image="pohadky.png" title={t('header.forkids_stories')} />
        <GameTile name="Quiz" image="kviz.png" title={t('header.forkids_imagequiz')} />
      </div>
    </div>
  );
};

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  const localeTranslations = await getServerSideTranslations(locale);

  return {
    props: {
      ...localeTranslations,
    },
  };
};

export default KioskHome;
