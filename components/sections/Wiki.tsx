import Head from 'next/head';

interface WikiProps {
  html: string;
  title: string;
}

const Wiki = ({ html, title }: WikiProps) => (
  <>
    <Head>
      <title>{title}</title>
    </Head>
    <div className="max-w-7xl m-auto" id="markdown" dangerouslySetInnerHTML={{ __html: html }} />
  </>
);

export default Wiki;
