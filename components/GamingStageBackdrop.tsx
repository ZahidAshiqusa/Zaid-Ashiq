'use client';

import React from 'react';
import Image from 'next/image';
import { ShieldCheck, Terminal, Wifi } from 'lucide-react';
import type { SectionId } from '@/lib/portfolioData';
import type { EnvProfileConfig } from '@/lib/envProfile';

interface GamingStageBackdropProps {
  activeSection: SectionId;
  transitionSequence: number;
  profile: EnvProfileConfig;
}

const SECTOR_THEMES: Record<
  SectionId,
  {
    badge: string;
    ringBorder: string;
    glowPrimary: string;
    glowSecondary: string;
    status: string;
  }
> = {
  home: {
    badge: 'LOBBY // COMMAND CORE',
    ringBorder: 'border-cyan-400/35',
    glowPrimary: 'bg-cyan-500/18',
    glowSecondary: 'bg-fuchsia-500/14',
    status: 'READY FOR DEPLOYMENT',
  },
  about: {
    badge: 'SECTOR 02 // PILOT DOSSIER',
    ringBorder: 'border-sky-400/40',
    glowPrimary: 'bg-sky-500/20',
    glowSecondary: 'bg-cyan-500/14',
    status: 'IDENTITY VERIFIED',
  },
  projects: {
    badge: 'SECTOR 03 // MISSION HUB',
    ringBorder: 'border-cyan-400/45',
    glowPrimary: 'bg-cyan-500/22',
    glowSecondary: 'bg-indigo-500/16',
    status: 'SYSTEM METRICS ACTIVE',
  },
  skills: {
    badge: 'SECTOR 04 // TECH LOADOUT',
    ringBorder: 'border-violet-400/45',
    glowPrimary: 'bg-violet-500/22',
    glowSecondary: 'bg-cyan-500/14',
    status: 'CAPABILITIES LOCKED',
  },
  contact: {
    badge: 'SECTOR 05 // DIRECT UPLINK',
    ringBorder: 'border-rose-400/45',
    glowPrimary: 'bg-rose-500/20',
    glowSecondary: 'bg-cyan-500/12',
    status: 'CHANNEL ENCRYPTED',
  },
};

export function GamingStageBackdrop({
  activeSection,
  transitionSequence,
  profile,
}: GamingStageBackdropProps) {
  const theme = SECTOR_THEMES[activeSection];

  return (
    <div
      data-testid="gaming-stage-backdrop"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#050811]"
    >
      {/* Signature Cyan-Left + Magenta-Right Ambient Neon Studio Lighting */}
      <div
        className={`absolute -left-28 top-1/4 h-[420px] w-[420px] rounded-full blur-[120px] transition-colors duration-500 ${theme.glowPrimary}`}
      />
      <div
        className={`absolute -right-24 bottom-1/4 h-[380px] w-[380px] rounded-full blur-[120px] transition-colors duration-500 ${theme.glowSecondary}`}
      />

      {/* Tactical Cyber Grid Surface */}
      <div className="gaming-cyber-grid absolute inset-0 opacity-65" />

      {/* Center Tactical Gaming HUD Stage (Zero 3D Objects) */}
      <div className="absolute inset-0 flex items-center justify-center md:pr-[240px]">
        <div className="relative flex flex-col items-center justify-center">
          {/* Expanding Shockwave Pulse Triggered on Button Clicks */}
          {transitionSequence > 0 && (
            <div
              key={`shockwave-${transitionSequence}`}
              className={`animate-sector-shockwave absolute h-72 w-72 rounded-full border-2 ${theme.ringBorder}`}
            />
          )}

          {/* Concentric Tactical Radar Calibration Rings */}
          <div
            className={`absolute h-[360px] w-[360px] sm:h-[440px] sm:w-[440px] rounded-full border border-dashed ${theme.ringBorder} opacity-45`}
          />
          <div className="absolute h-[265px] w-[265px] sm:h-[310px] sm:w-[310px] rounded-full border border-white/10" />

          {/* Clean Gaming Pilot Emblem Card (Using User's Real Studio Portrait) */}
          <div className="glass-panel clip-game-card relative flex flex-col items-center gap-3 px-7 py-6 text-center shadow-2xl">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
              <Terminal className="h-3.5 w-3.5" />
              <span>{theme.badge}</span>
            </div>

            <div className="relative h-28 w-28 sm:h-32 sm:w-32 overflow-hidden clip-game-btn border-2 border-cyan-400/55 bg-slate-900 shadow-lg shadow-cyan-950/50">
              <Image
                src={profile.portraitUrl}
                alt={profile.fullName}
                fill
                priority
                sizes="140px"
                referrerPolicy="no-referrer"
                className="object-cover object-top"
              />
            </div>

            <div className="space-y-1">
              <p className="font-gaming text-lg sm:text-xl font-bold uppercase tracking-wider text-white">
                {profile.fullName}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
                {profile.location}
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-white/10 pt-2.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
              <span className="flex items-center gap-1 text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{theme.status}</span>
              </span>
              <span className="flex items-center gap-1 text-cyan-300">
                <Wifi className="h-3.5 w-3.5" />
                <span>ONLINE</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Edge Vignette for Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050811] via-transparent to-[#050811]/65" />
    </div>
  );
}
