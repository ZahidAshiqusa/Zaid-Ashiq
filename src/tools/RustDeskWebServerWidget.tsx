'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Globe,
  HelpCircle,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { CopyButton } from './CopyButton';
import { playGameSound } from '@/lib/gamingSound';
import { beginServiceLoad, finishServiceLoad } from '@/components/SitePreloader';
import type {
  RustDeskDeviceRecord,
  RustDeskRailwayConnectionInfo,
  RustDeskServerConfig,
} from '@/app/api/rustdesk/portal/route';

interface ServiceStatusInfo {
  hbbs: {
    service: string;
    port: string;
    status: 'running' | 'stopped';
    tcpReachable: boolean;
  };
  hbbr: {
    service: string;
    port: string;
    status: 'running' | 'stopped';
    tcpReachable: boolean;
  };
  checkedAt: string;
}

function buildRustDeskAndroidAutoConfig(config: RustDeskServerConfig): string {
  const payload = JSON.stringify({
    host: config.host,
    relay: config.relayHost || config.host,
    key: config.publicKey,
  });
  if (typeof window === 'undefined') return '';
  try {
    return window.btoa(payload);
  } catch {
    return '';
  }
}

export function RustDeskWebServerWidget() {
  const [loadingSession, setLoadingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeUsername, setActiveUsername] = useState('admin');

  // Help Modal (A-to-Z Android & Server Guide)
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Login screen state
  const [loginUser, setLoginUser] = useState('admin');
  const [loginPass, setLoginPass] = useState('admin123');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Portal dashboard state
  const [serverConfig, setServerConfig] = useState<RustDeskServerConfig>({
    host: 'localhost',
    relayHost: 'localhost',
    publicKey: 'r9XmK4vP2qL8nW5zT1yB7cF3hJ6dG0sA9uE4wQ2xV8M=',
    webClientUrl: 'https://web.rustdesk.com',
    siteUrl: '',
    rustdeskUrl: '',
    railwayUrl: '',
    enforceKey: true,
  });
  const [serviceStatus, setServiceStatus] = useState<ServiceStatusInfo | null>(null);
  const [railwayConnection, setRailwayConnection] =
    useState<RustDeskRailwayConnectionInfo | null>(null);
  const [devices, setDevices] = useState<RustDeskDeviceRecord[]>([]);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Quick Android Connect state
  const [quickConnectId, setQuickConnectId] = useState('');
  const [activeWebSessionId, setActiveWebSessionId] = useState<string | null>(null);
  const [activeWebSessionName, setActiveWebSessionName] = useState<string>('');

  // Simple 2-Field Add Android Mobile state
  const [devName, setDevName] = useState('');
  const [devId, setDevId] = useState('');
  const [addingDevice, setAddingDevice] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-Configurator URL state (RUSTDESK_URL & SITE_URL)
  const [showUrlConfig, setShowUrlConfig] = useState(false);
  const [editRustdeskUrl, setEditRustdeskUrl] = useState('');
  const [editSiteUrl, setEditSiteUrl] = useState('');
  const [savingUrlConfig, setSavingUrlConfig] = useState(false);
  const [pinging, setPinging] = useState(false);

  const syncUrlFields = useCallback((cfg: RustDeskServerConfig) => {
    setEditRustdeskUrl(cfg.rustdeskUrl || cfg.railwayUrl || '');
    setEditSiteUrl(
      cfg.siteUrl || (typeof window !== 'undefined' ? window.location.origin : ''),
    );
  }, []);

  useEffect(() => {
    let active = true;
    beginServiceLoad('rustdesk-web-server', 'Loading Web Server...');
    fetch('/api/rustdesk/portal', {
      method: 'GET',
      cache: 'no-store',
    })
      .then((res) => res.json())
      .then(
        (data: {
          authenticated?: boolean;
          username?: string;
          defaultUsernameHint?: string;
          serverConfig?: RustDeskServerConfig;
          serviceStatus?: ServiceStatusInfo;
          devices?: RustDeskDeviceRecord[];
          railwayConnection?: RustDeskRailwayConnectionInfo;
        }) => {
          if (!active) return;
          if (data.railwayConnection) {
            setRailwayConnection(data.railwayConnection);
          }
          if (data.authenticated) {
            setAuthenticated(true);
            setActiveUsername(data.username || 'admin');
            if (data.serverConfig) {
              setServerConfig(data.serverConfig);
              syncUrlFields(data.serverConfig);
            }
            if (data.serviceStatus) setServiceStatus(data.serviceStatus);
            if (data.devices) setDevices(data.devices);
          } else {
            setAuthenticated(false);
            if (data.defaultUsernameHint) {
              setLoginUser(data.defaultUsernameHint);
            }
          }
        },
      )
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
      })
      .finally(() => {
        if (active) setLoadingSession(false);
        finishServiceLoad('rustdesk-web-server');
      });

    return () => {
      active = false;
      finishServiceLoad('rustdesk-web-server');
    };
  }, [syncUrlFields]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      const res = await fetch('/api/rustdesk/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          username: loginUser.trim(),
          password: loginPass,
        }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        username?: string;
        serverConfig?: RustDeskServerConfig;
        serviceStatus?: ServiceStatusInfo;
        devices?: RustDeskDeviceRecord[];
        railwayConnection?: RustDeskRailwayConnectionInfo;
        error?: string;
      };

      if (!res.ok || !data.authenticated) {
        setLoginError(data.error || 'Invalid username or password.');
        return;
      }

      playGameSound('success');
      setAuthenticated(true);
      setActiveUsername(data.username || loginUser.trim());
      if (data.railwayConnection) {
        setRailwayConnection(data.railwayConnection);
      }
      if (data.serverConfig) {
        setServerConfig(data.serverConfig);
        syncUrlFields(data.serverConfig);
      }
      if (data.serviceStatus) setServiceStatus(data.serviceStatus);
      if (data.devices) setDevices(data.devices);
    } catch {
      setLoginError('Unable to reach RustDesk Web Server API.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    playGameSound('click');
    await fetch('/api/rustdesk/portal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    }).catch(() => {});
    setAuthenticated(false);
    setActiveWebSessionId(null);
    setShowUrlConfig(false);
  };

  const handlePingStatus = async () => {
    setPinging(true);
    setErrorBanner('');
    try {
      const res = await fetch('/api/rustdesk/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ping-status' }),
      });
      const data = (await res.json()) as {
        serviceStatus?: ServiceStatusInfo;
        railwayConnection?: RustDeskRailwayConnectionInfo;
      };
      if (data.railwayConnection) {
        setRailwayConnection(data.railwayConnection);
      }
      if (data.serviceStatus) {
        setServiceStatus(data.serviceStatus);
        playGameSound('click');
        setStatusBanner('Android server status refreshed.');
      }
    } catch {
      setErrorBanner('Could not refresh server status.');
    } finally {
      setPinging(false);
    }
  };

  const handleAutoConfigureUrls = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingUrlConfig(true);
    setErrorBanner('');
    setStatusBanner('');
    try {
      const res = await fetch('/api/rustdesk/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'auto-configure-url',
          rustdeskUrl: editRustdeskUrl.trim(),
          siteUrl: editSiteUrl.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        serverConfig?: RustDeskServerConfig;
        serviceStatus?: ServiceStatusInfo;
        railwayConnection?: RustDeskRailwayConnectionInfo;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setErrorBanner(data.error || 'Could not auto-configure server URL.');
        return;
      }
      if (data.railwayConnection) {
        setRailwayConnection(data.railwayConnection);
      }
      if (data.serverConfig) {
        setServerConfig(data.serverConfig);
        syncUrlFields(data.serverConfig);
      }
      if (data.serviceStatus) setServiceStatus(data.serviceStatus);
      setShowUrlConfig(false);
      playGameSound('success');
      setStatusBanner(
        `Server auto-configured from RUSTDESK_URL (${data.serverConfig?.host || 'ready'}). Copy your Android Auto-Config string below!`,
      );
    } catch {
      setErrorBanner('Network error while saving RUSTDESK_URL.');
    } finally {
      setSavingUrlConfig(false);
    }
  };

  const handleAddAndroidDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devName.trim() || !devId.trim()) return;
    setAddingDevice(true);
    setErrorBanner('');
    setStatusBanner('');
    try {
      const res = await fetch('/api/rustdesk/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add-device',
          name: devName.trim(),
          rustdeskId: devId.trim(),
          os: 'Android',
          notes: 'Android Mobile · 1-Click Remote Access',
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        devices?: RustDeskDeviceRecord[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setErrorBanner(data.error || 'Could not save Android phone.');
        return;
      }
      if (data.devices) setDevices(data.devices);
      setDevName('');
      setDevId('');
      playGameSound('success');
      setStatusBanner(`Saved Android phone "${devName.trim()}" for 1-click connection.`);
    } catch {
      setErrorBanner('Failed to save Android device.');
    } finally {
      setAddingDevice(false);
    }
  };

  const handleDeleteDevice = async (id: string, name: string) => {
    playGameSound('click');
    try {
      const res = await fetch('/api/rustdesk/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-device', id }),
      });
      const data = (await res.json()) as { devices?: RustDeskDeviceRecord[] };
      if (data.devices) {
        setDevices(data.devices);
        setStatusBanner(`Removed "${name}" from saved Android phones.`);
      }
    } catch {
      setErrorBanner('Could not remove Android phone.');
    }
  };

  const handleConnectAndroid = async (
    device: { id?: string; name: string; rustdeskId: string },
    mode: 'app' | 'web',
  ) => {
    const cleanId = device.rustdeskId.replace(/\s+/g, '');
    if (!cleanId) return;
    playGameSound('success');

    if (device.id) {
      fetch('/api/rustdesk/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'touch-device', id: device.id }),
      })
        .then((r) => r.json())
        .then((d: { devices?: RustDeskDeviceRecord[] }) => {
          if (d.devices) setDevices(d.devices);
        })
        .catch(() => {});
    }

    if (mode === 'app') {
      window.location.href = `rustdesk://connection/new/${encodeURIComponent(cleanId)}`;
      setStatusBanner(
        `Connecting to Android phone "${device.name}" (ID: ${device.rustdeskId})...`,
      );
    } else {
      setActiveWebSessionId(cleanId);
      setActiveWebSessionName(device.name);
      setStatusBanner(
        `Opened Browser Remote Session for Android phone "${device.name}" (ID: ${device.rustdeskId}).`,
      );
    }
  };

  const filteredDevices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.rustdeskId.toLowerCase().includes(q),
    );
  }, [devices, searchQuery]);

  const androidAutoConfigString = useMemo(
    () => buildRustDeskAndroidAutoConfig(serverConfig),
    [serverConfig],
  );

  const activeRustdeskUrlDisplay =
    serverConfig.rustdeskUrl ||
    serverConfig.railwayUrl ||
    railwayConnection?.url ||
    'Not pasted yet (Click Set URL)';

  const activeSiteUrlDisplay =
    serverConfig.siteUrl ||
    railwayConnection?.siteUrl ||
    (typeof window !== 'undefined' ? window.location.origin : '');

  if (loadingSession) {
    return <div className="min-h-[360px]" aria-busy="true" />;
  }

  /* ------------------------------------------------------------------------ */
  /* A-TO-Z HELP MODAL (ANDROID & WEB SERVER SETUP GUIDE)                     */
  /* ------------------------------------------------------------------------ */
  const renderHelpModal = () => {
    if (!showHelpModal) return null;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rustdesk-help-modal-title"
      >
        <div className="relative my-auto w-full max-w-2xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
          {/* Modal Top Header */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700 px-5 py-4 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="rustdesk-help-modal-title"
                  className="text-base sm:text-lg font-bold tracking-tight truncate"
                >
                  A-to-Z Android &amp; Web Server Setup Guide
                </h2>
                <p className="text-[11px] text-indigo-100 truncate">
                  How to configure RUSTDESK_URL, install the Android app, and connect in 1 click
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              aria-label="Close help guide"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Modal Scrollable Body */}
          <div className="max-h-[78vh] overflow-y-auto p-5 sm:p-6 space-y-5 text-slate-800">
            {/* Step 1: Server URL Configuration (SITE_URL & RUSTDESK_URL) */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-mono text-xs font-bold text-white">
                  1
                </span>
                <h3 className="text-sm font-bold text-slate-950">
                  Set Your Server URL (RUSTDESK_URL &amp; SITE_URL)
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Deploy the <code className="font-mono font-semibold text-indigo-700">/rustdesk</code> folder on Railway (set Railway Root Directory to <code className="font-mono font-semibold text-indigo-700">/rustdesk</code>). Once Railway gives you a domain (or if you have a VPS IP/URL), paste it directly into the <strong>Set URL (RUSTDESK_URL)</strong> box on this dashboard or set these environment variables:
              </p>
              <div className="rounded-xl border border-slate-200 bg-white p-3 font-mono text-[11px] text-slate-800 space-y-1 overflow-x-auto">
                <div>
                  <span className="font-bold text-indigo-700">SITE_URL</span>=
                  {activeSiteUrlDisplay || 'https://your-main-site.com'}
                </div>
                <div>
                  <span className="font-bold text-indigo-700">RUSTDESK_URL</span>=
                  {serverConfig.rustdeskUrl ||
                    serverConfig.railwayUrl ||
                    'https://your-rustdesk-service.up.railway.app'}
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                As soon as you paste <strong>RUSTDESK_URL</strong>, the Web Server automatically extracts the hostname and configures your ID Server, Relay Server, and Android 1-Click Auto-Config string.
              </p>
            </div>

            {/* Step 2: Install RustDesk on Android Mobile */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-xs font-bold text-white">
                  2
                </span>
                <h3 className="text-sm font-bold text-slate-950">
                  Install RustDesk App on the Android Phone
                </h3>
              </div>
              <ol className="list-decimal list-inside text-xs text-slate-600 space-y-1.5 leading-relaxed">
                <li>
                  Download and install the official <strong>RustDesk Android App</strong> on the Android phone using the button below.
                </li>
                <li>
                  Open the app on Android and go to the <strong>Share Screen</strong> tab.
                </li>
                <li>
                  Turn ON <strong>Screen Capture Service</strong> and <strong>Input Control (Accessibility Service)</strong> so you can view and touch-control the Android screen remotely.
                </li>
              </ol>
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <a
                  href="https://github.com/rustdesk/rustdesk/releases/latest"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download RustDesk Android APK</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Step 3: Link Android App to Your Server (Auto-Config) */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-mono text-xs font-bold text-white">
                  3
                </span>
                <h3 className="text-sm font-bold text-slate-950">
                  Link Android App to This Server (1-Click Auto-Config)
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Copy the <strong>Android Auto-Config String</strong> below, open the RustDesk Android app &rarr; tap <strong>Settings (&vellip;) &rarr; Network &rarr; ID/Relay Server</strong> &rarr; tap the <strong>Paste / Import Config</strong> icon at the top-right. It fills everything automatically!
              </p>

              {/* Auto-Config + Server Info Box inside Help */}
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-slate-500">
                      ID &amp; Relay Host
                    </span>
                    <CopyButton text={serverConfig.host} label="Copy Host" />
                  </div>
                  <p className="font-mono text-xs font-bold text-slate-900 truncate">
                    {serverConfig.host}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-slate-500">
                      Server Public Key
                    </span>
                    <CopyButton text={serverConfig.publicKey} label="Copy Key" />
                  </div>
                  <p className="font-mono text-xs font-bold text-slate-900 truncate">
                    {serverConfig.publicKey}
                  </p>
                </div>
              </div>

              {androidAutoConfigString && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-indigo-950">
                      1-Click Android Auto-Config String
                    </p>
                    <p className="font-mono text-[11px] text-indigo-700 truncate">
                      {androidAutoConfigString}
                    </p>
                  </div>
                  <CopyButton
                    text={androidAutoConfigString}
                    label="Copy Auto-Config"
                  />
                </div>
              )}
            </div>

            {/* Step 4: Connect to the Android Phone */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 font-mono text-xs font-bold text-white">
                  4
                </span>
                <h3 className="text-sm font-bold text-slate-950">
                  Connect to Your Android Phone
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Once the Android phone shows <strong>Ready</strong> at the bottom of the RustDesk app, copy its 9-digit <strong>Your ID</strong> (e.g. <code className="font-mono font-semibold text-slate-800">148 920 331</code>), enter it into <strong>Connect Android Mobile</strong> on this page (or save it to your Android list), and tap <strong>Connect Android</strong>.
              </p>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50 px-5 py-3.5">
            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
            >
              Got It, Close Guide
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ------------------------------------------------------------------------ */
  /* VIEW 1: CLEAN ANDROID WEB SERVER LOGIN SCREEN                            */
  /* ------------------------------------------------------------------------ */
  if (!authenticated) {
    return (
      <div className="w-full max-w-md mx-auto py-2">
        {renderHelpModal()}

        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5 overflow-hidden">
          {/* Top Bar with Help Icon */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              Android Remote Server
            </span>

            <button
              type="button"
              onClick={() => setShowHelpModal(true)}
              aria-label="Open A-to-Z Android Setup Help"
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer shrink-0"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>A-to-Z Help</span>
            </button>
          </div>

          <div className="text-center space-y-1.5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-600 text-white shadow-sm">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950">
              RustDesk Android Web Server
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sign in to auto-configure your server URL and connect to your Android mobile phones in one click.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Username
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="admin"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-600 px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-50 transition-all cursor-pointer"
            >
              {loginBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{loginBusy ? 'Signing In...' : 'Sign In to Android Server'}</span>
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-[11px] text-slate-500">
            Default Login: <code className="font-mono font-bold text-slate-800">{loginUser || 'admin'}</code> /{' '}
            <code className="font-mono font-bold text-slate-800">admin123</code>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* VIEW 2: STREAMLINED ANDROID-ONLY RUSTDESK WEB SERVER DASHBOARD           */
  /* ------------------------------------------------------------------------ */
  return (
    <div className="w-full space-y-5 overflow-hidden">
      {renderHelpModal()}

      {/* 1. Top Portal Bar: Status + Set URL + A-to-Z Help (?) Icon + Sign Out */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-indigo-600 text-white shadow-xs">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-950 truncate">
                  Android Remote Web Server
                </h2>
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-700 shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Ready · {activeUsername}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                Server Host:{' '}
                <span className="font-mono font-semibold text-slate-800">
                  {serverConfig.host}
                </span>
                {serviceStatus ? (
                  <span className="ml-2 text-emerald-700 font-medium">
                    · hbbs &amp; hbbr Active
                  </span>
                ) : null}
              </p>
            </div>
          </div>

          {/* Perfectly Framed Action Buttons Row */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowUrlConfig((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                showUrlConfig
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Set URL</span>
            </button>

            <button
              type="button"
              disabled={pinging}
              onClick={() => void handlePingStatus()}
              title="Refresh server status"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${pinging ? 'animate-spin text-indigo-600' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHelpModal(true)}
              aria-label="Open A-to-Z Android & Server Setup Help"
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer shrink-0"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Help (A–Z)</span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Compact Active URLs Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-[11px] text-slate-600">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
            <span className="truncate">
              <strong className="font-mono text-slate-800">RUSTDESK_URL:</strong>{' '}
              <span className="font-mono text-indigo-700">{activeRustdeskUrlDisplay}</span>
            </span>
            {activeSiteUrlDisplay && (
              <span className="truncate">
                <strong className="font-mono text-slate-800">SITE_URL:</strong>{' '}
                <span className="font-mono text-slate-600">{activeSiteUrlDisplay}</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowUrlConfig((prev) => !prev)}
            className="font-semibold text-indigo-600 hover:text-indigo-800 shrink-0 cursor-pointer"
          >
            {showUrlConfig ? 'Hide URL Box' : 'Paste / Change URL'}
          </button>
        </div>
      </div>

      {/* Status / Error Alerts */}
      {statusBanner && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span className="break-words">{statusBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner('')}
            className="text-emerald-700 hover:text-emerald-950 shrink-0"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {errorBanner && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span className="break-words">{errorBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorBanner('')}
            className="text-rose-700 hover:text-rose-950 shrink-0"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 2. Quick Paste RUSTDESK_URL & SITE_URL Auto-Configurator */}
      {showUrlConfig && (
        <form
          onSubmit={handleAutoConfigureUrls}
          className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-900 truncate">
                Paste Your RustDesk Web Server URL (Auto-Configures Everything)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowUrlConfig(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700 shrink-0"
              aria-label="Close URL configuration"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700 mb-1">
                RUSTDESK_URL (Your Railway / Server URL)
              </label>
              <input
                type="text"
                value={editRustdeskUrl}
                onChange={(e) => setEditRustdeskUrl(e.target.value)}
                placeholder="https://rustdesk-production-xxxx.up.railway.app"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="min-w-0">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700 mb-1">
                SITE_URL (Main Website URL)
              </label>
              <input
                type="text"
                value={editSiteUrl}
                onChange={(e) => setEditSiteUrl(e.target.value)}
                placeholder="https://your-site.com"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-600">
              Pasting <strong>RUSTDESK_URL</strong> automatically configures your Android ID Server, Relay Server, and 1-Click Auto-Config string.
            </p>
            <button
              type="submit"
              disabled={savingUrlConfig}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              {savingUrlConfig ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {savingUrlConfig ? 'Configuring...' : 'Auto-Configure Server'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* 3. Main Hero Card: Connect Android Mobile + 1-Click Android Auto-Config */}
      <div className="rounded-2xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/70 via-white to-emerald-50/40 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
            <h3 className="text-sm sm:text-base font-bold text-slate-950">
              Connect to Android Mobile
            </h3>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Enter 9-digit Android RustDesk ID
          </span>
        </div>

        {/* Clean Responsive Connect Input + Buttons (Zero Frame Overflow) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={quickConnectId}
            onChange={(e) => setQuickConnectId(e.target.value)}
            placeholder="Enter Android RustDesk ID (e.g. 148 920 331)"
            aria-label="Android RustDesk ID"
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!quickConnectId.trim()}
              onClick={() =>
                void handleConnectAndroid(
                  { name: `Android ${quickConnectId.trim()}`, rustdeskId: quickConnectId },
                  'app',
                )
              }
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Connect Android</span>
            </button>
            <button
              type="button"
              disabled={!quickConnectId.trim()}
              onClick={() =>
                void handleConnectAndroid(
                  { name: `Android ${quickConnectId.trim()}`, rustdeskId: quickConnectId },
                  'web',
                )
              }
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open in Browser</span>
            </button>
          </div>
        </div>

        {/* Automatic Android App Configuration Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <KeyRound className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                Android App 1-Click Auto-Config
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Paste in RustDesk Android App &rarr; Settings &rarr; Network &rarr; ID/Relay Server
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {androidAutoConfigString && (
              <CopyButton
                text={androidAutoConfigString}
                label="Copy Android Auto-Config"
              />
            )}
            <CopyButton text={serverConfig.host} label="Copy Host" />
            <CopyButton text={serverConfig.publicKey} label="Copy Key" />
          </div>
        </div>
      </div>

      {/* Embedded Web Client Modal / Drawer when "Open in Browser" is clicked */}
      {activeWebSessionId && (
        <div className="rounded-2xl border border-indigo-300 bg-slate-900 p-4 text-white space-y-3 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold truncate">
                Android Web Session · {activeWebSessionName} (ID: {activeWebSessionId})
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <CopyButton text={activeWebSessionId} label="Copy Android ID" />
              <a
                href={`${serverConfig.webClientUrl}/#/${encodeURIComponent(activeWebSessionId)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
              >
                <span>Full Screen</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setActiveWebSessionId(null)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
            <iframe
              src={`${serverConfig.webClientUrl}/#/${encodeURIComponent(activeWebSessionId)}`}
              title={`RustDesk Android Session ${activeWebSessionId}`}
              className="h-[420px] w-full border-0"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        </div>
      )}

      {/* 4. Save New Android Phone (Simple 2-Field Bar, Perfectly Framed) */}
      <form
        onSubmit={handleAddAndroidDevice}
        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Plus className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
            <span>Save Android Mobile for 1-Click Access</span>
          </h3>
          <span className="text-[11px] text-slate-500">
            Automatically configured for Android
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-5 min-w-0">
            <input
              type="text"
              required
              value={devName}
              onChange={(e) => setDevName(e.target.value)}
              placeholder="Android Phone Name (e.g. My Samsung S24)"
              aria-label="Android Phone Name"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4 min-w-0">
            <input
              type="text"
              required
              value={devId}
              onChange={(e) => setDevId(e.target.value)}
              placeholder="RustDesk ID (e.g. 148 920 331)"
              aria-label="Android RustDesk ID"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-3 min-w-0">
            <button
              type="submit"
              disabled={addingDevice}
              className="w-full h-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{addingDevice ? 'Saving...' : 'Save Android'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* 5. Saved Android Mobile Phones Grid (Clean 2-Column Responsive Layout, Zero Button Overflow) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">
            My Saved Android Phones ({devices.length})
          </h3>
          {devices.length > 1 && (
            <div className="relative w-full sm:w-60">
              <Search
                className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Android phones..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        {filteredDevices.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
            No saved Android phones found. Add your Android mobile ID above to connect anytime in one click.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filteredDevices.map((dev) => (
              <div
                key={dev.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-indigo-200 transition-all space-y-3.5 overflow-hidden min-w-0"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 shrink-0">
                      <Smartphone className="h-3 w-3" aria-hidden="true" />
                      <span>Android Mobile</span>
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <CopyButton text={dev.rustdeskId} label="Copy ID" />
                      <button
                        type="button"
                        onClick={() => void handleDeleteDevice(dev.id, dev.name)}
                        aria-label={`Remove ${dev.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {dev.name}
                    </h4>
                    <p className="font-mono text-xs font-bold text-indigo-700 mt-0.5 truncate">
                      ID: {dev.rustdeskId}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => void handleConnectAndroid(dev, 'app')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer truncate"
                  >
                    <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">Connect Android</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConnectAndroid(dev, 'web')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer truncate"
                  >
                    <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">Browser View</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
