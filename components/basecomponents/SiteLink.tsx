import Link from 'next/link';
import type { ComponentProps } from 'react';
import type { Language } from 'utils/locales';
import { localizePath } from 'utils/sitePaths';
import { useLanguage } from 'utils/useLanguageHook';

type SiteLinkProps = Omit<ComponentProps<typeof Link>, 'locale'> & { locale?: Language };

export default function SiteLink({ href, locale, ...props }: SiteLinkProps) {
  const { currentLanguage } = useLanguage();
  const language = locale ?? currentLanguage;
  const localized =
    typeof href === 'string'
      ? localizePath(href, language)
      : href.protocol || href.host || href.hostname || !href.pathname
      ? href
      : { ...href, pathname: localizePath(href.pathname, language) };

  return <Link {...props} href={localized} />;
}
