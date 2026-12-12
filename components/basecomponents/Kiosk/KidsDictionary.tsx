import { useMemo } from 'react';

/** Components */
import KidsDictionaryList from '../KidsDictionaryList';

/** Hooks, Types, Utils */
import { useDictionary } from 'components/hooks/useDictionary';
import { getKidsCategory } from 'utils/getDataUtils';

const KidsDictionary = () => {
  const { dictionary, isLoading, error } = useDictionary();

  const kidsCategory = useMemo(() => {
    if (!dictionary) {
      return null;
    }
    return getKidsCategory(dictionary);
  }, [dictionary]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Chyba nacitani dat.</div>;
  }

  return (
    <div className="@container w-full">
      <div className="mx-auto grid max-w-[83rem] grid-cols-1 gap-4 p-4 @min-[36rem]:grid-cols-2 @min-[56rem]:grid-cols-3 lg:gap-8 lg:p-8">
        {kidsCategory && <KidsDictionaryList kidsCategory={kidsCategory} />}
      </div>
    </div>
  );
};

export default KidsDictionary;
