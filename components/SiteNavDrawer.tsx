'use client';

import React, { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  FileDown,
  LayoutGrid,
  User,
  X,
} from 'lucide-react';
import { ZAHID_CV_DATA } from '@/lib/cvData';
import {
  downloadZahidCvPdf,
  ZAHID_CV_FILENAME,
  ZAHID_CV_PUBLIC_PATH,
} from '@/lib/zahidCvPdfBase64';
import {
  getAllUnifiedTools,
  getCategoryCounts,
  getUnifiedCategories,
  type UnifiedCategoryId,
} from '@/lib/tools/unifiedHub';
import {
  getCategoryIcon,
  getCategoryTheme,
} from '@/components/ToolSearchModal';
import { triggerCatLoader } from '@/components/SitePreloader';

interface SiteNavDrawerProps {
  open: boolean;
  onClose: () => void;
  activeView?: 'tools' | 'about';
  selectedCategory?: UnifiedCategoryId | 'all';
  onSelectCategory?: (categoryId: UnifiedCategoryId | 'all') => void;
  onOpenAbout?: () => void;
  cvHref?: string;
}

export function SiteNavDrawer({
  open,
  onClose,
  activeView = 'tools',
  selectedCategory = 'all',
  onSelectCategory,
  onOpenAbout,
  cvHref = ZAHID_CV_PUBLIC_PATH,
}: SiteNavDrawerProps) {
  const router = useRouter();
  const allTools = useMemo(() => getAllUnifiedTools(), []);
  const categories = useMemo(() => getUnifiedCategories(), []);
  const categoryCounts = useMemo(() => getCategoryCounts(allTools), [allTools]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSelectCategory = (catId: UnifiedCategoryId | 'all') => {
    onClose();
    if (onSelectCategory) {
      onSelectCategory(catId);
      return;
    }
    const currentPathWithQuery =
      typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : '';

    if (catId === 'all') {
      const target = '/';
      triggerCatLoader(
        'Returning to categories...',
        currentPathWithQuery === target ? 260 : undefined,
        currentPathWithQuery === target ? undefined : '/',
      );
      router.push(target);
    } else if (catId === 'downloader') {
      const target = '/downloader';
      triggerCatLoader(
        'Loading Universal Media Downloader...',
        window.location.pathname === target ? 260 : undefined,
        window.location.pathname === target ? undefined : target,
      );
      router.push(target);
    } else {
      const target = `/?category=${encodeURIComponent(catId)}`;
      triggerCatLoader(
        'Returning to categories...',
        currentPathWithQuery === target ? 260 : undefined,
        currentPathWithQuery === target ? undefined : '/',
      );
      router.push(target);
    }
  };

  const handleOpenAbout = () => {
    onClose();
    if (onOpenAbout) {
      onOpenAbout();
      return;
    }
    const target = '/?view=about';
    const currentPathWithQuery =
      typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : '';
    triggerCatLoader(
      'Opening profile...',
      currentPathWithQuery === target ? 260 : undefined,
      currentPathWithQuery === target ? undefined : '/',
    );
    router.push(target);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Categories and Developer Navigation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white font-bold text-xs">
                  ZH
                </span>
                <span className="text-sm font-bold text-slate-950">
                  Navigation
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
              {/* Dedicated About Developer Entry */}
              <div className="space-y-2">
                <p className="px-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Developer Profile
                </p>
                <button
                  type="button"
                  onClick={handleOpenAbout}
                  className={`group flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all duration-150 ${
                    activeView === 'about'
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-950'
                      : 'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-indigo-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                      <User className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-950">
                        About {ZAHID_CV_DATA.fullName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        CV, Experience, Skills &amp; Contact
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* All Categories */}
              <div className="space-y-2">
                <p className="px-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Tool Categories
                </p>

                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('all')}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      activeView === 'tools' && selectedCategory === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                      <span>All Categories</span>
                    </span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        activeView === 'tools' && selectedCategory === 'all'
                          ? 'text-slate-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {allTools.length}
                    </span>
                  </button>

                  {categories.map((cat) => {
                    const CatIcon = getCategoryIcon(cat.id);
                    const theme = getCategoryTheme(cat.id);
                    const isSelected =
                      activeView === 'tools' && selectedCategory === cat.id;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                          isSelected
                            ? 'bg-indigo-600 text-white font-semibold'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                              isSelected
                                ? 'border-white/25 bg-white/15 text-white'
                                : theme.iconBox
                            }`}
                          >
                            <CatIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span>{cat.label}</span>
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isSelected ? 'text-indigo-100' : 'text-slate-400'
                          }`}
                        >
                          {categoryCounts[cat.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer CV Link */}
            <div className="border-t border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
              <a
                href={cvHref}
                download={ZAHID_CV_FILENAME}
                onClick={downloadZahidCvPdf}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Download CV (PDF)</span>
              </a>
              <p className="text-center font-mono text-[11px] text-slate-500">
                {ZAHID_CV_DATA.mobile} · {ZAHID_CV_DATA.email}
              </p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
