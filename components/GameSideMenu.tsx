'use client';

import React from 'react';
import {
  ChevronRight,
  Compass,
  Cpu,
  FolderKanban,
  Mail,
  User,
} from 'lucide-react';
import type { SectionId } from '@/lib/portfolioData';
import type { EnvProfileConfig } from '@/lib/envProfile';
import { useIsMobile } from '@/hooks/use-mobile';

interface GameSideMenuProps {
  activeSection: SectionId;
  profile: EnvProfileConfig;
  onSelectSection: (section: SectionId) => void;
}

const MENU_ITEMS: {
  id: SectionId;
  keybind: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  railColor: string;
}[] = [
  {
    id: 'home',
    keybind: '1',
    label: 'Home',
    subtitle: 'Command Lobby',
    icon: Compass,
    accentBg: 'bg-cyan-500/20',
    accentBorder: 'border-cyan-400/65',
    accentText: 'text-cyan-300',
    railColor: 'bg-cyan-400',
  },
  {
    id: 'about',
    keybind: '2',
    label: 'About',
    subtitle: 'Pilot Dossier',
    icon: User,
    accentBg: 'bg-sky-500/20',
    accentBorder: 'border-sky-400/65',
    accentText: 'text-sky-300',
    railColor: 'bg-sky-400',
  },
  {
    id: 'projects',
    keybind: '3',
    label: 'Projects',
    subtitle: 'Mission Hub',
    icon: FolderKanban,
    accentBg: 'bg-cyan-500/20',
    accentBorder: 'border-cyan-400/65',
    accentText: 'text-cyan-300',
    railColor: 'bg-cyan-400',
  },
  {
    id: 'skills',
    keybind: '4',
    label: 'Skills',
    subtitle: 'Tech Loadout',
    icon: Cpu,
    accentBg: 'bg-violet-500/20',
    accentBorder: 'border-violet-400/65',
    accentText: 'text-violet-300',
    railColor: 'bg-violet-400',
  },
  {
    id: 'contact',
    keybind: '5',
    label: 'Contact',
    subtitle: 'Direct Uplink',
    icon: Mail,
    accentBg: 'bg-rose-500/20',
    accentBorder: 'border-rose-400/65',
    accentText: 'text-rose-300',
    railColor: 'bg-rose-400',
  },
];

export function GameSideMenu({
  activeSection,
  profile,
  onSelectSection,
}: GameSideMenuProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <>
        <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-3.5 py-3">
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="pointer-events-auto font-gaming text-base font-bold uppercase tracking-wider text-white whitespace-nowrap"
          >
            {profile.fullName}
          </button>

          <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-emerald-300">
            <span
              className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span>Online</span>
          </div>
        </header>

        <nav
          aria-label="Mobile Gaming Menu"
          className="pointer-events-auto fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-1 clip-game-btn glass-dock p-1.5"
        >
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`clip-game-btn flex flex-1 flex-col items-center justify-center gap-1 border py-2 text-[10px] font-gaming uppercase tracking-wider transition-colors whitespace-nowrap ${
                  isActive
                    ? `${item.accentBg} ${item.accentBorder} text-white`
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </>
    );
  }

  return (
    <aside
      aria-label="Portfolio Gaming Command Menu"
      className="pointer-events-none fixed left-6 lg:left-10 top-0 bottom-0 z-30 flex w-[278px] flex-col justify-between py-7"
    >
      <div className="pointer-events-auto space-y-2">
        <div className="inline-flex items-center gap-2 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-emerald-300">
          <span
            className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span>Online // Available</span>
        </div>
        <button
          type="button"
          onClick={() => onSelectSection('home')}
          className="block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
        >
          <span className="block font-gaming text-2xl lg:text-3xl font-extrabold uppercase tracking-wider text-white hover:text-cyan-300 transition-colors">
            {profile.fullName}
          </span>
          <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-widest text-slate-400">
            {profile.title}
          </span>
        </button>
      </div>

      <nav
        aria-label="Primary Gaming Menu"
        className="pointer-events-auto space-y-2.5"
      >
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`game-btn-sheen clip-game-btn group relative flex w-full items-center justify-between gap-3 border px-4 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isActive
                  ? `${item.accentBg} ${item.accentBorder} translate-x-2.5 text-white shadow-lg shadow-cyan-950/50`
                  : 'border-white/12 bg-[#080d1c]/88 text-slate-300 hover:translate-x-1.5 hover:border-cyan-400/40 hover:bg-[#0d152d]/95 hover:text-white'
              }`}
            >
              {isActive && (
                <span
                  className={`absolute left-0 top-2 bottom-2 w-1 ${item.railColor}`}
                  aria-hidden="true"
                />
              )}

              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                    isActive
                      ? item.accentText
                      : 'text-slate-500 group-hover:text-cyan-300'
                  }`}
                >
                  [{item.keybind}]
                </span>
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? item.accentText
                      : 'text-slate-400 group-hover:text-white'
                  }`}
                  aria-hidden={true}
                />
                <div className="min-w-0">
                  <span className="block font-gaming text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                    {item.label}
                  </span>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 truncate">
                    {item.subtitle}
                  </span>
                </div>
              </div>

              <ChevronRight
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  isActive
                    ? `${item.accentText} translate-x-0.5`
                    : 'text-slate-600 group-hover:translate-x-0.5 group-hover:text-cyan-300'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </nav>

      {/* Bottom Command HUD Footer */}
      <div className="pointer-events-auto pb-4">
        <div className="glass-dock clip-game-btn flex items-center justify-between px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-slate-400">
          <span>Command HUD</span>
          <span className="text-cyan-300">Keys [1-5]</span>
        </div>
      </div>
    </aside>
  );
}
