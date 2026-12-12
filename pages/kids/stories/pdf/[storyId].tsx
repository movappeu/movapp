import type { JSX } from 'react';
import { absoluteSiteUrl, localizePath, withBasePath } from 'utils/sitePaths';
import { getServerSideTranslations } from 'utils/localization';
import { useTranslation } from 'react-i18next';
import React from 'react';
import { FunctionComponent } from 'react';
import { getCountryVariant } from 'utils/locales';
import { GetStaticPaths, GetStaticProps } from 'next';
import stories from '../../../../data/stories';
import { ParsedUrlQuery } from 'querystring';
import PdfHeader from '../../../../components/basecomponents/PdfComponents/PdfHeader';
import { Story } from '@types';
import { StoryPhrase, getStoryData } from '../../../../components/basecomponents/Story/storyStore';
import { useLanguage } from 'utils/useLanguageHook';

interface StoriesProps {
  story: Story | undefined;
  storyData: StoryPhrase[];
}

interface UrlParams extends ParsedUrlQuery {
  storyId: string;
}

// Constants
const MOVAPP_TAGLINE: Record<string, string> = {
  cs: 'Nahrávku k téhle pohádce a mnohé další pohádky najdete na',
  sk: 'Nahrávku tejto rozprávky a ďalšie rozprávky nájdete na',
  uk: 'Озвучення цієї та багатьох інших казок ви можете знайти на',
};

const StoryPage = ({ story, storyData }: StoriesProps): JSX.Element => {
  const { t } = useTranslation();
  const { currentLanguage, otherLanguage } = useLanguage();
  const storiesUrl = absoluteSiteUrl(localizePath('/kids/stories', currentLanguage));
  const tagline = MOVAPP_TAGLINE[currentLanguage];

  const StoryImage: FunctionComponent = () => {
    // NextImage does not work properly in PDFs, we use a regular <img> element instead
    return story ? (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={withBasePath(`/kids/${story.slug}.jpg`)}
        width="500"
        className="my-10 mx-auto"
        height="500"
        alt={story.title[currentLanguage]}
      />
    ) : null;
  };

  return (
    <div>
      <div className="max-w-4xl m-auto">
        <PdfHeader title={t(`seo.kids_page_storiesTitlePdf.${getCountryVariant()}`)} />
        <table className="mt-8 text-xl font-medium">
          <tbody>
            {story ? (
              <tr className="break-inside-avoid">
                <td className="align-top p-2 min-w-[100px]" />
                <td className="align-top p-2 text-2xl font-bold">{story.title[currentLanguage]}</td>
                <td className="align-top p-2 text-2xl font-bold">{story.title[otherLanguage]}</td>
              </tr>
            ) : null}
            {story
              ? storyData.map((phrase: StoryPhrase, index: number) => (
                  <tr key={phrase.start_cs} className="break-inside-avoid">
                    <td className="align-top p-2 max-w-[100px] text-gray-300">{index}</td>
                    <td className="align-top p-2"> {currentLanguage === 'uk' ? phrase.uk : phrase.main}</td>
                    <td className="align-top p-2" key={index}>
                      {currentLanguage === 'uk' ? phrase.main : phrase.uk}
                    </td>
                  </tr>
                ))
              : null}
          </tbody>
        </table>
        {story ? <StoryImage /> : null}
        {tagline && (
          <div className="text-sm font-light mt-4 flex justify-center">
            {tagline}{' '}
            <a style={{ color: 'blue', marginLeft: 4 }} href={storiesUrl}>
              {new URL(storiesUrl).hostname}
            </a>
            .
          </div>
        )}
      </div>
    </div>
  );
};

export const getStaticPaths: GetStaticPaths<UrlParams> = async () => {
  const paths = stories.map(({ slug }) => ({ params: { storyId: slug } }));
  return { paths, fallback: false };
};

export const getStaticProps: GetStaticProps = async ({ params, locale }) => {
  const storyId = params?.storyId ?? '';
  const story = stories.find((s) => s.slug === storyId);
  const storyLocale = getCountryVariant();

  if (!story) {
    return {
      notFound: true,
    };
  }

  let storyData: StoryPhrase[] = [];
  try {
    storyData = await getStoryData(storyLocale ?? 'cs', String(story?.slug));
  } catch (err) {
    console.error(err);
  }

  return {
    props: { story, storyData, ...(await getServerSideTranslations(locale)) },
  };
};

export default StoryPage;
