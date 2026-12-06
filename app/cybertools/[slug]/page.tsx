import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CYBER_OPERATIONS, resolveCyberOpBySlug } from '@/lib/cybertools/engine';
import { CyberToolRunner } from '@/src/cybertools/CyberToolRunner';

interface CyberToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return [
    { slug: 'recipe-workbench' },
    ...CYBER_OPERATIONS.map((op) => ({ slug: op.id })),
  ];
}

export async function generateMetadata({
  params,
}: CyberToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === 'recipe-workbench') {
    return {
      title: 'Cyber Recipe Workbench | Zahid Hussain',
      description:
        'Chain multiple Cyber encoding, crypto, compression, and forensics steps with live Auto-Bake.',
    };
  }
  const op = resolveCyberOpBySlug(slug);
  if (!op) {
    return { title: 'Operation Not Found | Zahid Hussain' };
  }
  return {
    title: `${op.name} | Zahid Hussain`,
    description: op.description,
  };
}

export default async function CyberToolSinglePage({
  params,
}: CyberToolPageProps) {
  const { slug } = await params;
  if (slug === 'recipe-workbench') {
    return <CyberToolRunner operationId="from-base64" recipeMode />;
  }
  const op = resolveCyberOpBySlug(slug);
  if (!op) {
    notFound();
  }
  return <CyberToolRunner operationId={op.id} />;
}
