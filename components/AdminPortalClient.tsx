'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  AtSign,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
} from 'lucide-react';
import type { AdminAuthStatus } from '@/lib/adminAuth';
import type { EnvProfileConfig } from '@/lib/envProfile';
import type { PortfolioBundle } from '@/lib/portfolioStore';
import type { PortfolioProject, PortfolioStaticData } from '@/lib/portfolioData';
import { playGameSound } from '@/lib/gamingSound';
import { notifyPageViewMounted } from '@/components/SitePreloader';

interface AdminPortalClientProps {
  initialAuthStatus: AdminAuthStatus;
}

type AdminTab = 'identity' | 'socials' | 'about' | 'projects';

const CATEGORY_OPTIONS: PortfolioProject['category'][] = [
  'Full-Stack & Commerce',
  'POS & Operations',
  'Developer Utilities',
  'Cybersecurity & Crypto',
  'Media & Downloads',
  'Web Application',
  'Automation & Systems',
];

export function AdminPortalClient({ initialAuthStatus }: AdminPortalClientProps) {
  useEffect(() => {
    notifyPageViewMounted();
  }, []);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus>(initialAuthStatus);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<string>('');

  // Auth form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Editor state
  const [bundleLoading, setBundleLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('identity');
  const [profile, setProfile] = useState<EnvProfileConfig | null>(null);
  const [content, setContent] = useState<PortfolioStaticData | null>(null);
  const [rolesText, setRolesText] = useState('');
  const [hasOverrides, setHasOverrides] = useState(false);
  const [banner, setBanner] = useState<{
    message: string;
    tone: 'success' | 'error';
  } | null>(null);

  const hydrateBundle = useCallback((bundle: PortfolioBundle) => {
    setProfile(bundle.profile);
    setContent(bundle.content);
    setRolesText(bundle.content.roles.join('\n'));
    setHasOverrides(bundle.hasOverrides);
  }, []);

  const loadProtectedBundle = useCallback(
    async (token: string) => {
      setBundleLoading(true);
      try {
        const res = await fetch('/api/admin/profile', {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        if (res.status === 401) {
          setAuthToken(null);
          setAuthError('Session expired. Please sign in again.');
          return;
        }
        const data = (await res.json()) as PortfolioBundle & { error?: string };
        if (!res.ok) {
          setBanner({
            message: data.error || 'Could not load portfolio details.',
            tone: 'error',
          });
          return;
        }
        hydrateBundle(data);
      } catch {
        setBanner({
          message: 'Network error loading admin data.',
          tone: 'error',
        });
      } finally {
        setBundleLoading(false);
      }
    },
    [hydrateBundle],
  );

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (password !== confirmPassword) {
      playGameSound('error');
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        playGameSound('error');
        setAuthError(data.error || 'Unable to claim admin access.');
        return;
      }
      playGameSound('success');
      setAdminUser(data.username || username);
      setAuthStatus({ mode: 'login', source: 'claimed' });
      setPassword('');
      setConfirmPassword('');
      setAuthToken(data.token);
      await loadProtectedBundle(data.token);
    } catch {
      playGameSound('error');
      setAuthError('Network error while initializing admin access.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        playGameSound('error');
        setAuthError(data.error || 'Invalid credentials.');
        return;
      }
      playGameSound('success');
      setAdminUser(data.username || username);
      setPassword('');
      setAuthToken(data.token);
      await loadProtectedBundle(data.token);
    } catch {
      playGameSound('error');
      setAuthError('Network error signing in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !profile || !content) return;

    setSaving(true);
    setBanner(null);

    const parsedRoles = rolesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          profile,
          content: {
            roles: parsedRoles.length > 0 ? parsedRoles : content.roles,
            about: content.about,
            projects: content.projects,
          },
        }),
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as PortfolioBundle & { error?: string };
      if (!res.ok) {
        playGameSound('error');
        setBanner({
          message: data.error || 'Failed to save changes.',
          tone: 'error',
        });
        return;
      }
      playGameSound('success');
      hydrateBundle(data);
      setBanner({
        message: 'Portfolio changes saved and live on the storefront.',
        tone: 'success',
      });
    } catch {
      playGameSound('error');
      setBanner({
        message: 'Network error saving portfolio changes.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!authToken) return;
    setResetting(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = (await res.json()) as PortfolioBundle & { error?: string };
      if (!res.ok) {
        playGameSound('error');
        setBanner({
          message: data.error || 'Failed to restore defaults.',
          tone: 'error',
        });
        return;
      }
      playGameSound('success');
      hydrateBundle(data);
      setBanner({
        message: 'Restored default portfolio data.',
        tone: 'success',
      });
    } catch {
      playGameSound('error');
      setBanner({
        message: 'Network error restoring defaults.',
        tone: 'error',
      });
    } finally {
      setResetting(false);
    }
  };

  const handleSignOut = () => {
    playGameSound('click');
    setAuthToken(null);
    setProfile(null);
    setContent(null);
    setBanner(null);
  };

  const handleAddProject = () => {
    if (!content) return;
    playGameSound('click');
    const newProject: PortfolioProject = {
      id: `mission-${Date.now()}`,
      name: 'New Mission Build',
      category: 'Web Application',
      summary: 'Concise summary of the system architecture and user goal.',
      problemSolved: 'Core operational bottleneck solved by this product.',
      impact: 'Measurable result delivered for users and stakeholders.',
      techStack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
      metrics: 'Production deployment ready',
      kpiValue: '100%',
      kpiLabel: 'Reliability',
      status: 'Production',
      year: String(new Date().getFullYear()),
      liveUrl: 'https://example.com',
      githubUrl: 'https://github.com',
      accent: 'cyan',
    };
    setContent({
      ...content,
      projects: [...content.projects, newProject],
    });
  };

  // Unauthenticated gate (Setup or Login)
  if (!authToken) {
    const isSetup = authStatus.mode === 'setup';
    return (
      <div className="relative h-screen w-screen overflow-y-auto studio-scroll bg-[#050811] text-slate-100">
        <div className="gaming-cyber-grid pointer-events-none fixed inset-0 opacity-55" />
        <div className="relative mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-4 py-10">
          <div className="glass-panel clip-game-card w-full p-6 sm:p-8 space-y-6">
            <div className="space-y-2 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center clip-game-btn border border-cyan-400/45 bg-cyan-500/15 text-cyan-300">
                {isSetup ? (
                  <KeyRound className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Lock className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
                {isSetup ? 'Initial Admin Setup' : 'Restricted Command Access'}
              </p>
              <h1 className="font-gaming text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                {isSetup ? 'Claim Admin Access' : 'Admin Portal Sign In'}
              </h1>
              <p className="text-xs leading-relaxed text-slate-400">
                {isSetup
                  ? 'Set up an admin username and password for this preview, or configure ADMIN_USERNAME and ADMIN_PASSWORD in your environment secrets.'
                  : 'Enter your server-configured admin username and password to manage portfolio details.'}
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="clip-game-btn flex items-center gap-2 border border-rose-400/45 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <form
              onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-username"
                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                >
                  Admin Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/65 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                >
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={isSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isSetup ? 'At least 8 characters' : 'Enter admin password'
                    }
                    className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/65 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {isSetup && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-confirm-password"
                    className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/65 focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="game-btn-sheen clip-game-btn flex w-full items-center justify-center gap-2 bg-cyan-400 px-4 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300 disabled:opacity-60 transition-colors"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {authLoading
                    ? 'Verifying...'
                    : isSetup
                      ? 'Initialize & Sign In'
                      : 'Unlock Admin Panel'}
                </span>
              </button>
            </form>

            <div className="border-t border-white/10 pt-4 text-center">
              <Link
                href="/"
                className="font-mono text-[11px] uppercase tracking-wider text-slate-400 hover:text-cyan-300 transition-colors"
              >
                Return to Portfolio
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-y-auto studio-scroll bg-[#050811] text-slate-100">
      <div className="gaming-cyber-grid pointer-events-none fixed inset-0 opacity-45" />

      <div className="relative mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        {/* Admin Header Bar */}
        <header className="glass-panel clip-game-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Authenticated // {adminUser}</span>
              {hasOverrides && (
                <span className="rounded border border-emerald-400/35 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                  Custom Active
                </span>
              )}
            </div>
            <h1 className="font-gaming text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
              Portfolio Command Admin
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="clip-game-btn border border-white/15 bg-white/5 px-3 py-2 font-mono text-xs uppercase tracking-wider text-slate-200 hover:border-cyan-400/45 hover:text-white transition-colors"
            >
              View Live Site
            </Link>

            <button
              type="button"
              onClick={handleResetDefaults}
              disabled={resetting}
              className="clip-game-btn flex items-center gap-1.5 border border-white/15 bg-white/5 px-3 py-2 font-mono text-xs uppercase tracking-wider text-slate-200 hover:border-amber-400/45 hover:text-amber-200 disabled:opacity-50 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{resetting ? 'Resetting...' : 'Reset Defaults'}</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="clip-game-btn flex items-center gap-1.5 border border-rose-400/35 bg-rose-500/12 px-3 py-2 font-mono text-xs uppercase tracking-wider text-rose-200 hover:bg-rose-500/25 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {banner && (
          <div
            role="status"
            className={`clip-game-btn flex items-center justify-between gap-3 border px-4 py-3 text-xs font-mono uppercase tracking-wider ${
              banner.tone === 'success'
                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                : 'border-rose-400/45 bg-rose-500/15 text-rose-100'
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.tone === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              )}
              <span>{banner.message}</span>
            </div>
          </div>
        )}

        {bundleLoading || !profile || !content ? (
          <div className="glass-panel clip-game-card p-10 text-center font-mono text-xs uppercase tracking-widest text-slate-400">
            Loading portfolio details...
          </div>
        ) : (
          <form onSubmit={handleSaveChanges} className="space-y-6">
            {/* Section Tabs */}
            <nav
              aria-label="Admin Editor Sections"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {(
                [
                  { id: 'identity', label: 'Identity & Address', icon: UserCog },
                  { id: 'socials', label: 'Social Handles', icon: AtSign },
                  { id: 'about', label: 'Bio & Roles', icon: UserCheck },
                  { id: 'projects', label: 'Projects', icon: FolderKanban },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playGameSound('click');
                      setActiveTab(tab.id);
                    }}
                    className={`clip-game-btn flex items-center justify-center gap-2 border px-3 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider transition-colors ${
                      active
                        ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100'
                        : 'border-white/12 bg-white/[0.03] text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="glass-panel clip-game-card p-5 sm:p-6 space-y-5">
              {activeTab === 'identity' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-fullname"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Full Name
                    </label>
                    <input
                      id="adm-fullname"
                      type="text"
                      value={profile.fullName}
                      onChange={(e) =>
                        setProfile({ ...profile, fullName: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-fathername"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Father Name
                    </label>
                    <input
                      id="adm-fathername"
                      type="text"
                      value={profile.fatherName}
                      onChange={(e) =>
                        setProfile({ ...profile, fatherName: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-title"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Role Title
                    </label>
                    <input
                      id="adm-title"
                      type="text"
                      value={profile.title}
                      onChange={(e) =>
                        setProfile({ ...profile, title: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-availability"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Availability Status
                    </label>
                    <input
                      id="adm-availability"
                      type="text"
                      value={profile.availability}
                      onChange={(e) =>
                        setProfile({ ...profile, availability: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="adm-tagline"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Hero Tagline
                    </label>
                    <input
                      id="adm-tagline"
                      type="text"
                      value={profile.tagline}
                      onChange={(e) =>
                        setProfile({ ...profile, tagline: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="adm-address"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Full Address
                    </label>
                    <input
                      id="adm-address"
                      type="text"
                      value={profile.address}
                      onChange={(e) =>
                        setProfile({ ...profile, address: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-location"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      City / Location
                    </label>
                    <input
                      id="adm-location"
                      type="text"
                      value={profile.location}
                      onChange={(e) =>
                        setProfile({ ...profile, location: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-email"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="adm-email"
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-phone"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Phone / WhatsApp (03XX auto-normalizes)
                    </label>
                    <input
                      id="adm-phone"
                      type="text"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile({ ...profile, phone: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-cv"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      CV File Path / URL
                    </label>
                    <input
                      id="adm-cv"
                      type="text"
                      value={profile.cvPath}
                      onChange={(e) =>
                        setProfile({ ...profile, cvPath: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="adm-portrait"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Portrait Image Path / URL
                    </label>
                    <input
                      id="adm-portrait"
                      type="text"
                      value={profile.portraitUrl}
                      onChange={(e) =>
                        setProfile({ ...profile, portraitUrl: e.target.value })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'socials' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {(
                    [
                      ['github', 'GitHub Username'],
                      ['linkedin', 'LinkedIn Username'],
                      ['instagram', 'Instagram Username'],
                      ['x', 'X (Twitter) Username'],
                      ['youtube', 'YouTube Handle'],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key} className="space-y-1.5">
                      <label
                        htmlFor={`adm-social-${key}`}
                        className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                      >
                        {label}
                      </label>
                      <input
                        id={`adm-social-${key}`}
                        type="text"
                        value={profile.socialUsernames[key]}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            socialUsernames: {
                              ...profile.socialUsernames,
                              [key]: e.target.value,
                            },
                          })
                        }
                        className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 font-mono text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'about' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-roles"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Rotating Role Headlines (one per line)
                    </label>
                    <textarea
                      id="adm-roles"
                      rows={3}
                      value={rolesText}
                      onChange={(e) => setRolesText(e.target.value)}
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-shortbio"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Short Bio
                    </label>
                    <textarea
                      id="adm-shortbio"
                      rows={3}
                      value={content.about.shortBio}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: { ...content.about, shortBio: e.target.value },
                        })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-extbio"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Extended Bio
                    </label>
                    <textarea
                      id="adm-extbio"
                      rows={3}
                      value={content.about.extendedBio}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: {
                            ...content.about,
                            extendedBio: e.target.value,
                          },
                        })
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {content.about.stats.map((stat, idx) => (
                      <div
                        key={idx}
                        className="clip-game-btn border border-white/10 bg-white/[0.03] p-3 space-y-2"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                          Stat #{idx + 1}
                        </p>
                        <input
                          type="text"
                          aria-label={`Stat ${idx + 1} Value`}
                          value={stat.value}
                          onChange={(e) => {
                            const nextStats = [...content.about.stats];
                            nextStats[idx] = { ...stat, value: e.target.value };
                            setContent({
                              ...content,
                              about: { ...content.about, stats: nextStats },
                            });
                          }}
                          className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-2.5 py-1.5 font-gaming text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                        />
                        <input
                          type="text"
                          aria-label={`Stat ${idx + 1} Label`}
                          value={stat.label}
                          onChange={(e) => {
                            const nextStats = [...content.about.stats];
                            nextStats[idx] = { ...stat, label: e.target.value };
                            setContent({
                              ...content,
                              about: { ...content.about, stats: nextStats },
                            });
                          }}
                          className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400/65 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-xs uppercase tracking-wider text-slate-300">
                      Projects ({content.projects.length})
                    </p>
                    <button
                      type="button"
                      onClick={handleAddProject}
                      className="clip-game-btn flex items-center gap-1.5 border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs uppercase text-cyan-200 hover:bg-cyan-500/25 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {content.projects.map((proj, idx) => (
                      <div
                        key={proj.id}
                        className="clip-game-btn border border-white/12 bg-white/[0.02] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                            Mission #{idx + 1}
                          </span>
                          {content.projects.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                playGameSound('click');
                                setContent({
                                  ...content,
                                  projects: content.projects.filter(
                                    (_, i) => i !== idx,
                                  ),
                                });
                              }}
                              aria-label={`Remove ${proj.name}`}
                              className="clip-game-btn flex items-center gap-1 border border-rose-400/35 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] uppercase text-rose-200 hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <input
                            type="text"
                            aria-label={`Project ${idx + 1} Name`}
                            value={proj.name}
                            onChange={(e) => {
                              const next = [...content.projects];
                              next[idx] = { ...proj, name: e.target.value };
                              setContent({ ...content, projects: next });
                            }}
                            placeholder="Project Name"
                            className="sm:col-span-2 w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 text-sm text-white focus:border-cyan-400/65 focus:outline-none"
                          />

                          <select
                            aria-label={`Project ${idx + 1} Category`}
                            value={proj.category}
                            onChange={(e) => {
                              const next = [...content.projects];
                              next[idx] = {
                                ...proj,
                                category: e.target
                                  .value as PortfolioProject['category'],
                              };
                              setContent({ ...content, projects: next });
                            }}
                            className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-cyan-400/65 focus:outline-none"
                          >
                            {CATEGORY_OPTIONS.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <textarea
                          rows={2}
                          aria-label={`Project ${idx + 1} Summary`}
                          value={proj.summary}
                          onChange={(e) => {
                            const next = [...content.projects];
                            next[idx] = { ...proj, summary: e.target.value };
                            setContent({ ...content, projects: next });
                          }}
                          placeholder="Summary"
                          className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-cyan-400/65 focus:outline-none"
                        />

                        <div className="grid gap-3 sm:grid-cols-4">
                          <input
                            type="text"
                            aria-label={`Project ${idx + 1} KPI Value`}
                            value={proj.kpiValue}
                            onChange={(e) => {
                              const next = [...content.projects];
                              next[idx] = { ...proj, kpiValue: e.target.value };
                              setContent({ ...content, projects: next });
                            }}
                            placeholder="KPI Value"
                            className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400/65 focus:outline-none"
                          />
                          <input
                            type="text"
                            aria-label={`Project ${idx + 1} KPI Label`}
                            value={proj.kpiLabel}
                            onChange={(e) => {
                              const next = [...content.projects];
                              next[idx] = { ...proj, kpiLabel: e.target.value };
                              setContent({ ...content, projects: next });
                            }}
                            placeholder="KPI Label"
                            className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-cyan-400/65 focus:outline-none"
                          />
                          <input
                            type="text"
                            aria-label={`Project ${idx + 1} Status`}
                            value={proj.status}
                            onChange={(e) => {
                              const next = [...content.projects];
                              next[idx] = { ...proj, status: e.target.value };
                              setContent({ ...content, projects: next });
                            }}
                            placeholder="Status"
                            className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-cyan-400/65 focus:outline-none"
                          />
                          <input
                            type="text"
                            aria-label={`Project ${idx + 1} Year`}
                            value={proj.year}
                            onChange={(e) => {
                              const next = [...content.projects];
                              next[idx] = { ...proj, year: e.target.value };
                              setContent({ ...content, projects: next });
                            }}
                            placeholder="Year"
                            className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400/65 focus:outline-none"
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="url"
                            aria-label={`Project ${idx + 1} Live URL`}
                            value={proj.liveUrl}
                            onChange={(e) => {
                              const next = [...content.projects];
                              next[idx] = { ...proj, liveUrl: e.target.value };
                              setContent({ ...content, projects: next });
                            }}
                            placeholder="https://live-url.com"
                            className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400/65 focus:outline-none"
                          />
                          <input
                            type="text"
                            aria-label={`Project ${idx + 1} Tech Stack`}
                            value={proj.techStack.join(', ')}
                            onChange={(e) => {
                              const next = [...content.projects];
                              next[idx] = {
                                ...proj,
                                techStack: e.target.value
                                  .split(',')
                                  .map((t) => t.trim())
                                  .filter(Boolean),
                              };
                              setContent({ ...content, projects: next });
                            }}
                            placeholder="Next.js, TypeScript, Tailwind CSS"
                            className="w-full clip-game-btn border border-white/15 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400/65 focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="game-btn-sheen clip-game-btn flex items-center gap-2 bg-cyan-400 px-6 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300 disabled:opacity-60 transition-colors"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
