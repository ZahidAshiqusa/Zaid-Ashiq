'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Code2,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Lock,
  Music,
  Network,
  RefreshCw,
  Search,
  Terminal,
  Type,
  Wrench,
} from 'lucide-react';
import { SuiteShell } from '@/components/SuiteShell';
import { getToolsForSuite, type ToolDefinition } from '@/lib/tools/catalog';

interface ToolDirectoryProps {
  suite: 'it-tools' | 'x-tools';
}

function getCategoryIcon(category: ToolDefinition['category']) {
  switch (category) {
    case 'Crypto':
      return <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Converter':
      return <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Web':
      return <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Images & SVG':
      return <ImageIcon className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'PDF Studio':
      return <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Audio & Video':
      return <Music className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Development':
      return <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Network':
      return <Network className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Math & Time':
      return <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'Text & Data':
    default:
      return <Type className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
}

export function ToolDirectory({ suite }: ToolDirectoryProps) {
  const tools = useMemo(() => getToolsForSuite(suite), [suite]);
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(tools.map((t) => t.category)))],
    [tools],
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const visibleTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((t) => {
      const catOk =
        selectedCategory === 'All' || t.category === selectedCategory;
      const qOk =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [tools, selectedCategory, searchQuery]);

  const basePath = suite === 'x-tools' ? '/xtools' : '/iTTools';
  const suiteName = suite === 'x-tools' ? 'X-Tools' : 'IT-Tools';
  const suiteDescription =
    suite === 'x-tools'
      ? 'Select any tool below to open it on its own dedicated page — PDF generator, image cropper, passport photo studio, audio trimmer, and developer utilities.'
      : 'Select any utility below to open it on its own dedicated page — cryptography, converters, web inspection, networking, and text tools.';

  return (
    <SuiteShell
      activeSuite={suite === 'x-tools' ? 'xtools' : 'ittools'}
      title={suiteName}
      subtitle={`${tools.length} Tools`}
      backHref="/"
      backLabel="Back to Projects"
    >
      <div className="space-y-6">
        {/* Clean Directory Header */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 max-w-2xl">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                suite === 'x-tools'
                  ? 'border-sky-200 bg-sky-50 text-sky-700'
                  : 'border-indigo-200 bg-indigo-50 text-indigo-700'
              }`}
            >
              {suite === 'x-tools' ? (
                <Wrench className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Terminal className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-widest text-indigo-600">
                {suiteName} Directory · {tools.length} Dedicated Pages
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {suiteName}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {suiteDescription}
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
              placeholder={`Search ${tools.length} tools...`}
              aria-label={`Search ${suiteName}`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
        </section>

        {/* Category Filter Strip */}
        <div
          role="tablist"
          aria-label="Tool categories"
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
                  getCategoryIcon(cat as ToolDefinition['category'])
                )}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Clean List / Grid of Tools */}
        {visibleTools.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <p className="text-base font-semibold text-slate-900">
              No tools match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTools.map((tool) => (
              <Link
                key={tool.id}
                href={`${basePath}/${tool.id}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600">
                      {getCategoryIcon(tool.category)}
                      <span>{tool.category}</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-indigo-600 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900 group-hover:text-indigo-700 transition-colors">
                    {tool.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                <p className="mt-4 pt-3 border-t border-slate-100 font-mono text-[11px] text-slate-400 truncate">
                  {basePath}/{tool.id}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </SuiteShell>
  );
}
