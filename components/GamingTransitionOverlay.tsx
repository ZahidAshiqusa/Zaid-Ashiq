'use client';

import React, { useEffect, useState } from 'react';
import type { SectionId } from '@/lib/portfolioData';

interface GamingTransitionOverlayProps {
  activeSection: SectionId;
  transitionSequence: number;
}

const SECTOR_TITLES: Record<
  SectionId,
  { code: string; headline: string; subline: string; accent: string }
> = {
  home: {
    code: 'SECTOR 01 // LOBBY',
    headline: 'COMMAND INTERFACE ONLINE',
    subline: 'SYSTEMS SYNCHRONIZED · INTERACTIVE DASHBOARDS',
    accent: 'text-cyan-300 border-cyan-400/55',
  },
  about: {
    code: 'SECTOR 02 // PROFILE',
    headline: 'PILOT DOSSIER UNLOCKED',
    subline: 'IDENTITY · ADDRESS · CV ARCHIVE · SOCIAL HANDLES',
    accent: 'text-sky-300 border-sky-400/55',
  },
  projects: {
    code: 'SECTOR 03 // MISSIONS',
    headline: 'DEPLOYING WORK DASHBOARD',
    subline: 'PRODUCTION BUILDS & METRICS ACTIVE',
    accent: 'text-cyan-300 border-cyan-400/55',
  },
  skills: {
    code: 'SECTOR 04 // LOADOUT',
    headline: 'TECH MATRIX & XP TREE',
    subline: 'FULL-STACK & GAMING UI CAPABILITIES LOADED',
    accent: 'text-violet-300 border-violet-400/55',
  },
  contact: {
    code: 'SECTOR 05 // COMMS',
    headline: 'OPENING DIRECT UPLINK',
    subline: 'SOCIAL CHANNELS & DISPATCH FORM READY',
    accent: 'text-rose-300 border-rose-400/55',
  },
};

const STAGE_TICKER_PHRASES = [
  'SYSTEM READY // PRESS [1-5] TO SWITCH SECTORS',
  'GAMING AUDIO ACTIVE // CLICK ANY HUD BUTTON',
  'TACTICAL DASHBOARDS // ANIMATED SECTOR HUD',
];

export function GamingTransitionOverlay({
  activeSection,
  transitionSequence,
}: GamingTransitionOverlayProps) {
  const [bannerVisible, setBannerVisible] = useState(false);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [tickerFadingOut, setTickerFadingOut] = useState(false);

  useEffect(() => {
    if (transitionSequence <= 0) return;

    const showTimer = window.setTimeout(() => setBannerVisible(true), 0);
    const hideTimer = window.setTimeout(() => setBannerVisible(false), 1180);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [transitionSequence]);

  useEffect(() => {
    let fadeTimer = 0;
    const cycle = window.setInterval(() => {
      setTickerFadingOut(true);
      fadeTimer = window.setTimeout(() => {
        setTickerIndex((prev) => (prev + 1) % STAGE_TICKER_PHRASES.length);
        setTickerFadingOut(false);
      }, 280);
    }, 4600);

    return () => {
      window.clearInterval(cycle);
      window.clearTimeout(fadeTimer);
    };
  }, []);

  const meta = SECTOR_TITLES[activeSection];
  const tickerPositionClass =
    activeSection === 'home'
      ? 'left-1/2 -translate-x-1/2'
      : 'left-[320px] lg:left-[344px]';

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-3 z-10 hidden md:block"
      >
        <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-cyan-400/35" />
        <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-cyan-400/35" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-cyan-400/35" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-cyan-400/35" />
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed top-5 z-20 hidden md:flex items-center gap-2.5 clip-game-btn border border-cyan-400/25 bg-[#070b17]/88 px-3.5 py-1.5 shadow-lg transition-all duration-300 ${tickerPositionClass}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
        <span
          key={tickerIndex}
          className={`font-mono text-[10px] uppercase tracking-widest text-slate-300 whitespace-nowrap ${
            tickerFadingOut ? 'animate-text-fade-out' : 'animate-text-fade-in'
          }`}
        >
          {STAGE_TICKER_PHRASES[tickerIndex]}
        </span>
      </div>

      {bannerVisible && (
        <div
          key={`sector-banner-${transitionSequence}`}
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-25 flex items-start justify-center pt-16 px-4 md:pr-[280px]"
        >
          <div
            className={`animate-hud-sector-banner clip-game-card glass-dock relative w-full max-w-sm overflow-hidden px-6 py-3.5 text-center ${meta.accent}`}
          >
            <div className="animate-hud-scan-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />

            <p className="animate-text-fade-in font-mono text-[10px] uppercase tracking-[0.22em] opacity-90">
              {meta.code}
            </p>
            <p className="animate-text-fade-in mt-1 font-gaming text-sm sm:text-base font-bold uppercase tracking-wider text-white">
              {meta.headline}
            </p>
            <p className="animate-text-fade-in mt-0.5 font-mono text-[10px] uppercase tracking-widest text-slate-400">
              {meta.subline}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
