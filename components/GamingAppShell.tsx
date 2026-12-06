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

export type ActiveModuleKey =
  | 'portfolio'
  | 'almumtaz'
  | 'ittools'
  | 'pos'
  | 'xtools'
  | 'cybertools'
  | 'downloader';

interface GamingAppShellProps {
  activeModule: ActiveModuleKey;
  moduleCode: string;
  moduleTitle: string;
  children: React.ReactNode;
  hideFooter?: boolean;
}

/**
 * Clean minimal app wrapper for full-screen commerce & POS apps showing
 * ONLY the Back button and top-right Navigate drawer button.
 */
export function GamingAppShell({
  activeModule,
  moduleTitle,
  children,
  hideFooter = false,
}: GamingAppShellProps) {
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    notifyPageViewMounted();
  }, [activeModule, moduleTitle]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0F172A] text-slate-100">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md text-slate-900">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 active:scale-[0.98] whitespace-nowrap"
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

      <div className="flex-1 flex flex-col">{children}</div>

      {!hideFooter && (
        <footer className="border-t border-slate-200 bg-white px-4 py-4 text-slate-600">
          <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-center justify-between gap-2 text-xs">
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
        selectedCategory="apps"
      />
    </div>
  );
}
