import type { JSX } from 'react';
import NextDocument, { DocumentContext, Html, Main, NextScript, Head } from 'next/document';
import { getCountryVariant } from 'utils/locales';
import { isUkrainianPath, withBasePath } from 'utils/sitePaths';

/**
 * Document default
 * @returns {JSX.Element}
 */
const Document = ({ pathname }: { pathname: string }): JSX.Element => {
  return (
    <Html lang={isUkrainianPath(pathname) ? 'uk' : getCountryVariant()}>
      <Head>
        <link rel="icon" href={withBasePath('/favicon.ico')} sizes="any" />
        <link rel="icon" href={withBasePath('/icon.svg')} type="image/svg+xml" />
        <link rel="apple-touch-icon" href={withBasePath('/apple-touch-icon.png')} />
        <link rel="manifest" href={withBasePath('/manifest.webmanifest')} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
};

Document.getInitialProps = async (context: DocumentContext) => ({
  ...(await NextDocument.getInitialProps(context)),
  pathname: context.pathname,
});

export default Document;
