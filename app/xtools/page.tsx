import type { Metadata } from 'next';
import { ToolDirectory } from '@/src/tools/ToolDirectory';

export const metadata: Metadata = {
  title: 'X-Tools — PDF, Image, Audio & Developer Studio | Zaid Ashiq',
  description:
    'Browse 63+ tools in X-Tools including PDF generator, PDF merge & split, canvas image cropper, passport photo studio, audio trimmer, and developer utilities.',
};

export default function XToolsDirectoryPage() {
  return <ToolDirectory suite="x-tools" />;
}
