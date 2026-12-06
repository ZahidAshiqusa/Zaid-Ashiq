import { PortfolioApp } from '@/components/PortfolioApp';
import { loadPortfolioBundle } from '@/lib/portfolioStore';
import {
  getUnifiedCategories,
  type UnifiedCategoryId,
} from '@/lib/tools/unifiedHub';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{ category?: string; view?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [bundle, resolvedParams] = await Promise.all([
    loadPortfolioBundle(),
    searchParams,
  ]);

  const validIds = new Set(getUnifiedCategories().map((c) => c.id));
  const rawCategory = resolvedParams?.category;
  const initialCategory: UnifiedCategoryId | 'all' =
    rawCategory && validIds.has(rawCategory as UnifiedCategoryId)
      ? (rawCategory as UnifiedCategoryId)
      : 'all';

  const initialView: 'tools' | 'about' =
    resolvedParams?.view === 'about' ? 'about' : 'tools';

  return (
    <PortfolioApp
      key={`${initialView}-${initialCategory}`}
      initialProfile={bundle.profile}
      initialContent={bundle.content}
      initialCategory={initialCategory}
      initialView={initialView}
    />
  );
}
