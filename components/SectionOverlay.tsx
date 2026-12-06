'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  AtSign,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  GraduationCap,
  Home,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  UserCheck,
} from 'lucide-react';
import type {
  PortfolioProject,
  PortfolioStaticData,
  SectionId,
} from '@/lib/portfolioData';
import { buildSocialLinks, type EnvProfileConfig } from '@/lib/envProfile';
import {
  downloadZahidCvPdf,
  ZAHID_CV_FILENAME,
} from '@/lib/zahidCvPdfBase64';
import { validateContactForm } from '@/lib/contactValidation';
import { playGameSound } from '@/lib/gamingSound';
import { useIsMobile } from '@/hooks/use-mobile';

interface SectionOverlayProps {
  activeSection: SectionId;
  profile: EnvProfileConfig;
  content: PortfolioStaticData;
  onSelectSection: (section: SectionId) => void;
  onSelectProject: (project: PortfolioProject) => void;
  onNotify: (message: string, tone?: 'info' | 'success' | 'error') => void;
  mobileSheetExpanded: boolean;
  onToggleMobileSheet: () => void;
}

const PROJECT_CATEGORIES = [
  'All',
  'Full-Stack & Commerce',
  'POS & Operations',
  'Developer Utilities',
  'Gaming UI & Systems',
] as const;

const SKILL_CATEGORIES = [
  'All',
  'Frontend & Gaming UI',
  'Backend & Data',
  'Tools & Design',
] as const;

export function SectionOverlay({
  activeSection,
  profile,
  content,
  onSelectSection,
  onSelectProject,
  onNotify,
  mobileSheetExpanded,
  onToggleMobileSheet,
}: SectionOverlayProps) {
  const isMobile = useIsMobile();
  const [roleIndex, setRoleIndex] = useState(0);
  const [roleFadingOut, setRoleFadingOut] = useState(false);

  const [projectFilter, setProjectFilter] = useState<string>('All');
  const [skillsView, setSkillsView] = useState<'stack' | 'timeline'>('stack');
  const [skillCategory, setSkillCategory] =
    useState<(typeof SKILL_CATEGORIES)[number]>('All');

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

  const rolesCount = content.roles.length;

  useEffect(() => {
    if (rolesCount <= 1) return;
    let swapTimer = 0;
    const interval = window.setInterval(() => {
      setRoleFadingOut(true);
      swapTimer = window.setTimeout(() => {
        setRoleIndex((prev) => (prev + 1) % rolesCount);
        setRoleFadingOut(false);
      }, 260);
    }, 3800);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(swapTimer);
    };
  }, [rolesCount]);

  const socialLinks = buildSocialLinks(profile.socialUsernames);

  const projectCategories = [
    'All',
    ...Array.from(
      new Set([
        ...PROJECT_CATEGORIES.slice(1),
        ...content.projects.map((p) => p.category),
      ]),
    ).slice(0, 6),
  ];

  const filteredProjects =
    projectFilter === 'All'
      ? content.projects
      : content.projects.filter((p) => p.category === projectFilter);

  const filteredSkillGroups =
    skillCategory === 'All'
      ? content.skillsSection.skillGroups
      : content.skillsSection.skillGroups.filter(
          (g) => g.category === skillCategory,
        );

  const handleDownloadCv = () => {
    playGameSound('click');
    downloadZahidCvPdf();
    playGameSound('success');
    onNotify(`Downloading ${ZAHID_CV_FILENAME}`, 'success');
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
      playGameSound('error');
      setContactErrors(validation.errors as Record<string, string>);
      onNotify('Please fix the highlighted fields before sending.', 'error');
      return;
    }

    playGameSound('success');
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
    onNotify(`Message sent to ${profile.fullName}. Thank you for reaching out.`, 'success');
  };

  const sectionMeta: Record<
    SectionId,
    { label: string; subtitle: string; accent: string }
  > = {
    home: {
      label: 'Lobby',
      subtitle: 'Command Overview',
      accent: 'text-cyan-300',
    },
    about: {
      label: 'Profile',
      subtitle: 'Pilot Dossier',
      accent: 'text-sky-300',
    },
    projects: {
      label: 'Missions',
      subtitle: 'Work Dashboard',
      accent: 'text-cyan-300',
    },
    skills: {
      label: 'Loadout',
      subtitle: 'Capabilities & XP',
      accent: 'text-violet-300',
    },
    contact: {
      label: 'Uplink',
      subtitle: 'Direct Comms',
      accent: 'text-rose-300',
    },
  };

  const renderSectionBody = () => {
    if (activeSection === 'home') {
      const { about } = content;
      return (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <div className="h-6 overflow-hidden">
              <p
                key={roleIndex}
                className={`font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300 ${
                  roleFadingOut
                    ? 'animate-text-fade-out'
                    : 'animate-text-fade-in'
                }`}
              >
                {content.roles[roleIndex % content.roles.length]}
              </p>
            </div>
            <h1 className="animate-text-fade-in font-gaming text-xl sm:text-2xl font-bold uppercase tracking-wide text-white text-balance leading-snug">
              Interactive Gaming Portfolio
            </h1>
            <p className="animate-text-fade-in text-sm leading-relaxed text-slate-300">
              {profile.tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {about.stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`clip-game-btn border border-cyan-400/20 bg-white/[0.03] px-3 py-2.5 ${
                  idx === 2 ? 'col-span-2 flex items-center justify-between gap-2' : ''
                }`}
              >
                <p
                  className={`${
                    idx === 2
                      ? 'font-mono text-sm font-bold text-cyan-200 tracking-wide order-2'
                      : 'font-gaming text-sm sm:text-base font-bold text-white'
                  } tabular-nums whitespace-nowrap`}
                >
                  {stat.value}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectSection('projects')}
              className="game-btn-sheen clip-game-btn group flex items-center gap-2 bg-cyan-400 px-4 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 shadow-lg shadow-cyan-500/25 hover:bg-cyan-300 transition-colors whitespace-nowrap"
            >
              <span>Launch Missions</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('about')}
              className="game-btn-sheen clip-game-btn border border-white/20 bg-white/5 px-4 py-2.5 font-gaming text-xs font-semibold uppercase tracking-wider text-slate-200 hover:border-cyan-400/50 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
            >
              Pilot Dossier
            </button>
          </div>
        </div>
      );
    }

    if (activeSection === 'about') {
      const { about } = content;
      return (
        <div className="space-y-4">
          {/* Portrait + Identity Header */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden clip-game-btn border border-cyan-400/45 bg-slate-900 shadow-lg">
              <Image
                src={profile.portraitUrl}
                alt={`Portrait of ${profile.fullName}`}
                fill
                sizes="120px"
                referrerPolicy="no-referrer"
                className="object-cover object-top"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="animate-text-fade-in font-mono text-[11px] uppercase tracking-widest text-sky-300">
                Dossier // Sector 02
              </p>
              <h2 className="animate-text-fade-in font-gaming text-xl sm:text-2xl font-bold uppercase tracking-wide text-white">
                {profile.fullName}
              </h2>
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin
                  className="h-3.5 w-3.5 text-sky-400 shrink-0"
                  aria-hidden="true"
                />
                <span>{profile.location}</span>
              </p>
            </div>
          </div>

          {/* Env-Loaded Identity Card: Father Name, Address, CV Path */}
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="clip-game-btn border border-white/10 bg-white/[0.03] px-3 py-2.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <UserCheck className="h-3 w-3 text-sky-400" aria-hidden="true" />
                <span>Father Name</span>
              </p>
              <p className="mt-1 text-xs font-medium text-white truncate">
                {profile.fatherName}
              </p>
            </div>

            <div className="clip-game-btn border border-white/10 bg-white/[0.03] px-3 py-2.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <Home className="h-3 w-3 text-sky-400" aria-hidden="true" />
                <span>Address</span>
              </p>
              <p className="mt-1 text-xs font-medium text-white truncate">
                {profile.address}
              </p>
            </div>
          </div>

          <div className="animate-text-fade-in space-y-2.5 text-sm leading-relaxed text-slate-300">
            <p>{about.shortBio}</p>
            <p className="text-slate-400">{about.extendedBio}</p>
          </div>

          {/* Social Media Account Usernames */}
          <div className="space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Social Media Usernames
            </p>
            <div className="flex flex-wrap gap-1.5">
              {socialLinks.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playGameSound('click')}
                  className="clip-game-btn inline-flex items-center gap-1.5 border border-sky-400/25 bg-sky-500/10 px-2.5 py-1.5 font-mono text-[11px] text-sky-100 hover:border-cyan-400/55 hover:bg-cyan-500/20 transition-colors"
                >
                  <AtSign className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                  <span>
                    {social.platform}: {social.username}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {about.stats.map((stat) => (
              <div
                key={stat.label}
                className="clip-game-btn border border-white/10 bg-white/[0.03] p-2.5"
              >
                <p className="font-gaming text-base font-bold text-white tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={handleDownloadCv}
              className="game-btn-sheen clip-game-btn flex items-center gap-2 bg-sky-400 px-4 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-sky-300 transition-colors whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download CV</span>
            </button>
          </div>
        </div>
      );
    }

    if (activeSection === 'projects') {
      return (
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div className="animate-text-fade-in space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                Mission Hub // Sector 03
              </p>
              <h2 className="font-gaming text-xl sm:text-2xl font-bold uppercase tracking-wide text-white">
                Featured Builds & Metrics
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {filteredProjects.length}/{content.projects.length}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {content.projectKpis.map((kpi) => (
              <div
                key={kpi.label}
                className="clip-game-btn border border-cyan-400/20 bg-white/[0.03] px-3 py-2.5"
              >
                <p className="font-gaming text-sm font-bold text-cyan-300 tabular-nums">
                  {kpi.value}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-200">
                  {kpi.label}
                </p>
              </div>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-1.5"
          >
            {projectCategories.map((category) => {
              const active = projectFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playGameSound('click');
                    setProjectFilter(category);
                  }}
                  className={`clip-game-btn border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap ${
                    active
                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200 hover:border-cyan-400/30'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {filteredProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  playGameSound('modalOpen');
                  onSelectProject(project);
                }}
                className="game-btn-sheen clip-game-btn group w-full border border-white/12 bg-white/[0.03] p-4 text-left transition-all hover:border-cyan-400/60 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-gaming text-sm sm:text-base font-bold uppercase tracking-wide text-white group-hover:text-cyan-200 transition-colors truncate">
                        {project.name}
                      </h3>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-300"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      {project.category} · {project.year} · {project.status}
                    </p>
                  </div>

                  <div className="clip-game-btn shrink-0 border border-cyan-400/30 bg-cyan-500/12 px-2.5 py-1.5 text-right">
                    <p className="font-gaming text-xs font-bold text-cyan-200 tabular-nums">
                      {project.kpiValue}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-wider text-slate-300">
                      {project.kpiLabel}
                    </p>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {project.summary}
                </p>

                <p className="mt-2.5 font-mono text-[11px] text-slate-400">
                  {project.techStack.join(' · ')}
                </p>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (activeSection === 'skills') {
      const { skillsSection } = content;
      return (
        <div className="space-y-4">
          <div className="animate-text-fade-in space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-widest text-violet-300">
              Loadout // Sector 04
            </p>
            <h2 className="font-gaming text-xl sm:text-2xl font-bold uppercase tracking-wide text-white">
              Tech Matrix & Progression
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Skills Dashboard View"
            className="grid grid-cols-2 gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={skillsView === 'stack'}
              onClick={() => {
                playGameSound('click');
                setSkillsView('stack');
              }}
              className={`clip-game-btn border px-3 py-2 font-gaming text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                skillsView === 'stack'
                  ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                  : 'border-white/10 bg-slate-950/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              Tech Loadout
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={skillsView === 'timeline'}
              onClick={() => {
                playGameSound('click');
                setSkillsView('timeline');
              }}
              className={`clip-game-btn border px-3 py-2 font-gaming text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                skillsView === 'timeline'
                  ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                  : 'border-white/10 bg-slate-950/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              XP Progression
            </button>
          </div>

          {skillsView === 'stack' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {SKILL_CATEGORIES.map((category) => {
                  const active = skillCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        playGameSound('click');
                        setSkillCategory(category);
                      }}
                      className={`clip-game-btn border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap ${
                        active
                          ? 'border-violet-400/55 bg-violet-500/20 text-violet-100'
                          : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {filteredSkillGroups.map((group) => (
                  <div
                    key={group.category}
                    className="clip-game-btn border border-white/10 bg-white/[0.03] p-4 space-y-3"
                  >
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
                      {group.category}
                    </p>
                    <div className="space-y-2.5">
                      {group.skills.map((skill) => (
                        <div key={skill.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-100">
                              {skill.name}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                              {skill.experience} · LVL {skill.level}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden bg-slate-800/90">
                            <div
                              className="h-full bg-gradient-to-r from-violet-400 via-cyan-400 to-sky-400 transition-all duration-500"
                              style={{ width: `${skill.level}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3">
                {skillsSection.timeline.map((entry) => (
                  <div
                    key={`${entry.period}-${entry.role}`}
                    className="clip-game-btn border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-violet-300">
                          {entry.period}
                        </p>
                        <h3 className="mt-0.5 font-gaming text-sm font-bold uppercase tracking-wide text-white">
                          {entry.role}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {entry.organization}
                        </p>
                      </div>
                      {entry.type === 'education' ? (
                        <GraduationCap
                          className="h-4 w-4 text-violet-400 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Briefcase
                          className="h-4 w-4 text-violet-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {entry.summary}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {skillsSection.values.map((val) => (
                  <div
                    key={val.title}
                    className="clip-game-btn border border-violet-400/20 bg-violet-500/[0.06] p-3.5"
                  >
                    <p className="font-gaming text-xs font-bold uppercase tracking-wider text-violet-200">
                      {val.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Contact Uplink Dashboard
    return (
      <div className="space-y-4">
        <div className="animate-text-fade-in space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-widest text-rose-300">
            Comms Uplink // Sector 05
          </p>
          <h2 className="font-gaming text-xl sm:text-2xl font-bold uppercase tracking-wide text-white">
            Start a Mission Together
          </h2>
          <p className="text-xs leading-relaxed text-slate-400">
            {profile.availability} · {profile.address}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={`mailto:${profile.email}`}
            onClick={() => playGameSound('click')}
            className="clip-game-btn flex items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-rose-400/45 hover:bg-white/[0.07] transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-rose-400 shrink-0" aria-hidden="true" />
            <span className="truncate">{profile.email}</span>
          </a>

          <a
            href={`https://wa.me/${profile.whatsappNormalized}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playGameSound('click')}
            className="clip-game-btn flex items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-emerald-400/45 hover:bg-white/[0.07] transition-colors"
          >
            <MessageSquare
              className="h-3.5 w-3.5 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">+{profile.whatsappNormalized}</span>
          </a>

          {socialLinks.slice(0, 4).map((social) => (
            <a
              key={social.platform}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playGameSound('click')}
              className="clip-game-btn flex items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400/45 hover:bg-white/[0.07] transition-colors"
            >
              <AtSign
                className="h-3.5 w-3.5 text-cyan-400 shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">
                {social.platform} · {social.username}
              </span>
            </a>
          ))}
        </div>

        {submittedRecord ? (
          <div className="clip-game-btn border border-emerald-400/35 bg-emerald-500/10 p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="font-gaming text-sm font-bold uppercase tracking-wider">
                Transmission Dispatched
              </p>
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              Thank you, <span className="font-semibold">{submittedRecord.name}</span>. Your message has been queued for{' '}
              <span className="font-mono text-emerald-200">
                {submittedRecord.email}
              </span>
              {submittedRecord.normalizedPhone
                ? ` (WhatsApp: +${submittedRecord.normalizedPhone})`
                : ''}
              .
            </p>
            <button
              type="button"
              onClick={() => {
                playGameSound('click');
                setSubmittedRecord(null);
              }}
              className="clip-game-btn border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-xs uppercase text-slate-200 hover:bg-white/10 transition-colors"
            >
              Send Another
            </button>
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} noValidate className="space-y-3">
            <div className="space-y-1">
              <label
                htmlFor="contact-name"
                className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
              >
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={contactName}
                onChange={(e) => {
                  setContactName(e.target.value);
                  if (contactErrors.name) {
                    setContactErrors((prev) => ({ ...prev, name: '' }));
                  }
                }}
                placeholder="Ayesha Khan"
                className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-rose-400/65 focus:outline-none focus:ring-2 focus:ring-rose-400/25"
              />
              {contactErrors.name && (
                <p role="alert" className="text-xs text-rose-300">
                  {contactErrors.name}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    if (contactErrors.email) {
                      setContactErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  placeholder="you@company.com"
                  className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-rose-400/65 focus:outline-none focus:ring-2 focus:ring-rose-400/25"
                />
                {contactErrors.email && (
                  <p role="alert" className="text-xs text-rose-300">
                    {contactErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="contact-phone"
                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                >
                  WhatsApp (Optional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => {
                    setContactPhone(e.target.value);
                    if (contactErrors.phone) {
                      setContactErrors((prev) => ({ ...prev, phone: '' }));
                    }
                  }}
                  placeholder="0300 1234567"
                  className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-rose-400/65 focus:outline-none focus:ring-2 focus:ring-rose-400/25"
                />
                {contactErrors.phone && (
                  <p role="alert" className="text-xs text-rose-300">
                    {contactErrors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="contact-message"
                className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
              >
                Mission Brief
              </label>
              <textarea
                id="contact-message"
                rows={3}
                value={contactMessage}
                onChange={(e) => {
                  setContactMessage(e.target.value);
                  if (contactErrors.message) {
                    setContactErrors((prev) => ({ ...prev, message: '' }));
                  }
                }}
                placeholder="Tell me about what you are building, timeline, and goals..."
                className="w-full resize-none clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-rose-400/65 focus:outline-none focus:ring-2 focus:ring-rose-400/25"
              />
              {contactErrors.message && (
                <p role="alert" className="text-xs text-rose-300">
                  {contactErrors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="game-btn-sheen clip-game-btn flex w-full items-center justify-center gap-2 bg-rose-500 px-4 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-white hover:bg-rose-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Transmit Message</span>
            </button>
          </form>
        )}
      </div>
    );
  };

  const activeMeta = sectionMeta[activeSection];

  if (isMobile) {
    return (
      <section
        aria-label={`${activeMeta.label} Mobile Gaming Dashboard`}
        className="pointer-events-none fixed inset-x-3 bottom-[76px] z-20"
      >
        <div className="pointer-events-auto glass-panel clip-game-card overflow-hidden">
          <button
            type="button"
            onClick={() => {
              playGameSound('click');
              onToggleMobileSheet();
            }}
            aria-expanded={mobileSheetExpanded}
            className="flex w-full items-center justify-between px-4 py-3 text-left"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`font-gaming text-xs font-bold uppercase tracking-wider ${activeMeta.accent}`}
              >
                {activeMeta.label}
              </span>
              <span className="font-mono text-[11px] text-slate-400 truncate">
                {'// '}
                {activeMeta.subtitle}
              </span>
            </div>
            <span className="flex items-center gap-1 font-mono text-[11px] uppercase text-slate-400 shrink-0">
              <span>{mobileSheetExpanded ? 'Collapse' : 'Expand'}</span>
              {mobileSheetExpanded ? (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
          </button>

          {mobileSheetExpanded && (
            <div
              key={activeSection}
              className="animate-game-dashboard max-h-[46vh] overflow-y-auto studio-scroll border-t border-cyan-400/20 px-4 py-4"
            >
              {renderSectionBody()}
            </div>
          )}
        </div>
      </section>
    );
  }

  const desktopWidthClass =
    activeSection === 'home'
      ? 'w-[375px] lg:w-[404px] items-end pb-8'
      : activeSection === 'projects'
        ? 'w-[500px] lg:w-[560px] items-center'
        : 'w-[450px] lg:w-[500px] items-center';

  return (
    <aside
      aria-label={`${activeMeta.label} Gaming Dashboard`}
      className={`pointer-events-none fixed right-6 lg:right-10 top-6 bottom-6 z-20 flex justify-end ${desktopWidthClass}`}
    >
      <section
        key={activeSection}
        className="pointer-events-auto animate-game-dashboard glass-panel clip-game-card w-full max-h-full overflow-y-auto studio-scroll p-6"
      >
        {renderSectionBody()}
      </section>
    </aside>
  );
}
