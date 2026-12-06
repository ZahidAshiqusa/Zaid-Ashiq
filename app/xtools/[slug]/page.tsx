import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getToolsForSuite, resolveToolBySlug } from '@/lib/tools/catalog';
import { ToolWorkbench } from '@/src/tools/ToolWorkbench';

interface XToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  const base = getToolsForSuite('x-tools').map((t) => ({ slug: t.id }));
  return [...base, { slug: 'pdfgenrator' }];
}

export async function generateMetadata({
  params,
}: XToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = resolveToolBySlug('x-tools', slug);
  if (!tool) {
    return { title: 'Tool Not Found | Zahid Hussain' };
  }
  return {
    title: `${tool.name} | Zahid Hussain`,
    description: tool.description,
  };
}

export default async function XToolSinglePage({ params }: XToolPageProps) {
  const { slug } = await params;
  const tool = resolveToolBySlug('x-tools', slug);
  if (!tool) {
    notFound();
  }
  return <ToolWorkbench suite="x-tools" toolId={tool.id} />;
}
