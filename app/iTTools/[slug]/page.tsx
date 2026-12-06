import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getToolsForSuite, resolveToolBySlug } from '@/lib/tools/catalog';
import { ToolWorkbench } from '@/src/tools/ToolWorkbench';

interface ItToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getToolsForSuite('it-tools').map((t) => ({ slug: t.id }));
}

export async function generateMetadata({
  params,
}: ItToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = resolveToolBySlug('it-tools', slug);
  if (!tool) {
    return { title: 'Tool Not Found | Zahid Hussain' };
  }
  return {
    title: `${tool.name} | Zahid Hussain`,
    description: tool.description,
  };
}

export default async function ItToolSinglePage({ params }: ItToolPageProps) {
  const { slug } = await params;
  const tool = resolveToolBySlug('it-tools', slug);
  if (!tool) {
    notFound();
  }
  return <ToolWorkbench suite="it-tools" toolId={tool.id} />;
}
