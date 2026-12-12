import { getServerSideTranslations } from 'utils/localization';
import React from 'react';
import { GetStaticProps } from 'next';
import { useTranslation } from 'react-i18next';

import StoriesList from 'components/basecomponents/Story/StoriesList';
import SEO from 'components/basecomponents/SEO';
import stories from 'data/stories';
import { getCountryVariant } from 'utils/locales';
import Custom404 from 'pages/404';

import { Story } from '@types';
interface StoriesSectionProps {
  stories: Story[];
}

export interface Language {
  cs: string;
  uk: string;
  sk?: string;
  [index: string]: string | undefined;
}

const StoriesSection = ({ stories }: StoriesSectionProps) => {
  const { t } = useTranslation();
  const countryVariant = getCountryVariant();

  return (
    <div className="bg-gradient-to-r from-[#fdf6d2] to-[#99bde4] -mb-8 -m-2">
      <SEO
        title={t(`seo.kids_page_storiesTitle.${getCountryVariant()}`)}
        description={t(`seo.kids_page_storiesDescription.${getCountryVariant()}`)}
        image="/icons/movapp-cover-kids.jpg"
      />
      {countryVariant === 'cs' || countryVariant === 'sk' ? (
        <div className="min-h-screen m-auto py-10 px-2 sm:px-4">
          <StoriesList stories={stories} />
        </div>
      ) : (
        <Custom404 />
      )}
    </div>
  );
};

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: { stories, ...(await getServerSideTranslations(locale)) },
  };
};

export default StoriesSection;
