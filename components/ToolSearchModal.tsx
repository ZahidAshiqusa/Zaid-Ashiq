'use client';

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Code2,
  CornerDownLeft,
  Download,
  FileText,
  GraduationCap,
  Lock,
  RefreshCw,
  Search,
  Shield,
  Store,
  X,
} from 'lucide-react';
import {
  QUICK_SEARCH_SUGGESTIONS,
  getAllUnifiedTools,
  getUnifiedCategories,
  searchUnifiedTools,
  type UnifiedCategoryId,
  type UnifiedToolItem,
} from '@/lib/tools/unifiedHub';
import { triggerCatLoader } from '@/components/SitePreloader';

interface ToolSearchModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
}

export function getCategoryIcon(categoryId: UnifiedCategoryId) {
  switch (categoryId) {
    case 'downloader':
      return Download;
    case 'converter':
      return RefreshCw;
    case 'pdf-media':
      return FileText;
    case 'cyber-security':
      return Shield;
    case 'crypto':
      return Lock;
    case 'developer':
      return Code2;
    case 'educational':
      return GraduationCap;
    case 'apps':
      return Store;
  }
}

export function getCategoryTheme(categoryId: UnifiedCategoryId) {
  switch (categoryId) {
    case 'downloader':
      return {
        iconBox: 'bg-rose-50 text-rose-600 border-rose-200/80',
        appTile:
          'bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-rose-500/20',
        typeInk: 'text-rose-600',
        topBar: 'from-rose-500 to-orange-500',
        hoverBorder: 'hover:border-rose-300/90',
      };
    case 'converter':
      return {
        iconBox: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
        appTile:
          'bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-indigo-500/20',
        typeInk: 'text-indigo-600',
        topBar: 'from-indigo-500 to-blue-500',
        hoverBorder: 'hover:border-indigo-300/90',
      };
    case 'pdf-media':
      return {
        iconBox: 'bg-sky-50 text-sky-600 border-sky-200/80',
        appTile:
          'bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-sky-500/20',
        typeInk: 'text-sky-600',
        topBar: 'from-sky-500 to-cyan-500',
        hoverBorder: 'hover:border-sky-300/90',
      };
    case 'cyber-security':
      return {
        iconBox: 'bg-violet-50 text-violet-600 border-violet-200/80',
        appTile:
          'bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-violet-500/20',
        typeInk: 'text-violet-600',
        topBar: 'from-violet-500 to-purple-500',
        hoverBorder: 'hover:border-violet-300/90',
      };
    case 'crypto':
      return {
        iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
        appTile:
          'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20',
        typeInk: 'text-emerald-600',
        topBar: 'from-emerald-500 to-teal-500',
        hoverBorder: 'hover:border-emerald-300/90',
      };
    case 'developer':
      return {
        iconBox: 'bg-blue-50 text-blue-600 border-blue-200/80',
        appTile:
          'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-blue-500/20',
        typeInk: 'text-blue-600',
        topBar: 'from-blue-500 to-indigo-500',
        hoverBorder: 'hover:border-blue-300/90',
      };
    case 'educational':
      return {
        iconBox: 'bg-amber-50 text-amber-600 border-amber-200/80',
        appTile:
          'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-amber-500/20',
        typeInk: 'text-amber-700',
        topBar: 'from-amber-500 to-orange-500',
        hoverBorder: 'hover:border-amber-300/90',
      };
    case 'apps':
      return {
        iconBox: 'bg-teal-50 text-teal-600 border-teal-200/80',
        appTile:
          'bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-teal-500/20',
        typeInk: 'text-teal-600',
        topBar: 'from-teal-500 to-emerald-500',
        hoverBorder: 'hover:border-teal-300/90',
      };
  }
}

export function ToolSearchModal({
  open,
  initialQuery = '',
  onClose,
}: ToolSearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const [categoryFilter, setCategoryFilter] = useState<UnifiedCategoryId | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const categories = useMemo(() => getUnifiedCategories(), []);
  const totalTools = useMemo(() => getAllUnifiedTools().length, []);

  const results = useMemo(() => {
    return searchUnifiedTools(deferredQuery, categoryFilter).slice(0, 36);
  }, [deferredQuery, categoryFilter]);

  const safeActiveIndex =
    results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 16);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleOpenTool = (tool: UnifiedToolItem) => {
    onClose();
    const isSamePath =
      typeof window !== 'undefined' && window.location.pathname === tool.href;
    triggerCatLoader(
      `Loading ${tool.name}...`,
      isSamePath ? 260 : undefined,
      isSamePath ? undefined : tool.href,
    );
    router.push(tool.href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
      return;
    }
    if (e.key === 'Enter' && results[safeActiveIndex]) {
      e.preventDefault();
      handleOpenTool(results[safeActiveIndex]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-12 sm:pt-20 pb-6"
          role="dialog"
          aria-modal="true"
          aria-label="Search all web tools"
          onKeyDown={handleKeyDown}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
          />

          {/* Command Palette Panel */}
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl max-h-[82vh]"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Search className="h-4 w-4" aria-hidden="true" />
              </div>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={`Search ${totalTools} tools by name or type (cyber, converter, educational)...`}
                aria-label="Search tools"
                className="w-full bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0"
              >
                ESC
              </button>
            </div>

            {/* Category Quick Filter Row */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setActiveIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  categoryFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                All
              </button>
              {categories.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat.id);
                      setActiveIndex(0);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Popular Quick Queries when Empty */}
            {!query && categoryFilter === 'all' && (
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 px-4 py-2.5 text-xs">
                <span className="font-medium text-slate-400 mr-1">Try:</span>
                {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      setActiveIndex(0);
                      inputRef.current?.focus();
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}

            {/* Results List */}
            <div className="flex-1 overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-6 py-12 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-900">
                    No matching tools for &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-xs text-slate-500">
                    Try searching by type like Downloader, Converter, Cyber, Educational, or PDF.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setCategoryFilter('all');
                    }}
                    className="mt-2 inline-flex items-center rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors"
                  >
                    Reset Search
                  </button>
                </div>
              ) : (
                <ul role="listbox" aria-label="Matching tools" className="space-y-1">
                  {results.map((tool, index) => {
                    const Icon = getCategoryIcon(tool.categoryId);
                    const theme = getCategoryTheme(tool.categoryId);
                    const isSelected = index === safeActiveIndex;
                    return (
                      <li key={tool.id} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => handleOpenTool(tool)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            isSelected
                              ? 'bg-indigo-50/90 text-slate-900'
                              : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${theme.iconBox}`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span
                                  className={`text-sm font-semibold truncate ${
                                    isSelected ? 'text-indigo-700' : 'text-slate-900'
                                  }`}
                                >
                                  {tool.name}
                                </span>
                                <span
                                  className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${theme.typeInk}`}
                                >
                                  {tool.toolType}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                                {tool.description}
                              </p>
                            </div>
                          </div>

                          <ArrowUpRight
                            className={`h-4 w-4 shrink-0 transition-transform ${
                              isSelected
                                ? 'text-indigo-600 translate-x-0.5 -translate-y-0.5'
                                : 'text-slate-300'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Keyboard Hint Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-2.5 text-[11px] text-slate-500">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                    ↑↓
                  </kbd>
                  Navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                    <CornerDownLeft className="h-2.5 w-2.5" aria-hidden="true" />
                  </kbd>
                  Open tool
                </span>
              </div>
              <span className="font-mono tabular-nums text-slate-500">
                {results.length} {results.length === 1 ? 'result' : 'results'}
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
