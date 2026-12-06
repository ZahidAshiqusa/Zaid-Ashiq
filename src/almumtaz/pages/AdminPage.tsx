import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Gift,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type {
  Brand,
  Branch,
  CareerApplication,
  Category,
  ContactMessage,
  Coupon,
  InstallmentRecord,
  OrderRecord,
  Product,
  ReminderLog,
  SiteSettings,
} from '../types';
import { useStore } from '../context/StoreContext';
import { extractYoutubeId, formatPkr } from '../utils/format';
import { CategoryIcon } from '../components/CategoryIcon';
import { resolveCategoryPhoto } from '../components/ProductArtwork';
import { AdminMessagesTab } from '../components/admin/AdminMessagesTab';
import { AdminCouponsTab } from '../components/admin/AdminCouponsTab';
import { AdminCustomersTab, type CustomerSummary } from '../components/admin/AdminCustomersTab';
import { AdminCareersTab } from '../components/admin/AdminCareersTab';
import { BrandLogo } from '../components/BrandLogo';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'installments'
  | 'products'
  | 'categories'
  | 'coupons'
  | 'messages'
  | 'careers'
  | 'customers'
  | 'cms'
  | 'branches'
  | 'whatsapp';

interface AdminOverviewData {
  kpis: {
    totalProducts: number;
    pendingCashOrders: number;
    activeInstallmentPlans: number;
    pendingOverdueInstallments: number;
    totalBranches: number;
    unreadMessages?: number;
    activeCoupons?: number;
    newCareerForms?: number;
  };
  whatsapp: {
    configured: boolean;
    connected: boolean;
    state: 'connected' | 'connecting' | 'disconnected' | 'unconfigured';
    linkedNumber: string | null;
    connectedSessions: string[];
    message: string;
  };
  products: Product[];
  categories: Category[];
  brands: Brand[];
  branches: Branch[];
  settings: SiteSettings;
  orders: OrderRecord[];
  installments: InstallmentRecord[];
  reminderLogs: ReminderLog[];
  contactMessages?: ContactMessage[];
  coupons?: Coupon[];
  careerApplications?: CareerApplication[];
}

function downloadCsvFile(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const esc = (val: string | number) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const AdminPage: React.FC = () => {
  const { refreshStore } = useStore();
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [needsFirstRunSetup, setNeedsFirstRunSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [sessionToken, setSessionToken] = useState<string>('');

  // Login / First-Run Setup Form
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  // Dashboard State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [showAddCatForm, setShowAddCatForm] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Product Editor Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [bulkCategory, setBulkCategory] = useState('ALL');
  const [bulkBrand, setBulkBrand] = useState('ALL');
  const [bulkMode, setBulkMode] = useState<'percent' | 'fixed'>('percent');
  const [bulkValue, setBulkValue] = useState('');

  // Category & Brand Forms
  const [newCatName, setNewCatName] = useState('');
  const [newCatBadge, setNewCatBadge] = useState('');
  const [newCatSubs, setNewCatSubs] = useState('');
  const [newBrandName, setNewBrandName] = useState('');

  // Branch Editor Modal
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [branchSearch, setBranchSearch] = useState('');

  // Settings CMS Local Draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);

  // Installment Receipt Preview
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);

  // Railway WhatsApp Pairing
  const [pairPhone, setPairPhone] = useState('923299931199');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [waBusy, setWaBusy] = useState(false);

  const restoreInputRef = useRef<HTMLInputElement>(null);

  const flash = useCallback((type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice((curr) => (curr?.text === text ? null : curr)), 5000);
  }, []);

  const adminFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'AlMumtazAdmin',
        ...(init.headers as Record<string, string> | undefined),
      };
      if (sessionToken) {
        headers['Authorization'] = `Bearer ${sessionToken}`;
      }
      return fetch(url, { ...init, headers, credentials: 'include' });
    },
    [sessionToken]
  );

  const loadOverview = useCallback(async () => {
    try {
      setLoadingOverview(true);
      const res = await adminFetch('/api/almumtaz/admin/overview');
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = (await res.json()) as AdminOverviewData;
      setOverview(json);
      setSettingsDraft((prev) => prev || json.settings);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoadingOverview(false);
    }
  }, [adminFetch, flash]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/almumtaz/admin/auth-state', { credentials: 'include' });
        const json = await res.json();
        setAuthenticated(Boolean(json.authenticated));
        setAdminUsername(json.username || null);
        setNeedsFirstRunSetup(Boolean(json.needsFirstRunSetup));
        setEnvConfigured(Boolean(json.envConfigured));
      } finally {
        setAuthLoading(false);
      }
    };
    void checkAuth();
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    const t = window.setTimeout(() => {
      void loadOverview();
    }, 0);
    return () => window.clearTimeout(t);
  }, [authenticated, loadOverview]);

  // Poll Railway WhatsApp status every 5 seconds when on WhatsApp or Overview tab
  useEffect(() => {
    if (!authenticated || (activeTab !== 'whatsapp' && activeTab !== 'overview')) return;
    const timer = setInterval(async () => {
      try {
        const res = await adminFetch('/api/almumtaz/admin/whatsapp/status');
        if (res.ok) {
          const wa = await res.json();
          setOverview((prev) => (prev ? { ...prev, whatsapp: wa } : prev));
        }
      } catch {
        // silent poll
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [authenticated, activeTab, adminFetch]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      setLoginBusy(true);
      const endpoint = needsFirstRunSetup ? '/api/almumtaz/admin/bootstrap-claim' : '/api/almumtaz/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'AlMumtazAdmin',
        },
        credentials: 'include',
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Authentication failed.');
      setSessionToken(json.token || '');
      setAdminUsername(json.username);
      setNeedsFirstRunSetup(false);
      setAuthenticated(true);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await adminFetch('/api/almumtaz/admin/logout', { method: 'POST' });
    setSessionToken('');
    setAuthenticated(false);
    setOverview(null);
  };

  // Backup Export & Restore
  const handleExportBackup = async () => {
    const res = await adminFetch('/api/almumtaz/admin/backup');
    if (!res.ok) return flash('err', 'Backup export failed.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `almumtaz-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('ok', 'Full database JSON backup downloaded.');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await adminFetch('/api/almumtaz/admin/restore', {
        method: 'POST',
        body: JSON.stringify(json),
      });
      if (!res.ok) throw new Error('Invalid backup JSON file.');
      await loadOverview();
      await refreshStore();
      flash('ok', 'Database restored and synced to storefront.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      e.target.value = '';
    }
  };

  // Product Save / Delete / Bulk Price
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const res = await adminFetch('/api/almumtaz/admin/products', {
      method: 'POST',
      body: JSON.stringify(editingProduct),
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Could not save product.');
    setEditingProduct(null);
    await loadOverview();
    await refreshStore();
    flash('ok', 'Product saved and auto-synced with Railway WhatsApp catalog.');
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await adminFetch(`/api/almumtaz/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      await loadOverview();
      await refreshStore();
      flash('ok', 'Product deleted.');
    }
  };

  const handleBulkPriceUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(bulkValue);
    if (!val) return flash('err', 'Enter a non-zero price adjustment.');
    const res = await adminFetch('/api/almumtaz/admin/products/bulk-price', {
      method: 'POST',
      body: JSON.stringify({ category: bulkCategory, brand: bulkBrand, mode: bulkMode, value: val }),
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Bulk update failed.');
    setBulkValue('');
    await loadOverview();
    await refreshStore();
    flash('ok', `Updated prices for ${json.updatedCount} products and synced WhatsApp catalog.`);
  };

  // Category & Brand CRUD
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await adminFetch('/api/almumtaz/admin/categories', {
      method: 'POST',
      body: JSON.stringify({
        name: newCatName.trim(),
        promoBadge: newCatBadge.trim(),
        subcategories: newCatSubs
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        brands: [],
        displayCount: 10,
        sortOrder: (overview?.categories.length || 0) + 1,
      }),
    });
    if (res.ok) {
      setNewCatName('');
      setNewCatBadge('');
      setNewCatSubs('');
      await loadOverview();
      await refreshStore();
      flash('ok', 'Category added.');
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const res = await adminFetch('/api/almumtaz/admin/brands', {
      method: 'POST',
      body: JSON.stringify({ name: newBrandName.trim(), featured: true }),
    });
    if (res.ok) {
      setNewBrandName('');
      await loadOverview();
      await refreshStore();
      flash('ok', 'Brand added.');
    }
  };

  // Settings Save
  const handleSaveSettings = async () => {
    if (!settingsDraft) return;
    const res = await adminFetch('/api/almumtaz/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settingsDraft),
    });
    if (!res.ok) return flash('err', 'Could not save storefront CMS settings.');
    await loadOverview();
    await refreshStore();
    flash('ok', 'Storefront CMS settings saved live.');
  };

  // Branch Save / Delete
  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBranch) return;
    const res = await adminFetch('/api/almumtaz/admin/branches', {
      method: 'POST',
      body: JSON.stringify(editingBranch),
    });
    if (!res.ok) return flash('err', 'Failed to save branch.');
    setEditingBranch(null);
    await loadOverview();
    await refreshStore();
    flash('ok', 'Branch showroom updated.');
  };

  // Order Status Update
  const handleOrderStatus = async (orderId: string, orderStatus: OrderRecord['orderStatus']) => {
    const res = await adminFetch(`/api/almumtaz/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      await loadOverview();
      flash('ok', `Order ${orderId} updated to ${orderStatus}.`);
    }
  };

  // Installments Approve / Mark Paid & Send HD Receipt / Manual Reminders
  const handleApproveInstallment = async (installmentId: string) => {
    const res = await adminFetch(`/api/almumtaz/admin/installments/${encodeURIComponent(installmentId)}/approve`, {
      method: 'POST',
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Approval failed.');
    setExpandedPlan(installmentId);
    await loadOverview();
    flash('ok', `Plan ${installmentId} approved & 1st-of-month schedule generated.`);
  };

  const handleMarkPaidSendHdReceipt = async (installmentId: string, monthNumber: number) => {
    const res = await adminFetch(
      `/api/almumtaz/admin/installments/${encodeURIComponent(installmentId)}/pay/${monthNumber}`,
      { method: 'POST' }
    );
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Failed to mark paid.');
    await loadOverview();
    setReceiptPreview(json.receiptImageUrl);
    flash(
      'ok',
      `Installment #${monthNumber} marked PAID (${json.receiptNumber}). ${json.whatsappDispatch?.message || ''}`
    );
  };

  // Railway WhatsApp Actions
  const handleRequestPairingCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setWaBusy(true);
      setPairingCode(null);
      const res = await adminFetch('/api/almumtaz/admin/whatsapp/pair', {
        method: 'POST',
        body: JSON.stringify({ phoneNumber: pairPhone }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return flash('err', json.error || json.message || 'Could not generate pairing code.');
      }
      if (json.code) setPairingCode(String(json.code));
      flash('ok', json.message || '8-Digit Pairing Code generated.');
    } finally {
      setWaBusy(false);
    }
  };

  const handleSyncCatalogNow = async () => {
    setWaBusy(true);
    try {
      const res = await adminFetch('/api/almumtaz/admin/whatsapp/sync-catalog', { method: 'POST' });
      const json = await res.json();
      flash(json.synced ? 'ok' : 'err', json.message || 'Sync complete.');
    } finally {
      setWaBusy(false);
    }
  };

  const handleDisconnectWhatsApp = async () => {
    setWaBusy(true);
    try {
      const res = await adminFetch('/api/almumtaz/admin/whatsapp/disconnect', { method: 'POST', body: JSON.stringify({}) });
      const json = await res.json();
      setPairingCode(null);
      await loadOverview();
      flash(json.success ? 'ok' : 'err', json.message || 'Disconnected.');
    } finally {
      setWaBusy(false);
    }
  };

  // Message Center & Coupon CRUD Actions
  const handleUpdateMessage = async (
    id: string,
    patch: { status?: ContactMessage['status']; adminNote?: string }
  ) => {
    const res = await adminFetch(`/api/almumtaz/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Could not update message.');
    await loadOverview();
    flash('ok', `Message ${id} updated.`);
  };

  const handleDeleteMessage = async (id: string) => {
    await adminFetch(`/api/almumtaz/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadOverview();
    flash('ok', `Message ${id} deleted.`);
  };

  const handleSaveCoupon = async (coupon: Partial<Coupon>) => {
    const res = await adminFetch('/api/almumtaz/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(coupon),
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Could not save coupon.');
    await loadOverview();
    await refreshStore();
    flash('ok', `Coupon ${json.coupon?.code || coupon.code} saved and synced with storefront.`);
  };

  const handleDeleteCoupon = async (id: string) => {
    await adminFetch(`/api/almumtaz/admin/coupons/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadOverview();
    await refreshStore();
    flash('ok', 'Coupon deleted.');
  };

  const handleUpdateCareer = async (
    id: string,
    patch: { status?: CareerApplication['status']; adminNote?: string }
  ) => {
    const res = await adminFetch(`/api/almumtaz/admin/careers/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Could not update career form.');
    await loadOverview();
    flash('ok', `Career application ${id} updated.`);
  };

  const handleDeleteCareer = async (id: string) => {
    await adminFetch(`/api/almumtaz/admin/careers/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadOverview();
    flash('ok', `Career application ${id} deleted.`);
  };

  // ============================================================================
  // MODERN SECURE ADMIN LOGIN SCREEN
  // ============================================================================

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050811] text-cyan-300 font-mono flex items-center justify-center text-sm uppercase tracking-wider">
        Verifying Al Mumtaz admin session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#050811] gaming-cyber-grid text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md glass-panel clip-game-card border border-cyan-400/35 shadow-2xl overflow-hidden">
          <div className="p-7 bg-gradient-to-r from-[#0B1224] via-[#0F172A] to-[#1E3A8A]/80 border-b border-cyan-400/25 text-white space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#050811] border border-cyan-400/40 p-1 flex items-center justify-center shadow-lg shrink-0">
                <BrandLogo className="w-10 h-10" />
              </div>
              <div>
                <h1 className="font-gaming font-extrabold text-base uppercase tracking-wider leading-snug text-white">
                  Al Mumtaz Admin HUD
                </h1>
                <p className="text-xs font-mono text-cyan-300">
                  {needsFirstRunSetup
                    ? 'First-Run Setup: Create Admin Credentials'
                    : envConfigured
                    ? 'Environment-Secured Control Center'
                    : 'Authorized Personnel Only'}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="p-7 space-y-4">
            {needsFirstRunSetup && (
              <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-xs text-cyan-200 leading-relaxed">
                No <span className="font-mono font-semibold text-white">ADMIN_USERNAME</span> / <span className="font-mono font-semibold text-white">ADMIN_PASSWORD</span> environment variables detected yet. Claim your initial admin login below (minimum 8-character password).
              </div>
            )}

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5">Admin Username</label>
              <input
                type="text"
                required
                autoComplete="username"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="Enter username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-cyan-400/25 text-white text-sm focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5">Admin Password</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-cyan-400/25 text-white text-sm focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 font-medium">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginBusy}
              className="clip-game-btn game-btn-sheen w-full py-3 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-gaming font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>
                {loginBusy
                  ? 'Authenticating...'
                  : needsFirstRunSetup
                  ? 'Claim Admin HUD'
                  : 'Sign In to Command HUD'}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MODERN BRIGHT SAAS ADMIN DASHBOARD (Inspired by Modern Design Reference)
  // ============================================================================

  const unreadMsgCount =
    overview?.kpis.unreadMessages ??
    (overview?.contactMessages || []).filter((m) => m.status === 'UNREAD').length;
  const newCareerCount =
    overview?.kpis.newCareerForms ??
    (overview?.careerApplications || []).filter((a) => a.status === 'NEW').length;
  const pendingOrdersCount = overview?.kpis.pendingCashOrders || 0;
  const pendingInstallmentsCount = (overview?.installments || []).filter(
    (p) => p.approvalStatus === 'PENDING_REVIEW' || p.approvalStatus === 'PENDING_OTP'
  ).length;

  const navGroups: Array<{
    section: string;
    items: Array<{
      id: AdminTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
    }>;
  }> = [
    {
      section: 'ECOMMERCE',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'orders', label: 'All Orders', icon: ShoppingBag, badge: pendingOrdersCount },
        { id: 'installments', label: 'Installments & Receipts', icon: CalendarClock, badge: pendingInstallmentsCount },
        { id: 'products', label: 'All Products', icon: Package },
        { id: 'categories', label: 'Categories', icon: Layers },
      ],
    },
    {
      section: 'GROWTH & CRM',
      items: [
        { id: 'coupons', label: 'Promotions & Coupons', icon: Gift },
        { id: 'messages', label: 'Message Center', icon: Mail, badge: unreadMsgCount },
        { id: 'careers', label: 'Career Forms', icon: Briefcase, badge: newCareerCount },
        { id: 'customers', label: 'Customers CRM', icon: Users },
      ],
    },
    {
      section: 'STORE & SYSTEM',
      items: [
        { id: 'cms', label: 'Storefront CMS', icon: Settings },
        { id: 'branches', label: 'Branches & Managers', icon: Building2 },
        { id: 'whatsapp', label: 'WhatsApp Bot', icon: MessageCircle },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);

  const combinedProductQuery = (productSearch || globalSearch).trim().toLowerCase();
  const filteredProducts = (overview?.products || []).filter((p) => {
    if (!combinedProductQuery) return true;
    return `${p.title} ${p.sku} ${p.brand} ${p.category}`.toLowerCase().includes(combinedProductQuery);
  });

  const filteredBranches = (overview?.branches || []).filter((b) => {
    const q = (branchSearch || globalSearch).trim().toLowerCase();
    if (!q) return true;
    return `${b.branchName} ${b.city} ${b.managerName} ${b.managerPhone}`.toLowerCase().includes(q);
  });

  const filteredCategories = (overview?.categories || []).filter((c) => {
    const q = (categorySearch || globalSearch).trim().toLowerCase();
    if (!q) return true;
    return `${c.name} ${c.subcategories.join(' ')} ${c.brands.join(' ')}`.toLowerCase().includes(q);
  });

  const totalCashRevenue = (overview?.orders || [])
    .filter((o) => o.orderStatus !== 'CANCELLED')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const totalEmiCollected = (overview?.installments || []).reduce((sum, p) => sum + p.totalPaidSoFar, 0);
  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Crisp White Left Sidebar (Matching Design Reference 2) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-slate-200/80 flex flex-col transition-all duration-200 lg:static lg:translate-x-0 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand Header & Collapse Toggle */}
        <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo className="w-9 h-9 shrink-0" />
            {!sidebarCollapsed && (
              <div className="truncate">
                <div className="font-display font-extrabold text-base text-[#3B5BFF] leading-none">
                  Al Mumtaz
                </div>
                <div className="text-[10px] font-semibold text-slate-400 mt-0.5">Admin Suite</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label="Toggle sidebar width"
            className="hidden lg:flex w-7 h-7 rounded-full bg-[#F4F6FB] hover:bg-[#EEF2FF] text-[#3B5BFF] items-center justify-center shrink-0"
          >
            {sidebarCollapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.section} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  {group.section}
                </div>
              )}
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 transition-all ${
                      isActive
                        ? 'bg-[#EEF2FF] text-[#3B5BFF]'
                        : 'text-slate-600 hover:bg-[#F8FAFC] hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <item.icon
                        className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#3B5BFF]' : 'text-slate-400'}`}
                      />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Bottom Actions */}
        <div className="p-3 border-t border-slate-100 space-y-1.5">
          <a
            href="/almumtaz"
            target="_blank"
            rel="noreferrer"
            className="w-full px-3 py-2.5 rounded-xl bg-[#F4F6FB] hover:bg-[#EEF2FF] text-xs font-semibold text-slate-700 hover:text-[#3B5BFF] flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>View Storefront</span>}
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Modern Top Utility Bar */}
        <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1 max-w-sm hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search products, categories, branches..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F4F6FB] border border-transparent focus:bg-white focus:border-[#3B5BFF] text-xs text-slate-800 focus:outline-none transition-all"
              />
            </div>
            <h2 className="sm:hidden font-display font-bold text-sm text-slate-900 truncate">
              {allNavItems.find((n) => n.id === activeTab)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs font-semibold text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-[#3B5BFF]" />
              <span>{todayFormatted}</span>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              title="Message Center"
              className="relative p-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF2FF] text-slate-600 hover:text-[#3B5BFF] transition-colors"
            >
              <Mail className="w-4 h-4" />
              {unreadMsgCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadMsgCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => void loadOverview()}
              title="Refresh Dashboard"
              className="p-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF2FF] text-slate-600 hover:text-[#3B5BFF] transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loadingOverview ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              title="Pending Orders"
              className="relative p-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF2FF] text-slate-600 hover:text-[#3B5BFF] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {pendingOrdersCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#3B5BFF] text-white text-[9px] font-bold flex items-center justify-center">
                  {pendingOrdersCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#3B5BFF] to-[#1E3A8A] text-white font-display font-bold text-xs flex items-center justify-center">
                {(adminUsername || 'A').slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-bold text-slate-900">{adminUsername || 'Admin'}</div>
                <div className="text-[10px] text-emerald-600 font-semibold">Super Admin</div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-7 space-y-6 max-w-7xl w-full mx-auto">
          {notice && (
            <div
              className={`p-3.5 rounded-xl text-xs font-semibold border flex items-center justify-between shadow-xs ${
                notice.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              <span>{notice.text}</span>
              <button type="button" onClick={() => setNotice(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {!overview ? (
            <div className="py-20 text-center text-sm text-slate-500">Loading Admin Workspace...</div>
          ) : (
            <>
              {/* TAB 1: MODERN EXECUTIVE DASHBOARD & BACKUP */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="font-display font-extrabold text-2xl text-slate-900">
                        Store Overview &amp; Analytics
                      </h1>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Real-time catalog, orders, installments, coupons, and customer inquiries.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('coupons')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#3B5BFF] text-slate-700 text-xs font-semibold shadow-xs"
                      >
                        <Gift className="w-3.5 h-3.5 text-[#3B5BFF]" />
                        <span>Manage Coupons</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('messages')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3B5BFF] hover:bg-[#2442D8] text-white text-xs font-semibold shadow-sm"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Inbox ({unreadMsgCount} Unread)</span>
                      </button>
                    </div>
                  </div>

                  {/* Primary KPI Strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase">Cash Sales</div>
                      <div className="font-mono font-extrabold text-lg text-slate-900 mt-1 tabular-nums">
                        {formatPkr(totalCashRevenue)}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{overview.orders.length} total orders</div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase">EMI Collected</div>
                      <div className="font-mono font-extrabold text-lg text-[#3B5BFF] mt-1 tabular-nums">
                        {formatPkr(totalEmiCollected)}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {overview.kpis.activeInstallmentPlans} active plans
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase">Catalog Items</div>
                      <div className="font-mono font-extrabold text-2xl text-slate-900 mt-1 tabular-nums">
                        {overview.kpis.totalProducts}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{overview.categories.length} categories</div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase">Active Coupons</div>
                      <div className="font-mono font-extrabold text-2xl text-emerald-600 mt-1 tabular-nums">
                        {overview.kpis.activeCoupons ?? 0}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {(overview.coupons || []).length} total promos
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase">Unread Messages</div>
                      <div className="font-mono font-extrabold text-2xl text-rose-600 mt-1 tabular-nums">
                        {unreadMsgCount}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {(overview.contactMessages || []).length} total inquiries
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase">WhatsApp Relay</div>
                      <div
                        className={`font-display font-extrabold text-base mt-1.5 ${
                          overview.whatsapp.connected ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {overview.whatsapp.connected ? 'Connected' : 'Standby'}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{overview.kpis.totalBranches} branches</div>
                    </div>
                  </div>

                  {/* Recent Inquiries & Catalog Distribution Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display font-bold text-base text-slate-900">
                          Latest Customer Contact Messages
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('messages')}
                          className="text-xs font-semibold text-[#3B5BFF] hover:underline"
                        >
                          Open Message Center
                        </button>
                      </div>
                      {(overview.contactMessages || []).length === 0 ? (
                        <p className="text-xs text-slate-500 py-6 text-center">
                          No customer messages yet. Submissions from the website Contact Us form will appear here live.
                        </p>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {(overview.contactMessages || []).slice(0, 5).map((m) => (
                            <div key={m.id} className="py-3 flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-sm text-slate-900">{m.customerName}</span>
                                  <span className="font-mono text-xs text-slate-500">+{m.customerPhone}</span>
                                </div>
                                <div className="text-xs text-slate-600 line-clamp-1 mt-0.5">{m.message}</div>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                  m.status === 'UNREAD'
                                    ? 'bg-rose-50 text-rose-700'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {m.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display font-bold text-base text-slate-900">
                          Inventory by Top Category
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('categories')}
                          className="text-xs font-semibold text-[#3B5BFF] hover:underline"
                        >
                          View Grid
                        </button>
                      </div>
                      <div className="space-y-3">
                        {overview.categories.slice(0, 6).map((cat) => {
                          const catCount = overview.products.filter((p) => p.category === cat.name).length;
                          const pct = Math.min(100, Math.round((catCount / Math.max(1, overview.products.length)) * 100));
                          return (
                            <div key={cat.id} className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="font-medium text-slate-700 truncate pr-2">{cat.name}</span>
                                <span className="font-mono font-bold text-slate-900 shrink-0">{catCount} SKUs</span>
                              </div>
                              <div className="h-2 rounded-full bg-[#F4F6FB] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#3B5BFF]"
                                  style={{ width: `${Math.max(8, pct)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display font-bold text-base text-slate-900">
                        Full Database JSON Backup &amp; Restore
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Export all products, categories, branches, CMS settings, orders, and installment ledgers in one click.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleExportBackup}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
                      >
                        <Download className="w-4 h-4" />
                        Export Full JSON Backup
                      </button>
                      <button
                        type="button"
                        onClick={() => restoreInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold"
                      >
                        <Upload className="w-4 h-4" />
                        Restore JSON
                      </button>
                      <input
                        ref={restoreInputRef}
                        type="file"
                        accept="application/json"
                        onChange={handleRestoreFile}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PRODUCTS & PRICING MANAGER */}
              {activeTab === 'products' && (
                <div className="space-y-6">
                  {/* Bulk Price Updater */}
                  <form
                    onSubmit={handleBulkPriceUpdate}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-end gap-3"
                  >
                    <div className="flex-1 min-w-[160px]">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Bulk Price Category</label>
                      <select
                        value={bulkCategory}
                        onChange={(e) => setBulkCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="ALL">All Categories</option>
                        {overview.categories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex-1 min-w-[140px]">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
                      <select
                        value={bulkBrand}
                        onChange={(e) => setBulkBrand(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="ALL">All Brands</option>
                        {overview.brands.map((b) => (
                          <option key={b.id} value={b.name}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-32">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Mode</label>
                      <select
                        value={bulkMode}
                        onChange={(e) => setBulkMode(e.target.value as 'percent' | 'fixed')}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="percent">Percent (%)</option>
                        <option value="fixed">Fixed (PKR)</option>
                      </select>
                    </div>
                    <div className="w-36">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Adjust (+ / -)</label>
                      <input
                        type="number"
                        step="any"
                        value={bulkValue}
                        onChange={(e) => setBulkValue(e.target.value)}
                        placeholder="+5 or -2000"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
                    >
                      Apply Bulk Price Update
                    </button>
                  </form>

                  {/* Toolbar & Table */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <input
                        type="text"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search products by title, SKU, brand, category..."
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs w-full sm:w-80"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            id: '',
                            sku: `ALM-${Date.now().toString().slice(-5)}`,
                            title: '',
                            slug: '',
                            category: overview.categories[0]?.name || 'Air Conditioners',
                            subcategory: '',
                            brand: overview.brands[0]?.name || 'Haier',
                            regularPrice: 100000,
                            salePrice: 90000,
                            discountPercent: 10,
                            callForPrice: false,
                            stockStatus: 'In Stock',
                            variants: [],
                            specifications: { Warranty: 'Official Brand Warranty' },
                            images: [],
                            videoUrl: '',
                            rating: 4.8,
                            badges: ['New'],
                            installmentEligible: true,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D32F2F] text-white text-xs font-semibold shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        Add New Product
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="p-3">SKU / Title</th>
                            <th className="p-3">Category &amp; Brand</th>
                            <th className="p-3">Regular Price</th>
                            <th className="p-3">Sale Price</th>
                            <th className="p-3">Stock</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredProducts.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50">
                              <td className="p-3 max-w-xs">
                                <div className="font-semibold text-slate-900 truncate">{p.title}</div>
                                <div className="font-mono text-[11px] text-slate-500">{p.sku}</div>
                              </td>
                              <td className="p-3 text-slate-600">
                                <div>{p.category}</div>
                                <div className="text-[11px] text-slate-400">{p.brand}</div>
                              </td>
                              <td className="p-3 font-mono text-slate-500 tabular-nums">{formatPkr(p.regularPrice)}</td>
                              <td className="p-3 font-mono font-bold text-[#D32F2F] tabular-nums">
                                {p.callForPrice ? 'Call for Price' : formatPkr(p.salePrice)}
                              </td>
                              <td className="p-3">
                                <span
                                  className={`font-semibold ${
                                    p.stockStatus === 'In Stock' ? 'text-[#16A34A]' : 'text-[#D32F2F]'
                                  }`}
                                >
                                  {p.stockStatus}
                                </span>
                              </td>
                              <td className="p-3 text-right space-x-2 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setEditingProduct(p)}
                                  className="px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold inline-flex items-center gap-1"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(p.id)}
                                  className="px-2.5 py-1.5 rounded bg-red-50 hover:bg-red-100 text-[#D32F2F] font-semibold inline-flex items-center gap-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: CATEGORIES & BRANDS MANAGER (Modern 4-Column Visual Grid matching Reference 2) */}
              {activeTab === 'categories' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="font-display font-extrabold text-2xl text-slate-900">Categories</h1>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Here are the categories you are selling ({overview.categories.length}). Manage them anytime easily.
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          downloadCsvFile(
                            'almumtaz-categories.csv',
                            ['ID', 'Category Name', 'Promo Badge', 'Subcategories Count', 'Subcategories'],
                            overview.categories.map((c) => [
                              c.id,
                              c.name,
                              c.promoBadge || '',
                              c.subcategories.length,
                              c.subcategories.join(' | '),
                            ])
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#3B5BFF] text-slate-700 text-xs font-semibold shadow-xs transition-colors"
                      >
                        <Download className="w-4 h-4 text-[#3B5BFF]" />
                        <span>Export List</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddCatForm((v) => !v)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3B5BFF] hover:bg-[#2442D8] text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add New Category</span>
                      </button>
                    </div>
                  </div>

                  {/* Search Categories Bar */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-xs">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={categorySearch}
                        onChange={(e) => setCategorySearch(e.target.value)}
                        placeholder="Search categories or subcategories..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#3B5BFF] text-sm focus:outline-none"
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-500">
                      Showing {filteredCategories.length} of {overview.categories.length} departments
                    </span>
                  </div>

                  {/* Collapsible Add Category Drawer Card */}
                  {showAddCatForm && (
                    <form
                      onSubmit={async (e) => {
                        await handleAddCategory(e);
                        setShowAddCatForm(false);
                      }}
                      className="bg-white rounded-2xl border border-[#3B5BFF]/30 p-5 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
                    >
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Category Name *</label>
                        <input
                          type="text"
                          required
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                          placeholder="e.g. Solar Inverters"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Promo Badge</label>
                        <input
                          type="text"
                          value={newCatBadge}
                          onChange={(e) => setNewCatBadge(e.target.value)}
                          placeholder="Hot, New, Top Seller"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Subcategories (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={newCatSubs}
                          onChange={(e) => setNewCatSubs(e.target.value)}
                          placeholder="Hybrid 5kW, On-Grid 10kW"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-[#3B5BFF] hover:bg-[#2442D8] text-white text-xs font-semibold"
                      >
                        Create Category
                      </button>
                    </form>
                  )}

                  {/* 4-Column Visual Category Grid (Directly honoring Reference 2!) */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {filteredCategories.map((cat) => {
                        const photo = resolveCategoryPhoto(cat.name);
                        const skuCount = overview.products.filter((p) => p.category === cat.name).length;
                        return (
                          <div
                            key={cat.id}
                            className="group rounded-2xl border border-slate-200/80 hover:border-[#3B5BFF]/40 bg-white overflow-hidden transition-all hover:shadow-md flex flex-col"
                          >
                            <div className="relative aspect-[4/3] bg-[#F4F6FB] overflow-hidden flex items-center justify-center">
                              {photo ? (
                                <img
                                  src={photo}
                                  alt={cat.name}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-slate-200 flex items-center justify-center text-[#3B5BFF]">
                                  <CategoryIcon name={cat.icon} className="w-7 h-7" />
                                </div>
                              )}
                              <button
                                type="button"
                                title="Delete category"
                                onClick={async () => {
                                  await adminFetch(`/api/almumtaz/admin/categories/${encodeURIComponent(cat.id)}`, {
                                    method: 'DELETE',
                                  });
                                  await loadOverview();
                                  await refreshStore();
                                }}
                                className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-white/95 hover:bg-rose-50 text-slate-400 hover:text-rose-600 shadow-xs flex items-center justify-center transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="p-4 space-y-1">
                              <div className="font-display font-bold text-sm text-slate-900 truncate">
                                {cat.name}
                              </div>
                              <div className="text-xs text-slate-500 flex items-center justify-between">
                                <span>{cat.subcategories.length} sub-categories</span>
                                <span className="font-mono font-semibold text-[#3B5BFF]">{skuCount} SKUs</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Official Brands Panel */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h2 className="font-display font-bold text-base text-slate-900">
                        Official Brands ({overview.brands.length})
                      </h2>
                      <form onSubmit={handleAddBrand} className="flex gap-2 w-full sm:w-auto">
                        <input
                          type="text"
                          required
                          value={newBrandName}
                          onChange={(e) => setNewBrandName(e.target.value)}
                          placeholder="Add Brand Name (e.g., Gree, Samsung)"
                          className="flex-1 sm:w-64 px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-[#3B5BFF] hover:bg-[#2442D8] text-white text-xs font-semibold shrink-0"
                        >
                          Add Brand
                        </button>
                      </form>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                      {overview.brands.map((brand) => (
                        <div
                          key={brand.id}
                          className="px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-slate-800 truncate">{brand.name}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminFetch(`/api/almumtaz/admin/brands/${encodeURIComponent(brand.id)}`, {
                                method: 'DELETE',
                              });
                              await loadOverview();
                              await refreshStore();
                            }}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: STOREFRONT UI, BANNERS, VIDEOS & CMS EDITOR */}
              {activeTab === 'cms' && settingsDraft && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display font-bold text-base text-slate-900">Global Storefront &amp; Installment Settings</h2>
                      <button
                        type="button"
                        onClick={handleSaveSettings}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                      >
                        <Save className="w-4 h-4" />
                        Save All CMS Changes
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="md:col-span-2">
                        <label className="block font-semibold text-slate-700 mb-1">Top Scrolling Currency Ticker Text</label>
                        <textarea
                          rows={2}
                          value={settingsDraft.tickerText}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, tickerText: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Helpline Display Number</label>
                        <input
                          type="text"
                          value={settingsDraft.helplineDisplay}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, helplineDisplay: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Support Email</label>
                        <input
                          type="email"
                          value={settingsDraft.supportEmail}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, supportEmail: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Min. Installment Down Payment (%)</label>
                        <input
                          type="number"
                          min={25}
                          max={70}
                          value={settingsDraft.minDownPaymentPercent}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, minDownPaymentPercent: Number(e.target.value) || 25 })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Monthly Installment Markup Rate (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={settingsDraft.monthlyMarkupRatePercent}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, monthlyMarkupRatePercent: Number(e.target.value) || 2.5 })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block font-semibold text-slate-700 mb-1">Head Office Address</label>
                        <input
                          type="text"
                          value={settingsDraft.headOfficeAddress}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, headOfficeAddress: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300"
                        />
                      </div>
                    </div>

                    {/* Hero Carousel Slides Editor */}
                    <div className="pt-4 border-t border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-slate-900">Hero Promotional Slides</h3>
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsDraft({
                              ...settingsDraft,
                              heroSlides: [
                                ...settingsDraft.heroSlides,
                                {
                                  id: `slide-${Date.now()}`,
                                  kicker: 'New Campaign',
                                  title: 'Special Seasonal Appliance Offer',
                                  subtitle: 'Genuine warranties across 50+ branches.',
                                  ctaText: 'Shop Now',
                                  ctaLink: '/shop',
                                  accentColor: '#D32F2F',
                                  visualCategory: 'Air Conditioners',
                                  badgeText: 'SALE LIVE',
                                },
                              ],
                            })
                          }
                          className="text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          + Add Slide
                        </button>
                      </div>
                      {settingsDraft.heroSlides.map((slide, idx) => (
                        <div key={slide.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => {
                              const next = [...settingsDraft.heroSlides];
                              next[idx] = { ...slide, title: e.target.value };
                              setSettingsDraft({ ...settingsDraft, heroSlides: next });
                            }}
                            placeholder="Slide Headline"
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white md:col-span-2 font-semibold"
                          />
                          <input
                            type="text"
                            value={slide.badgeText}
                            onChange={(e) => {
                              const next = [...settingsDraft.heroSlides];
                              next[idx] = { ...slide, badgeText: e.target.value };
                              setSettingsDraft({ ...settingsDraft, heroSlides: next });
                            }}
                            placeholder="Badge (11.11 SALE)"
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                          />
                          <input
                            type="text"
                            value={slide.subtitle}
                            onChange={(e) => {
                              const next = [...settingsDraft.heroSlides];
                              next[idx] = { ...slide, subtitle: e.target.value };
                              setSettingsDraft({ ...settingsDraft, heroSlides: next });
                            }}
                            placeholder="Slide Subtitle"
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white md:col-span-2"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setSettingsDraft({
                                ...settingsDraft,
                                heroSlides: settingsDraft.heroSlides.filter((s) => s.id !== slide.id),
                              })
                            }
                            className="px-3 py-2 rounded-lg bg-red-50 text-[#D32F2F] font-semibold"
                          >
                            Remove Slide
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* YouTube Video Gallery Editor */}
                    <div className="pt-4 border-t border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-slate-900">Homepage YouTube Video Gallery</h3>
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsDraft({
                              ...settingsDraft,
                              videos: [
                                ...settingsDraft.videos,
                                {
                                  id: `vid-${Date.now()}`,
                                  title: 'New Al Mumtaz Showcase Video',
                                  youtubeUrl: 'https://www.youtube.com/watch?v=ciwfyLQCNtY',
                                  youtubeId: 'ciwfyLQCNtY',
                                  duration: '02:30',
                                  category: 'Showcase',
                                },
                              ],
                            })
                          }
                          className="text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          + Add YouTube Video
                        </button>
                      </div>
                      {settingsDraft.videos.map((v, idx) => (
                        <div key={v.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-2 text-xs">
                          <input
                            type="text"
                            value={v.title}
                            onChange={(e) => {
                              const next = [...settingsDraft.videos];
                              next[idx] = { ...v, title: e.target.value };
                              setSettingsDraft({ ...settingsDraft, videos: next });
                            }}
                            className="md:col-span-5 px-3 py-2 rounded-lg border border-slate-300 bg-white"
                          />
                          <input
                            type="url"
                            value={v.youtubeUrl}
                            onChange={(e) => {
                              const url = e.target.value;
                              const next = [...settingsDraft.videos];
                              next[idx] = { ...v, youtubeUrl: url, youtubeId: extractYoutubeId(url) || v.youtubeId };
                              setSettingsDraft({ ...settingsDraft, videos: next });
                            }}
                            className="md:col-span-5 px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setSettingsDraft({
                                ...settingsDraft,
                                videos: settingsDraft.videos.filter((x) => x.id !== v.id),
                              })
                            }
                            className="md:col-span-2 px-3 py-2 rounded-lg bg-red-50 text-[#D32F2F] font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Policy Pages Editor */}
                    <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {(
                        [
                          ['aboutUs', 'About Us Content'],
                          ['deliveryInfo', 'Delivery Information'],
                          ['returnRefundPolicy', 'Return & Refund Policy'],
                          ['termsConditions', 'Terms & Conditions'],
                          ['privacyPolicy', 'Privacy Policy'],
                          ['careers', 'Careers Page Content'],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="block font-semibold text-slate-700 mb-1">{label}</label>
                          <textarea
                            rows={3}
                            value={settingsDraft.policies[field]}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                policies: { ...settingsDraft.policies, [field]: e.target.value },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-slate-300"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: BRANCHES & MANAGERS DIRECTORY CMS */}
              {activeTab === 'branches' && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <input
                      type="text"
                      value={branchSearch}
                      onChange={(e) => setBranchSearch(e.target.value)}
                      placeholder="Filter 35+ branches by city, manager, or name..."
                      className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs w-full sm:w-80"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingBranch({
                          id: '',
                          branchName: '',
                          city: 'Lahore',
                          managerName: '',
                          managerPhone: '',
                          whatsappNumber: '',
                          address: '',
                          timings: 'Mon – Sun: 10:00 AM – 10:00 PM',
                          googleMapsEmbedUrl: '',
                          googleMapsDirectUrl: '',
                          lat: 31.5204,
                          lng: 74.3587,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D32F2F] text-white text-xs font-semibold shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Add Branch
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="p-3">Branch &amp; City</th>
                          <th className="p-3">Manager &amp; Phone</th>
                          <th className="p-3">Address</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredBranches.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="p-3">
                              <div className="font-semibold text-slate-900">{b.branchName}</div>
                              <div className="text-[11px] text-[#D32F2F] font-semibold">{b.city}</div>
                            </td>
                            <td className="p-3">
                              <div className="font-medium text-slate-800">{b.managerName}</div>
                              <div className="font-mono text-[11px] text-slate-500">{b.managerPhone}</div>
                            </td>
                            <td className="p-3 text-slate-600 max-w-xs truncate">{b.address}</td>
                            <td className="p-3 text-right space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setEditingBranch(b)}
                                className="px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminFetch(`/api/almumtaz/admin/branches/${encodeURIComponent(b.id)}`, { method: 'DELETE' });
                                  await loadOverview();
                                  await refreshStore();
                                }}
                                className="px-2.5 py-1.5 rounded bg-red-50 text-[#D32F2F] font-semibold"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 6: CASH / COD ORDERS */}
              {activeTab === 'orders' && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="p-4 border-b border-slate-200 font-display font-bold text-sm text-slate-900">
                    Customer Cash / COD Orders ({overview.orders.length})
                  </div>
                  {overview.orders.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">No cash/COD orders placed yet.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="p-3">Order ID</th>
                            <th className="p-3">Customer &amp; WhatsApp</th>
                            <th className="p-3">Items</th>
                            <th className="p-3">Total (PKR)</th>
                            <th className="p-3">OTP</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {overview.orders.map((ord) => (
                            <tr key={ord.orderId}>
                              <td className="p-3 font-mono font-bold text-slate-900">{ord.orderId}</td>
                              <td className="p-3">
                                <div className="font-semibold text-slate-900">{ord.customerName}</div>
                                <div className="font-mono text-[11px] text-slate-500">+{ord.customerPhone} · {ord.city}</div>
                              </td>
                              <td className="p-3 max-w-xs">
                                {ord.items.map((it, i) => (
                                  <div key={i} className="truncate">{it.title} ×{it.quantity}</div>
                                ))}
                              </td>
                              <td className="p-3 font-mono font-bold text-[#3B5BFF] tabular-nums">
                                <div>{formatPkr(ord.totalAmount)}</div>
                                {ord.couponCode && (ord.discountAmount || 0) > 0 && (
                                  <div className="text-[10px] font-semibold text-emerald-600">
                                    {ord.couponCode} (-{formatPkr(ord.discountAmount || 0)})
                                  </div>
                                )}
                              </td>
                              <td className="p-3">
                                <span className={ord.otpVerified ? 'text-[#16A34A] font-bold' : 'text-amber-600 font-semibold'}>
                                  {ord.otpVerified ? 'Verified' : 'Pending'}
                                </span>
                              </td>
                              <td className="p-3">
                                <select
                                  value={ord.orderStatus}
                                  onChange={(e) =>
                                    void handleOrderStatus(ord.orderId, e.target.value as OrderRecord['orderStatus'])
                                  }
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                                >
                                  {['PENDING_OTP', 'VERIFIED', 'CONFIRMED', 'DISPATCHED', 'Delivered', 'CANCELLED'].map(
                                    (st) => (
                                      <option key={st} value={st}>{st}</option>
                                    )
                                  )}
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: INSTALLMENTS LEDGER & PAYMENT RECEIPTS */}
              {activeTab === 'installments' && (
                <div className="space-y-6">
                  {/* Railway Bot Schedule Info Banner */}
                  <div className="bg-[#0F172A] text-white rounded-2xl p-5 flex items-start gap-3">
                    <BellRing className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h2 className="font-display font-bold text-sm">
                        Scheduled Messages Handled by Railway WhatsApp Bot
                      </h2>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Installment reminder schedules and automated customer notifications are managed directly by your connected Railway WhatsApp bot.
                      </p>
                    </div>
                  </div>

                  {/* Installment Applications & Active Ledgers */}
                  <div className="space-y-4">
                    {overview.installments.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                        No installment applications submitted yet.
                      </div>
                    ) : (
                      overview.installments.map((plan) => {
                        const isOpen = expandedPlan === plan.installmentId;
                        return (
                          <div key={plan.installmentId} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                            <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                              <div className="space-y-1">
                                <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                                  <span className="font-mono font-bold text-[#2563EB]">{plan.installmentId}</span>
                                  <span>·</span>
                                  <span className="font-semibold text-slate-900">{plan.applicantName}</span>
                                  <span>·</span>
                                  <span className="font-mono">+{plan.customerPhone}</span>
                                  <span>·</span>
                                  <span>CNIC: {plan.cnic}</span>
                                </div>
                                <div className="font-display font-bold text-base text-slate-900">{plan.productName}</div>
                                <div className="text-xs text-slate-600">
                                  Down: <strong>{formatPkr(plan.downPaymentAmount)}</strong> · EMI:{' '}
                                  <strong className="text-[#2563EB]">{formatPkr(plan.monthlyEMI)}/mo × {plan.tenureMonths}m</strong> · Remaining:{' '}
                                  <strong className="text-[#D32F2F]">{formatPkr(plan.remainingBalance)}</strong> · Guarantor: {plan.guarantorName} ({plan.guarantorPhone})
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <span
                                  className={`px-2.5 py-1 rounded text-xs font-bold ${
                                    plan.approvalStatus === 'APPROVED_ACTIVE'
                                      ? 'bg-emerald-50 text-[#16A34A]'
                                      : plan.approvalStatus === 'COMPLETED'
                                      ? 'bg-blue-50 text-[#2563EB]'
                                      : 'bg-amber-50 text-amber-800'
                                  }`}
                                >
                                  {plan.approvalStatus.replace(/_/g, ' ')}
                                </span>

                                {(plan.approvalStatus === 'PENDING_REVIEW' || plan.approvalStatus === 'PENDING_OTP') && (
                                  <button
                                    type="button"
                                    onClick={() => void handleApproveInstallment(plan.installmentId)}
                                    className="px-3.5 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold"
                                  >
                                    Approve &amp; Activate Plan
                                  </button>
                                )}

                                {plan.schedule.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => setExpandedPlan(isOpen ? null : plan.installmentId)}
                                    className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
                                  >
                                    {isOpen ? 'Hide Schedule' : `Manage Schedule (${plan.schedule.length}m)`}
                                  </button>
                                )}
                              </div>
                            </div>

                            {isOpen && plan.schedule.length > 0 && (
                              <div className="border-t border-slate-200 bg-slate-50 p-4 overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                  <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                      <th className="py-2 pr-3">Month</th>
                                      <th className="py-2 pr-3">Due Date (1st)</th>
                                      <th className="py-2 pr-3">Amount</th>
                                      <th className="py-2 pr-3">Status</th>
                                      <th className="py-2 pr-3">Receipt #</th>
                                      <th className="py-2 text-right">Action</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-200">
                                    {plan.schedule.map((row) => (
                                      <tr key={row.monthNumber} className="bg-white">
                                        <td className="py-2.5 px-2 font-semibold">Installment #{row.monthNumber}</td>
                                        <td className="py-2.5 pr-3 font-mono">{row.dueDate}</td>
                                        <td className="py-2.5 pr-3 font-mono font-bold tabular-nums">{formatPkr(row.amount)}</td>
                                        <td className="py-2.5 pr-3 font-bold">
                                          <span
                                            className={
                                              row.status === 'PAID'
                                                ? 'text-[#16A34A]'
                                                : row.status === 'OVERDUE'
                                                ? 'text-[#D32F2F]'
                                                : 'text-amber-600'
                                            }
                                          >
                                            {row.status}
                                          </span>
                                        </td>
                                        <td className="py-2.5 pr-3 font-mono text-slate-600">{row.receiptNumber || '—'}</td>
                                        <td className="py-2.5 px-2 text-right">
                                          {row.status === 'PAID' ? (
                                            <button
                                              type="button"
                                              onClick={() => setReceiptPreview(row.receiptImageUrl)}
                                              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
                                            >
                                              View Receipt
                                            </button>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() => void handleMarkPaidSendHdReceipt(plan.installmentId, row.monthNumber)}
                                              className="px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold"
                                            >
                                              Mark as Paid &amp; Send Receipt
                                            </button>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Reminder Logs Table */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200 font-display font-bold text-sm text-slate-900">
                      WhatsApp Installment Reminder Logs ({overview.reminderLogs.length})
                    </div>
                    {overview.reminderLogs.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">No reminders logged yet.</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                            <tr>
                              <th className="p-3">Date</th>
                              <th className="p-3">Customer</th>
                              <th className="p-3">Plan &amp; Installment #</th>
                              <th className="p-3">Amount</th>
                              <th className="p-3">Trigger</th>
                              <th className="p-3">Delivery Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {overview.reminderLogs.map((log) => (
                              <tr key={log.id}>
                                <td className="p-3 font-mono text-slate-500">
                                  {new Date(log.sentAt).toLocaleString('en-PK')}
                                </td>
                                <td className="p-3">
                                  <div className="font-semibold text-slate-900">{log.customerName}</div>
                                  <div className="font-mono text-[11px] text-slate-500">+{log.customerPhone}</div>
                                </td>
                                <td className="p-3">
                                  {log.installmentId} · #{log.monthNumber}/{log.tenureMonths}
                                </td>
                                <td className="p-3 font-mono font-bold tabular-nums">{formatPkr(log.amount)}</td>
                                <td className="p-3 font-mono">{log.triggerType}</td>
                                <td className="p-3 font-semibold">{log.deliveryStatus}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 8: WHATSAPP BOT (RAILWAY) — 8-DIGIT PAIRING CODE */}
              {activeTab === 'whatsapp' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div>
                        <h2 className="font-display font-bold text-lg text-slate-900">
                          Railway WhatsApp Relay — 8-Digit Pairing
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Live connection monitor polls Railway every 5 seconds.
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          overview.whatsapp.connected
                            ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                            : 'bg-red-50 text-[#D32F2F] border border-red-200'
                        }`}
                      >
                        {overview.whatsapp.connected ? 'Connected' : overview.whatsapp.state.toUpperCase()}
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="font-semibold text-slate-900">Relay Diagnostics</div>
                      <div className="text-slate-600">{overview.whatsapp.message}</div>
                      {overview.whatsapp.linkedNumber && (
                        <div className="font-mono text-[#16A34A] font-bold">
                          Linked Business Number: +{overview.whatsapp.linkedNumber}
                        </div>
                      )}
                    </div>

                    <form onSubmit={handleRequestPairingCode} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Business WhatsApp Phone Number (with Country Code)
                        </label>
                        <input
                          type="tel"
                          required
                          value={pairPhone}
                          onChange={(e) => setPairPhone(e.target.value)}
                          placeholder="923299931199"
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-sm focus:border-[#16A34A] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={waBusy}
                        className="w-full py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
                      >
                        {waBusy ? 'Requesting Pairing Code...' : 'Request 8-Digit Pairing Code'}
                      </button>
                    </form>

                    {pairingCode && (
                      <div className="p-5 rounded-2xl bg-[#0F172A] text-white space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-emerald-300">
                            Enter this 8-Digit Code in WhatsApp → Linked Devices
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard.writeText(pairingCode.replace(/-/g, ''));
                              flash('ok', '8-digit pairing code copied.');
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-slate-800 px-2.5 py-1 rounded-md"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </button>
                        </div>
                        <div className="flex items-center justify-center gap-2 flex-wrap">
                          {pairingCode
                            .replace(/-/g, '')
                            .split('')
                            .map((ch, i) => (
                              <span
                                key={i}
                                className="w-11 h-12 rounded-xl bg-slate-800 border border-emerald-400/50 font-mono font-extrabold text-xl flex items-center justify-center text-[#4ADE80]"
                              >
                                {ch}
                              </span>
                            ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={waBusy}
                        onClick={handleSyncCatalogNow}
                        className="px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
                      >
                        Sync Catalog Now
                      </button>
                      <button
                        type="button"
                        disabled={waBusy}
                        onClick={handleDisconnectWhatsApp}
                        className="px-4 py-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#D32F2F] text-xs font-semibold"
                      >
                        Disconnect WhatsApp
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#0F172A] text-white rounded-2xl p-6 space-y-4">
                    <h3 className="font-display font-bold text-base">How to Link WhatsApp in 30 Seconds</h3>
                    <ol className="space-y-3 text-xs text-slate-300 list-decimal pl-4 leading-relaxed">
                      <li>Configure <span className="font-mono text-white">RAILWAY_WHATSAPP_URL</span> and <span className="font-mono text-white">WHATSAPP_API_SECRET</span> in your server environment variables.</li>
                      <li>Enter your business WhatsApp number (<span className="font-mono text-white">923XXXXXXXXX</span>) and click <strong>Request 8-Digit Pairing Code</strong>.</li>
                      <li>Open WhatsApp on your phone → <strong>Settings → Linked Devices → Link a Device → Link with phone number instead</strong>.</li>
                      <li>Enter the 8-digit code shown here. Once linked, live catalog menus, order verification, and scheduled payment messages run automatically via your Railway WhatsApp bot.</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* TAB 9: PROMOTIONS & COUPON CODES */}
              {activeTab === 'coupons' && (
                <AdminCouponsTab
                  coupons={overview.coupons || []}
                  onSaveCoupon={handleSaveCoupon}
                  onDeleteCoupon={handleDeleteCoupon}
                  onExportCsv={() =>
                    downloadCsvFile(
                      'almumtaz-coupons.csv',
                      ['Code', 'Title', 'Type', 'Value', 'Min Order', 'Used', 'Limit', 'Expires At', 'Active'],
                      (overview.coupons || []).map((c) => [
                        c.code,
                        c.title,
                        c.discountType,
                        c.discountValue,
                        c.minOrderAmount,
                        c.usedCount,
                        c.usageLimit,
                        c.expiresAt,
                        c.active ? 'Yes' : 'No',
                      ])
                    )
                  }
                />
              )}

              {/* TAB 10: CUSTOMER CONTACT US MESSAGE CENTER */}
              {activeTab === 'messages' && (
                <AdminMessagesTab
                  messages={overview.contactMessages || []}
                  onUpdateMessage={handleUpdateMessage}
                  onDeleteMessage={handleDeleteMessage}
                  onExportCsv={() =>
                    downloadCsvFile(
                      'almumtaz-contact-messages.csv',
                      ['ID', 'Customer Name', 'Phone', 'City', 'Subject', 'Message', 'Status', 'Created At'],
                      (overview.contactMessages || []).map((m) => [
                        m.id,
                        m.customerName,
                        `+${m.customerPhone}`,
                        m.city,
                        m.subject,
                        m.message,
                        m.status,
                        m.createdAt,
                      ])
                    )
                  }
                />
              )}

              {/* TAB 11: CAREER FORMS (HR APPLICATIONS) */}
              {activeTab === 'careers' && (
                <AdminCareersTab
                  applications={overview.careerApplications || []}
                  onUpdateApplication={handleUpdateCareer}
                  onDeleteApplication={handleDeleteCareer}
                  onExportCsv={() =>
                    downloadCsvFile(
                      'almumtaz-career-forms.csv',
                      ['ID', 'Name', 'Mobile / WhatsApp', 'Gmail', 'Education', 'Age', 'Address', 'City', 'Experience', 'Status', 'Submitted At'],
                      (overview.careerApplications || []).map((a) => [
                        a.id,
                        a.fullName,
                        `+${a.phone}`,
                        a.gmail,
                        a.education,
                        a.age,
                        a.address,
                        a.city,
                        a.experience,
                        a.status,
                        a.createdAt,
                      ])
                    )
                  }
                />
              )}

              {/* TAB 12: CUSTOMERS CRM DIRECTORY */}
              {activeTab === 'customers' && (
                <AdminCustomersTab
                  orders={overview.orders}
                  installments={overview.installments}
                  messages={overview.contactMessages || []}
                  onExportCsv={(rows: CustomerSummary[]) =>
                    downloadCsvFile(
                      'almumtaz-customers-crm.csv',
                      ['Name', 'Phone', 'City', 'Orders', 'Installments', 'Messages', 'Total Value PKR'],
                      rows.map((r) => [
                        r.name,
                        `+${r.phone}`,
                        r.city,
                        r.ordersCount,
                        r.installmentsCount,
                        r.messagesCount,
                        r.totalSpentPkr,
                      ])
                    )
                  }
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Product Edit / Create Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                {editingProduct.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setEditingProduct(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.title}
                  onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Model / SKU</label>
                <input
                  type="text"
                  value={editingProduct.sku}
                  onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Brand</label>
                <input
                  type="text"
                  value={editingProduct.brand}
                  onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  {(overview?.categories || []).map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subcategory</label>
                <input
                  type="text"
                  value={editingProduct.subcategory}
                  onChange={(e) => setEditingProduct({ ...editingProduct, subcategory: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Regular Price (PKR)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.regularPrice}
                  onChange={(e) => setEditingProduct({ ...editingProduct, regularPrice: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sale Price (PKR)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.salePrice}
                  onChange={(e) => setEditingProduct({ ...editingProduct, salePrice: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Stock Status</label>
                <select
                  value={editingProduct.stockStatus}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      stockStatus: e.target.value === 'Sold Out' ? 'Sold Out' : 'In Stock',
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Sold Out">Sold Out</option>
                </select>
              </div>
              <div className="flex items-center gap-4 pt-5">
                <label className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingProduct.callForPrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, callForPrice: e.target.checked })}
                  />
                  Call for Price
                </label>
                <label className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingProduct.installmentEligible}
                    onChange={(e) => setEditingProduct({ ...editingProduct, installmentEligible: e.target.checked })}
                  />
                  Installment Eligible
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Product Image URL (Optional HTTPS)</label>
                <input
                  type="url"
                  value={editingProduct.images[0] || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      images: e.target.value.trim() ? [e.target.value.trim()] : [],
                    })
                  }
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-[#D32F2F] text-white text-xs font-semibold">
                Save &amp; Sync Catalog
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Branch Edit / Create Modal */}
      {editingBranch && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveBranch}
            className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                {editingBranch.id ? 'Edit Branch Showroom' : 'Add New Branch Showroom'}
              </h2>
              <button type="button" onClick={() => setEditingBranch(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Branch Name *</label>
                <input
                  type="text"
                  required
                  value={editingBranch.branchName}
                  onChange={(e) => setEditingBranch({ ...editingBranch, branchName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={editingBranch.city}
                  onChange={(e) => setEditingBranch({ ...editingBranch, city: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Manager Name</label>
                <input
                  type="text"
                  value={editingBranch.managerName}
                  onChange={(e) => setEditingBranch({ ...editingBranch, managerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Manager Call / WhatsApp Phone</label>
                <input
                  type="tel"
                  value={editingBranch.managerPhone}
                  onChange={(e) => setEditingBranch({ ...editingBranch, managerPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Full Address *</label>
                <textarea
                  rows={2}
                  required
                  value={editingBranch.address}
                  onChange={(e) => setEditingBranch({ ...editingBranch, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingBranch(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-[#D32F2F] text-white text-xs font-semibold">
                Save Branch
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment Receipt Preview Modal */}
      {receiptPreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#0F172A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
                <span>Official Payment Receipt</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={receiptPreview}
                  download
                  className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                >
                  Download PNG
                </a>
                <button type="button" onClick={() => setReceiptPreview(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex justify-center">
              <img src={receiptPreview} alt="Official Payment Receipt" className="max-w-full h-auto rounded-lg shadow" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
