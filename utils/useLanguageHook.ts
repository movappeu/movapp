import { getCountryVariant, Language } from 'utils/locales';
import { useTranslation } from 'react-i18next';

export const useLanguage = () => {
  const { i18n } = useTranslation();

  const currentLanguage = i18n.language as Language;
  const otherLanguage: Language = currentLanguage === 'uk' ? getCountryVariant() : 'uk';

  return { currentLanguage, otherLanguage };
};
