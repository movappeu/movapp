type TrackDownload = (event: 'Download', options: { props: { language: string; url: string; category: string } }) => void;

export const handleDownloadPdfs = (plausible: TrackDownload, language: string, url: string, category: string): void => {
  console.log(`${category} - Download PDF`);
  plausible('Download', { props: { language, url, category } });
};
