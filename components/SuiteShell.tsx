'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Code2, Menu, Phone, X } from 'lucide-react';
import {
  DEVELOPER_CONTACT,
  DEVELOPER_NAME,
  DEVELOPER_WHATSAPP,
} from '@/lib/envProfile';
import { ZAHID_CV_DATA } from '@/lib/cvData';
import {
  downloadZahidCvPdf,
  ZAHID_CV_FILENAME,
  ZAHID_CV_PUBLIC_PATH,
} from '@/lib/zahidCvPdfBase64';
import { SiteNavDrawer } from '@/components/SiteNavDrawer';
import { notifyPageViewMounted } from '@/components/SitePreloader';
import type { UnifiedCategoryId } from '@/lib/tools/unifiedHub';

export type SuiteKey =
  | 'almumtaz'
  | 'pos'
  | 'ittools'
  | 'xtools'
  | 'cybertools'
  | 'downloader';

interface SuiteShellProps {
  activeSuite: SuiteKey;
  title: string;
  subtitle?: string;
  backHref: string;
  backLabel: string;
  children: React.ReactNode;
  hideFooter?: boolean;
  fullWidth?: boolean;
}

function mapSuiteToCategory(suite: SuiteKey): UnifiedCategoryId | 'all' {
  switch (suite) {
    case 'downloader':
      return 'downloader';
    case 'cybertools':
      return 'cyber-security';
    case 'xtools':
      return 'pdf-media';
    case 'ittools':
      return 'converter';
    case 'almumtaz':
    case 'pos':
      return 'apps';
  }
}

export function SuiteShell({
  activeSuite,
  title,
  backHref,
  children,
  hideFooter = false,
  fullWidth = false,
}: SuiteShellProps) {
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    notifyPageViewMounted();
  }, [activeSuite, title]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      {/* Minimal Tool Header: ONLY Back Button + Top-Corner Navigate Button */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div
          className={`mx-auto flex h-16 items-center justify-between gap-3 px-4 sm:px-6 ${
            fullWidth ? 'max-w-[1440px]' : 'max-w-6xl'
          }`}
        >
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back</span>
          </Link>

          <button
            type="button"
            onClick={() => setNavOpen((prev) => !prev)}
            aria-label="Open categories and about navigation"
            aria-expanded={navOpen}
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-600 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:brightness-110 hover:shadow-md hover:shadow-indigo-600/25 active:scale-[0.97] whitespace-nowrap shrink-0"
          >
            {navOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
            )}
            <span>Navigate</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 ${
          fullWidth ? 'max-w-[1440px]' : 'max-w-6xl'
        }`}
      >
        {children}
      </main>

      {/* Clean Minimal Developer Footer */}
      {!hideFooter && (
        <footer className="border-t border-slate-200/90 bg-white">
          <div
            className={`mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 px-4 py-4 sm:px-6 text-xs text-slate-500 ${
              fullWidth ? 'max-w-[1440px]' : 'max-w-6xl'
            }`}
          >
            <div className="flex items-center gap-2 text-slate-700">
              <Code2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
              <span>
                Developed by <strong className="font-semibold text-slate-900">{DEVELOPER_NAME}</strong>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href={ZAHID_CV_PUBLIC_PATH}
                download={ZAHID_CV_FILENAME}
                onClick={downloadZahidCvPdf}
                className="font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                Download CV
              </a>
              <a
                href={`tel:${DEVELOPER_CONTACT}`}
                className="inline-flex items-center gap-1 font-mono text-slate-700 hover:text-indigo-600 transition-colors"
              >
                <Phone className="h-3 w-3" aria-hidden="true" />
                <span>{ZAHID_CV_DATA.mobile}</span>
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
      )}

      <SiteNavDrawer
        open={navOpen}
        onClose={() => setNavOpen(false)}
        selectedCategory={mapSuiteToCategory(activeSuite)}
      />
    </div>
  );
}
