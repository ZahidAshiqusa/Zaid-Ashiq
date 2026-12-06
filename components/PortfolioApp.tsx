'use client';

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Code2,
  Command,
  Download,
  FileDown,
  GraduationCap,
  Home,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Search,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import type { PortfolioStaticData } from '@/lib/portfolioData';
import {
  DEVELOPER_CONTACT,
  DEVELOPER_NAME,
  DEVELOPER_WHATSAPP,
  type EnvProfileConfig,
} from '@/lib/envProfile';
import { ZAHID_CV_DATA } from '@/lib/cvData';
import {
  downloadZahidCvPdf,
  ZAHID_CV_FILENAME,
  ZAHID_CV_PUBLIC_PATH,
} from '@/lib/zahidCvPdfBase64';
import { validateContactForm } from '@/lib/contactValidation';
import {
  QUICK_SEARCH_SUGGESTIONS,
  getAllUnifiedTools,
  getUnifiedCategories,
  groupToolsByCategory,
  searchUnifiedTools,
  type UnifiedCategoryId,
} from '@/lib/tools/unifiedHub';
import {
  ToolSearchModal,
  getCategoryIcon,
  getCategoryTheme,
} from '@/components/ToolSearchModal';
import { SiteNavDrawer } from '@/components/SiteNavDrawer';
import { getToolAppIcon } from '@/components/ToolIconMap';
import {
  notifyPageViewMounted,
  triggerCatLoader,
} from '@/components/SitePreloader';

interface PortfolioAppProps {
  initialProfile: EnvProfileConfig;
  initialContent: PortfolioStaticData;
  initialCategory?: UnifiedCategoryId | 'all';
  initialView?: 'tools' | 'about';
}

type ActiveView = 'tools' | 'about';

export function PortfolioApp({
  initialProfile,
  initialContent,
  initialCategory = 'all',
  initialView = 'tools',
}: PortfolioAppProps) {
  const router = useRouter();
  const profile = initialProfile;
  const _content = initialContent;

  const [activeView, setActiveView] = useState<ActiveView>(initialView);
  const [selectedCategory, setSelectedCategory] = useState<UnifiedCategoryId | 'all'>(
    initialCategory,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchModalKey, setSearchModalKey] = useState(0);

  const resultsAnchorRef = useRef<HTMLDivElement | null>(null);

  // Contact form state inside About view
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    email: string;
    normalizedPhone?: string;
  } | null>(null);

  const allTools = useMemo(() => getAllUnifiedTools(), []);
  const categories = useMemo(() => getUnifiedCategories(), []);

  const filteredTools = useMemo(
    () => searchUnifiedTools(deferredSearchQuery, selectedCategory),
    [deferredSearchQuery, selectedCategory],
  );

  const groupedTools = useMemo(
    () => groupToolsByCategory(filteredTools),
    [filteredTools],
  );

  const activeCategoryMeta = useMemo(
    () => categories.find((c) => c.id === selectedCategory) ?? null,
    [categories, selectedCategory],
  );

  const openCommandSearch = () => {
    setNavDrawerOpen(false);
    setSearchModalKey((k) => k + 1);
    setSearchModalOpen(true);
  };

  const selectCategoryFromNav = (categoryId: UnifiedCategoryId | 'all') => {
    if (activeView === 'about') {
      triggerCatLoader('Returning to categories...', 340);
    }
    setActiveView('tools');
    setSelectedCategory(categoryId);
    setNavDrawerOpen(false);
    window.setTimeout(() => {
      if (categoryId === 'all') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        resultsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const openAboutFromNav = () => {
    setActiveView('about');
    setNavDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    notifyPageViewMounted();
  }, [initialCategory, initialView, activeView, selectedCategory]);

  // Global keyboard shortcuts: Cmd/Ctrl+K or '/' for quick search
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setNavDrawerOpen(false);
        setSearchModalKey((k) => k + 1);
        setSearchModalOpen((prev) => !prev);
        return;
      }

      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setNavDrawerOpen(false);
        setSearchModalKey((k) => k + 1);
        setSearchModalOpen(true);
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      openCommandSearch();
      return;
    }
    if (filteredTools.length === 1) {
      triggerCatLoader(
        `Loading ${filteredTools[0].name}...`,
        undefined,
        filteredTools[0].href,
      );
      router.push(filteredTools[0].href);
      return;
    }
    if (filteredTools.length > 0) {
      resultsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm({
      name: contactName,
      email: contactEmail,
      phone: contactPhone,
      message: contactMessage,
    });

    if (!validation.valid) {
      setContactErrors(validation.errors as Record<string, string>);
      return;
    }

    setContactErrors({});
    setSubmittedRecord({
      name: contactName.trim(),
      email: contactEmail.trim(),
      normalizedPhone: validation.normalizedPhone,
    });
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setContactMessage('');
  };

  const displayName = ZAHID_CV_DATA.fullName;
  const cvHref = ZAHID_CV_PUBLIC_PATH;
  const isFiltered = searchQuery.trim().length > 0 || selectedCategory !== 'all';

  void _content;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      {/* Minimal Top Bar with Top-Corner Navigate Button */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              if (activeView === 'about') {
                triggerCatLoader('Returning to categories...', 340);
              }
              setActiveView('tools');
              setSelectedCategory('all');
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white font-bold text-xs tracking-tight transition-all duration-200 group-hover:bg-indigo-600 group-hover:scale-105">
              ZH
            </span>
            <span className="text-sm sm:text-base font-bold tracking-tight text-slate-950 whitespace-nowrap">
              {displayName}
            </span>
          </button>

          {/* Top-Right Corner Controls: Compact Search + Cool Navigate Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCommandSearch}
              aria-label="Open quick tool search"
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 transition-all duration-150 hover:border-indigo-300 hover:bg-white hover:text-indigo-700 active:scale-[0.98] whitespace-nowrap"
            >
              <Search
                className="h-4 w-4 text-slate-500 group-hover:text-indigo-600 transition-colors"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                <Command className="h-2.5 w-2.5" aria-hidden="true" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setNavDrawerOpen((prev) => !prev)}
              aria-label="Open categories and about navigation"
              aria-expanded={navDrawerOpen}
              className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-600 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:brightness-110 hover:shadow-md hover:shadow-indigo-600/25 active:scale-[0.97] whitespace-nowrap"
            >
              {navDrawerOpen ? (
                <X className="h-4 w-4 transition-transform duration-200" aria-hidden="true" />
              ) : (
                <Menu
                  className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
              )}
              <span>Navigate</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeView === 'tools' ? (
            <motion.div
              key="tools-hub-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              {/* Crisp Hero Band + Cool Search Studio */}
              <section className="border-b border-slate-200/80 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
                  <div className="mx-auto max-w-3xl text-center space-y-2.5">
                    <p className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600">
                      {allTools.length} Instant Tools · {categories.length} Categories · App Gallery
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-950 text-balance leading-[1.12]">
                      All Tools, Ready Like an App Gallery
                    </h1>
                    <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
                      Tap any app icon below to launch instantly, or use the top-right Navigate menu to switch categories or view developer details.
                    </p>
                  </div>

                  {/* Elevated Cool Search Bar + Animated Search Button */}
                  <form
                    onSubmit={handleHeroSearchSubmit}
                    className="mx-auto mt-6 max-w-2xl"
                    role="search"
                    aria-label="Search all tools"
                  >
                    <div className="group flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/12 hover:border-slate-300">
                      <div className="relative flex flex-1 items-center">
                        <Search
                          className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-600 absolute left-3.5 pointer-events-none transition-colors"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search tools, converters, cyber, PDF..."
                          aria-label="Search all tools by name or type"
                          className="w-full rounded-xl bg-transparent py-2.5 pl-11 pr-9 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Clear search"
                            className="absolute right-2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:brightness-110 hover:shadow-md hover:shadow-indigo-600/25 active:scale-[0.98] whitespace-nowrap shrink-0"
                      >
                        <Search className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {searchQuery.trim()
                            ? filteredTools.length === 1
                              ? 'Open Tool'
                              : `Show ${filteredTools.length}`
                            : 'Quick Search'}
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Quick Search Shortcuts */}
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs">
                      <span className="text-slate-400 font-medium mr-1">Try:</span>
                      {QUICK_SEARCH_SUGGESTIONS.map((term) => {
                        const isActiveTerm =
                          searchQuery.trim().toLowerCase() === term.toLowerCase();
                        return (
                          <button
                            key={term}
                            type="button"
                            onClick={() => {
                              setSelectedCategory('all');
                              setSearchQuery(isActiveTerm ? '' : term);
                            }}
                            className={`rounded-lg border px-2.5 py-1 font-medium transition-all duration-150 active:scale-[0.97] ${
                              isActiveTerm
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                                : 'border-slate-200 bg-slate-50/80 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-900'
                            }`}
                          >
                            {term}
                          </button>
                        );
                      })}
                    </div>
                  </form>
                </div>
              </section>

              {/* App Gallery Directory by Category */}
              <div
                ref={resultsAnchorRef}
                className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 space-y-10"
              >
                {/* Contextual Active Filter Banner */}
                {isFiltered && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs sm:text-sm">
                    <div className="flex flex-wrap items-center gap-2 text-slate-600 tabular-nums">
                      <span>
                        Showing{' '}
                        <strong className="text-slate-950">{filteredTools.length}</strong>{' '}
                        {filteredTools.length === 1 ? 'app' : 'apps'}
                      </span>
                      {activeCategoryMeta && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="font-semibold text-indigo-700">
                            {activeCategoryMeta.label}
                          </span>
                        </>
                      )}
                      {searchQuery.trim() && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span>
                            matching{' '}
                            <span className="font-mono text-indigo-700">
                              &ldquo;{searchQuery.trim()}&rdquo;
                            </span>
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('all');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Show All Categories</span>
                    </button>
                  </div>
                )}

                {groupedTools.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
                    <p className="text-base font-bold text-slate-900">
                      No tools matched &ldquo;{searchQuery}&rdquo;
                    </p>
                    <p className="mx-auto max-w-md text-sm text-slate-500">
                      Try another keyword like Downloader, Converter, Cyber, Educational, PDF, or QR Code.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('all');
                      }}
                      className="mt-1 inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors"
                    >
                      Show All {allTools.length} Tools
                    </button>
                  </div>
                ) : (
                  <div className="space-y-10">
                    {groupedTools.map(({ category, tools }) => {
                      const CatIcon = getCategoryIcon(category.id);
                      const theme = getCategoryTheme(category.id);

                      return (
                        <section
                          key={category.id}
                          aria-labelledby={`cat-heading-${category.id}`}
                          className="rounded-3xl border border-slate-200/85 bg-white p-5 sm:p-6 shadow-2xs space-y-6"
                        >
                          {/* Category Section Header */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${theme.iconBox}`}
                              >
                                <CatIcon className="h-4 w-4" aria-hidden="true" />
                              </div>
                              <div>
                                <div className="flex items-baseline gap-2">
                                  <h2
                                    id={`cat-heading-${category.id}`}
                                    className="text-base sm:text-lg font-bold tracking-tight text-slate-950"
                                  >
                                    {category.label}
                                  </h2>
                                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                                    {tools.length}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 hidden sm:block">
                                  {category.description}
                                </p>
                              </div>
                            </div>

                            {category.suiteHref && category.suiteLabel && (
                              <Link
                                href={category.suiteHref}
                                prefetch={false}
                                data-loader-label={`Loading ${category.label}...`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors whitespace-nowrap shrink-0"
                              >
                                <span>{category.suiteLabel}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            )}
                          </div>

                          {/* Compact App Gallery Icon Grid (Zero Long Cards, Zero Raw Paths) */}
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6">
                            {tools.map((tool) => {
                              const AppIcon = getToolAppIcon(tool.id, tool.categoryId);
                              const toolTheme = getCategoryTheme(tool.categoryId);

                              return (
                                <Link
                                  key={tool.id}
                                  href={tool.href}
                                  prefetch={false}
                                  title={tool.description}
                                  data-loader-label={`Loading ${tool.name}...`}
                                  className="group flex flex-col items-center text-center focus-visible:outline-none"
                                >
                                  <div
                                    className={`relative flex h-16 w-16 sm:h-[68px] sm:w-[68px] items-center justify-center rounded-[20px] shadow-md ring-1 ring-inset ring-white/25 transition-all duration-200 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.06] group-hover:shadow-lg group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-indigo-500 group-focus-visible:ring-offset-2 ${toolTheme.appTile}`}
                                  >
                                    {/* Subtle top specular shine like native app icons */}
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute inset-x-1 top-1 h-1/2 rounded-t-[16px] bg-gradient-to-b from-white/25 to-transparent"
                                    />
                                    <AppIcon
                                      className="relative h-7 w-7 sm:h-[30px] sm:w-[30px] stroke-[1.9] transition-transform duration-200 group-hover:scale-105"
                                      aria-hidden="true"
                                    />
                                  </div>

                                  <span className="mt-2.5 text-[12px] sm:text-[12.5px] font-semibold text-slate-900 leading-tight line-clamp-2 max-w-[104px] group-hover:text-indigo-700 transition-colors">
                                    {tool.name}
                                  </span>

                                  <span
                                    className={`mt-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider ${toolTheme.typeInk}`}
                                  >
                                    {tool.toolType}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* Complete All-in-One Developer About View populated directly from Zahid Hussain's CV */
            <motion.section
              key="about-developer-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-6"
            >
              {/* Clean Top Action Bar inside About: Back to Tools + Real PDF CV Download */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
                <button
                  type="button"
                  onClick={() => {
                    triggerCatLoader('Returning to categories...', 340);
                    setActiveView('tools');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-all hover:border-indigo-300 hover:text-indigo-700"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Categories</span>
                </button>

                <a
                  href={cvHref}
                  download={ZAHID_CV_FILENAME}
                  onClick={downloadZahidCvPdf}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-110 hover:shadow-md hover:shadow-indigo-600/20"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>Download CV (PDF)</span>
                </a>
              </div>

              <div className="grid gap-6 lg:grid-cols-12 items-start">
                {/* Left Sidebar: Personal Details, Education, Certifications, Direct Contact */}
                <aside className="lg:col-span-4 space-y-5">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-2xs">
                    <div className="flex items-center gap-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                        <Image
                          src={profile.portraitUrl}
                          alt={`Portrait of ${ZAHID_CV_DATA.fullName}`}
                          fill
                          sizes="80px"
                          referrerPolicy="no-referrer"
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <h1 className="text-xl font-bold tracking-tight text-slate-950">
                          {ZAHID_CV_DATA.fullName}
                        </h1>
                        <p className="mt-0.5 text-xs font-semibold text-indigo-600 leading-snug">
                          {ZAHID_CV_DATA.title}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 border-t border-slate-100 pt-4 text-sm">
                      <div className="flex items-start gap-2.5">
                        <UserCheck className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Father Name
                          </p>
                          <p className="font-medium text-slate-900">
                            {ZAHID_CV_DATA.fatherName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Calendar className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Date of Birth
                          </p>
                          <p className="font-medium text-slate-900">
                            {ZAHID_CV_DATA.dateOfBirth}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Phone className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Mobile Number
                          </p>
                          <a
                            href={`tel:${ZAHID_CV_DATA.phoneE164}`}
                            className="font-mono font-medium text-slate-900 hover:text-indigo-600 transition-colors"
                          >
                            {ZAHID_CV_DATA.mobile}
                          </a>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Mail className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Email Address
                          </p>
                          <a
                            href={`mailto:${ZAHID_CV_DATA.email}`}
                            className="font-medium text-slate-900 hover:text-indigo-600 transition-colors break-all"
                          >
                            {ZAHID_CV_DATA.email}
                          </a>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Home className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Address
                          </p>
                          <p className="font-medium text-slate-900 leading-snug">
                            {ZAHID_CV_DATA.address}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 space-y-2.5">
                      <a
                        href={cvHref}
                        download={ZAHID_CV_FILENAME}
                        onClick={downloadZahidCvPdf}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download CV (PDF)</span>
                      </a>
                      <a
                        href={`https://wa.me/${ZAHID_CV_DATA.whatsappNormalized}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                      >
                        <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        <span>WhatsApp {ZAHID_CV_DATA.mobile}</span>
                      </a>
                    </div>
                  </div>

                  {/* Education & Certifications Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-2xs">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-indigo-600">
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                        <h2 className="font-mono text-xs font-semibold uppercase tracking-widest">
                          Education
                        </h2>
                      </div>
                      <p className="text-base font-bold text-slate-950">
                        {ZAHID_CV_DATA.education.degree}
                      </p>
                      <p className="text-sm text-slate-600">
                        {ZAHID_CV_DATA.education.institution} ·{' '}
                        <span className="font-mono text-slate-800">
                          {ZAHID_CV_DATA.education.year}
                        </span>
                      </p>
                    </div>

                    <div className="border-t border-slate-100 pt-4 space-y-2">
                      <div className="flex items-center gap-2 text-amber-600">
                        <Award className="h-4 w-4" aria-hidden="true" />
                        <h2 className="font-mono text-xs font-semibold uppercase tracking-widest">
                          Certifications
                        </h2>
                      </div>
                      <p className="text-base font-bold text-slate-950">
                        {ZAHID_CV_DATA.certification.name}
                      </p>
                      <p className="text-sm text-slate-600">
                        {ZAHID_CV_DATA.certification.status} ·{' '}
                        <span className="font-mono text-slate-800">
                          {ZAHID_CV_DATA.certification.year}
                        </span>
                      </p>
                    </div>
                  </div>
                </aside>

                {/* Right Column: Summary, Work Experience, Core Skills & Direct Message */}
                <div className="lg:col-span-8 space-y-6">
                  {/* Professional Summary */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 space-y-4 shadow-2xs">
                    <p className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600">
                      Professional Summary
                    </p>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-950">
                      {ZAHID_CV_DATA.title}
                    </h2>
                    <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                      {ZAHID_CV_DATA.summary}
                    </p>

                    <div className="grid gap-3 pt-2 sm:grid-cols-3">
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                        <p className="font-mono text-xl font-bold text-slate-950 tabular-nums">
                          10+ Years
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-700">
                          Computer Experience
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                        <p className="font-mono text-xl font-bold text-slate-950 tabular-nums">
                          {allTools.length} Tools
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-700">
                          Live Web Platform
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                        <p className="font-mono text-xl font-bold text-slate-950 tabular-nums">
                          Google &amp; Meta
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-700">
                          Paid Ads Specialist
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Work Experience */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 space-y-4 shadow-2xs">
                    <div className="flex items-center gap-2 text-indigo-600">
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                      <p className="font-mono text-xs font-semibold uppercase tracking-widest">
                        Work Experience
                      </p>
                    </div>
                    <h3 className="text-lg font-bold text-slate-950">
                      {ZAHID_CV_DATA.experience.role}
                    </h3>
                    <ul className="space-y-3 text-sm leading-relaxed text-slate-700">
                      {ZAHID_CV_DATA.experience.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <CheckCircle2
                            className="h-4 w-4 text-indigo-600 mt-1 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Core Skills & Competencies */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 space-y-5 shadow-2xs">
                    <p className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600">
                      Core Skills &amp; Competencies
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {ZAHID_CV_DATA.coreSkills.map((group) => (
                        <div
                          key={group.category}
                          className="rounded-xl border border-slate-200/85 bg-slate-50/60 p-4 space-y-2.5"
                        >
                          <h3 className="text-sm font-bold text-slate-950">
                            {group.category}
                          </h3>
                          <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-600">
                            {group.items.map((skill) => (
                              <li key={skill} className="flex items-start gap-2">
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"
                                  aria-hidden="true"
                                />
                                <span>{skill}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Direct Message Form */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xs">
                    {submittedRecord ? (
                      <div className="space-y-4 py-4 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">
                          Message Received
                        </h3>
                        <p className="mx-auto max-w-md text-sm text-slate-600">
                          Thank you, <strong>{submittedRecord.name}</strong>. Your message from{' '}
                          <span className="font-mono text-slate-800">
                            {submittedRecord.email}
                          </span>{' '}
                          has been recorded.
                        </p>
                        <button
                          type="button"
                          onClick={() => setSubmittedRecord(null)}
                          className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                        >
                          Send Another Message
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                        <div className="space-y-1">
                          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600">
                            Direct Inquiry
                          </p>
                          <h3 className="text-lg font-bold text-slate-950">
                            Message {ZAHID_CV_DATA.fullName}
                          </h3>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="about-contact-name"
                              className="block text-xs font-semibold text-slate-700"
                            >
                              Full Name
                            </label>
                            <input
                              id="about-contact-name"
                              type="text"
                              value={contactName}
                              onChange={(e) => {
                                setContactName(e.target.value);
                                if (contactErrors.name) {
                                  setContactErrors((prev) => ({ ...prev, name: '' }));
                                }
                              }}
                              placeholder="Your name"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                            />
                            {contactErrors.name && (
                              <p role="alert" className="text-xs text-rose-600">
                                {contactErrors.name}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="about-contact-email"
                              className="block text-xs font-semibold text-slate-700"
                            >
                              Email Address
                            </label>
                            <input
                              id="about-contact-email"
                              type="email"
                              value={contactEmail}
                              onChange={(e) => {
                                setContactEmail(e.target.value);
                                if (contactErrors.email) {
                                  setContactErrors((prev) => ({ ...prev, email: '' }));
                                }
                              }}
                              placeholder="you@example.com"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                            />
                            {contactErrors.email && (
                              <p role="alert" className="text-xs text-rose-600">
                                {contactErrors.email}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="about-contact-phone"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            WhatsApp / Phone (Optional)
                          </label>
                          <input
                            id="about-contact-phone"
                            type="tel"
                            value={contactPhone}
                            onChange={(e) => {
                              setContactPhone(e.target.value);
                              if (contactErrors.phone) {
                                setContactErrors((prev) => ({ ...prev, phone: '' }));
                              }
                            }}
                            placeholder="03XX XXXXXXX"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                          />
                          {contactErrors.phone && (
                            <p role="alert" className="text-xs text-rose-600">
                              {contactErrors.phone}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="about-contact-message"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Message
                          </label>
                          <textarea
                            id="about-contact-message"
                            rows={3}
                            value={contactMessage}
                            onChange={(e) => {
                              setContactMessage(e.target.value);
                              if (contactErrors.message) {
                                setContactErrors((prev) => ({ ...prev, message: '' }));
                              }
                            }}
                            placeholder="Describe your e-commerce, web, or advertising project..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 resize-none"
                          />
                          {contactErrors.message && (
                            <p role="alert" className="text-xs text-rose-600">
                              {contactErrors.message}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>Send Message</span>
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Clean Minimal Footer (Zero Admin Links) */}
      <footer className="border-t border-slate-200/90 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 py-5 sm:px-6 text-xs text-slate-500">
          <div className="flex items-center gap-2 text-slate-700">
            <Code2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
            <span>
              Developed by{' '}
              <strong className="font-semibold text-slate-900">{DEVELOPER_NAME}</strong>
            </span>
            <span className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Chishtian, Bahawalnagar</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={cvHref}
              download={ZAHID_CV_FILENAME}
              onClick={downloadZahidCvPdf}
              className="font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              Download CV
            </a>
            <a
              href={`tel:${DEVELOPER_CONTACT}`}
              className="font-mono text-slate-700 hover:text-indigo-600 transition-colors"
            >
              {ZAHID_CV_DATA.mobile}
            </a>
            <a
              href={`https://wa.me/${DEVELOPER_WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </footer>

      {/* Shared Slide-Over Navigation Drawer */}
      <SiteNavDrawer
        open={navDrawerOpen}
        onClose={() => setNavDrawerOpen(false)}
        activeView={activeView}
        selectedCategory={selectedCategory}
        onSelectCategory={selectCategoryFromNav}
        onOpenAbout={openAboutFromNav}
        cvHref={cvHref}
      />

      {/* Interactive Command Search Modal */}
      <ToolSearchModal
        key={searchModalKey}
        open={searchModalOpen}
        initialQuery={searchQuery}
        onClose={() => setSearchModalOpen(false)}
      />
    </div>
  );
}
