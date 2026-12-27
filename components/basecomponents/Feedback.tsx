import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from 'utils/useLanguageHook';

const Feedback = () => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();
  const { asPath } = useRouter();
  const [page, setPage] = useState('');

  useEffect(() => {
    const { origin, pathname } = window.location;
    setPage(origin + pathname);
  }, [asPath]);

  const params = new URLSearchParams({ template: 'feedback.yml', language: currentLanguage, page });
  const email = t('contacts_page.email_contact_link');

  return (
    <div className="text-center mt-6 text-sm">
      <p>{t('footer.feedback')}</p>
      <a
        className="inline-block border-2 border-current px-4 py-2 my-3 font-bold hover:underline"
        href={`https://github.com/movappeu/movapp/issues/new?${params}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t('footer.report')} ↗
      </a>
      <p>
        {t('footer.notice')}{' '}
        <a className="underline" href={`mailto:${email}`}>
          {email}
        </a>
        .
      </p>
    </div>
  );
};

export default Feedback;
