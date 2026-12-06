import type { Metadata } from 'next';
import { DownloaderApp } from '@/src/downloader/DownloaderApp';

export const metadata: Metadata = {
  title: 'Universal Media Downloader | Zaid Ashiq',
  description:
    'Paste any supported link to auto-detect platform, view channel name, views, and upload date, select Video or Audio quality, and download.',
};

export default function DownloaderPage() {
  return <DownloaderApp />;
}
