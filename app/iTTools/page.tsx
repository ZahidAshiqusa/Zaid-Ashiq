import type { Metadata } from 'next';
import { ToolDirectory } from '@/src/tools/ToolDirectory';

export const metadata: Metadata = {
  title: 'IT-Tools — Developer & Network Utilities | Zaid Ashiq',
  description:
    'Browse 53+ clean browser-local developer utilities including hash digests, JWT decoder, QR generator, regex tester, and CIDR subnet calculator.',
};

export default function ItToolsDirectoryPage() {
  return <ToolDirectory suite="it-tools" />;
}
