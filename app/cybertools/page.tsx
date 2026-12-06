import type { Metadata } from 'next';
import { CyberToolsDirectory } from '@/src/cybertools/CyberToolsDirectory';

export const metadata: Metadata = {
  title: 'CyberTools — Modern CyberChef Operations Suite | Zaid Ashiq',
  description:
    'Modern CyberChef-inspired workbench with 40+ encoding, hashing, AES-256-GCM encryption, XOR brute-force, forensics, and recipe chaining operations.',
};

export default function CyberToolsDirectoryPage() {
  return <CyberToolsDirectory />;
}
