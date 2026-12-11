import { GetStaticProps, GetStaticPaths } from 'next';
import dynamic from 'next/dynamic';
import { ParsedUrlQuery } from 'querystring';
import stories from 'data/stories';
import { DictionaryDataObject, fetchDictionary } from '../../../utils/getDataUtils';

/** Components */
const MemoryGame = dynamic(() => import('components/basecomponents/MemoryGame/MemoryGame'), {
  loading: () => <p>Loading...</p>,
});
const KidsDictionary = dynamic(() => import('components/basecomponents/Kiosk/KidsDictionary'), {
  loading: () => <p>Loading...</p>,
});
import StoriesList from 'components/basecomponents/Story/StoriesList';

/** Hooks, HOC, Utils, Types */
import withKioskLayout from 'utils/hoc/withKioskLayout';
import { Story } from '@types';
import { getServerSideTranslations } from 'utils/localization';

/** Data */
import { GAMES } from 'data/kiosk-games';
import Quiz from 'components/basecomponents/QuizGame/Quiz';

interface GamePageParams extends ParsedUrlQuery {
  name: string;
}

interface GameProps {
  gameName: string;
  stories: Story[];
  dictionary: DictionaryDataObject;
}

const Game = ({ gameName, stories, dictionary }: GameProps) => {
  switch (gameName) {
    case 'pexeso':
      return <MemoryGame />;
    case 'slovicka':
      return <KidsDictionary />;
    case 'stories':
      return <StoriesList stories={stories} />;
    case 'quiz':
      return <Quiz dictionary={dictionary} />;
    default:
      return <div>Game not implemented yet.</div>;
  }
};

export const getStaticPaths: GetStaticPaths<GamePageParams> = async () => {
  const paths = GAMES.map(({ name }) => ({ params: { name } }));
  return { paths, fallback: false };
};

export const getStaticProps: GetStaticProps = async ({ params, locale }) => {
  const localeTranslations = await getServerSideTranslations(locale);
  const dictionary = await fetchDictionary();

  const gameName = params?.name ?? '';

  return {
    props: {
      ...localeTranslations,
      gameName,
      stories,
      dictionary,
    },
  };
};

export default withKioskLayout(Game);
