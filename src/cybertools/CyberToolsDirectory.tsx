'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Binary,
  FileArchive,
  Globe,
  KeyRound,
  Layers,
  Lock,
  ScanSearch,
  Search,
  Shield,
  Workflow,
} from 'lucide-react';
import { SuiteShell } from '@/components/SuiteShell';
import {
  CYBER_OPERATIONS,
  type CyberCategory,
} from '@/lib/cybertools/engine';

function getCategoryIcon(category: CyberCategory) {
  switch (category) {
    case 'Encoding & Data':
      return <Binary className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Ciphers & XOR':
      return <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Crypto & Hashing':
      return <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Compression':
      return <FileArchive className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Web & Parsing':
      return <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Forensics & Analysis':
    default:
      return <ScanSearch className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
}

export function CyberToolsDirectory() {
  const categories = useMemo(
    () => [
      'All',
      ...Array.from(new Set(CYBER_OPERATIONS.map((op) => op.category))),
    ],
    [],
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const visibleOps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CYBER_OPERATIONS.filter((op) => {
      const catOk =
        selectedCategory === 'All' || op.category === selectedCategory;
      const qOk =
        !q ||
        op.name.toLowerCase().includes(q) ||
        op.description.toLowerCase().includes(q) ||
        op.category.toLowerCase().includes(q) ||
        op.id.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <SuiteShell
      activeSuite="cybertools"
      title="CyberTools"
      subtitle={`${CYBER_OPERATIONS.length} Operations`}
      backHref="/"
      backLabel="Back to Projects"
    >
      <div className="space-y-6">
        {/* Clean Directory Header */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 text-violet-700">
              <Shield className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-widest text-violet-700">
                CyberTools · Modern CyberChef Suite
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                CyberTools ({CYBER_OPERATIONS.length} Operations)
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pick any encoding, cipher, cryptographic hash, AES-GCM encryption, or forensics extractor below. Every tool opens on its own clean page and runs 100% locally in your browser.
              </p>
            </div>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${CYBER_OPERATIONS.length} cyber operations...`}
              aria-label="Search CyberTools"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/15"
            />
          </div>
        </section>

        {/* Highlighted Multi-Step Recipe Builder Link */}
        <Link
          href="/cybertools/recipe-workbench"
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-violet-200/90 bg-gradient-to-r from-violet-50/90 via-white to-indigo-50/70 p-5 shadow-2xs transition-all hover:border-violet-400 hover:shadow-md"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Workflow className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-violet-700">
                Multi-Step Pipeline
              </p>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-violet-700 transition-colors">
                CyberChef Recipe Workbench
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Chain multiple operations together (for example: From Base64 → Gzip Decompress → JSON Beautify) with live Auto-Bake.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white group-hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center">
            <span>Open Recipe Builder</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="CyberTools categories"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {cat === 'All' ? (
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  getCategoryIcon(cat as CyberCategory)
                )}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Operations List Grid */}
        {visibleOps.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <p className="text-base font-semibold text-slate-900">
              No operations match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700 transition-colors"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleOps.map((op) => (
              <Link
                key={op.id}
                href={`/cybertools/${op.id}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700">
                      {getCategoryIcon(op.category)}
                      <span>{op.category}</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-violet-700 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900 group-hover:text-violet-700 transition-colors">
                    {op.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {op.description}
                  </p>
                </div>

                <p className="mt-4 pt-3 border-t border-slate-100 font-mono text-[11px] text-slate-400 truncate">
                  /cybertools/{op.id}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </SuiteShell>
  );
}
