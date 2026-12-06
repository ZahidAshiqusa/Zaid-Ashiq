import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Download,
  Edit3,
  Percent,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { Coupon } from '../../types';
import { formatPkr } from '../../utils/format';

interface AdminCouponsTabProps {
  coupons: Coupon[];
  onSaveCoupon: (coupon: Partial<Coupon>) => Promise<void>;
  onDeleteCoupon: (id: string) => Promise<void>;
  onExportCsv: () => void;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getTimeLeftLabel(iso: string): { label: string; expired: boolean } {
  const diff = new Date(iso).getTime() - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return { label: 'Expired', expired: true };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  if (days > 0) return { label: `${days}d ${hours}h left`, expired: false };
  return { label: `${hours}h ${mins}m left`, expired: false };
}

export const AdminCouponsTab: React.FC<AdminCouponsTabProps> = ({
  coupons,
  onSaveCoupon,
  onDeleteCoupon,
  onExportCsv,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'ACTIVE' | 'EXPIRED'>('ALL');

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [form, setForm] = useState<{
    id?: string;
    code: string;
    title: string;
    discountType: 'PERCENT' | 'FIXED';
    discountValue: number;
    minOrderAmount: number;
    maxDiscountAmount: number;
    usageLimit: number;
    expiresAtLocal: string;
    active: boolean;
    showOnStorefront: boolean;
  }>(() => ({
    code: '',
    title: '',
    discountType: 'PERCENT',
    discountValue: 10,
    minOrderAmount: 25000,
    maxDiscountAmount: 15000,
    usageLimit: 200,
    expiresAtLocal: toDatetimeLocalValue(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()),
    active: true,
    showOnStorefront: true,
  }));

  const openCreateModal = () => {
    setForm({
      code: '',
      title: '',
      discountType: 'PERCENT',
      discountValue: 10,
      minOrderAmount: 25000,
      maxDiscountAmount: 15000,
      usageLimit: 200,
      expiresAtLocal: toDatetimeLocalValue(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()),
      active: true,
      showOnStorefront: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (cpn: Coupon) => {
    setForm({
      id: cpn.id,
      code: cpn.code,
      title: cpn.title,
      discountType: cpn.discountType,
      discountValue: cpn.discountValue,
      minOrderAmount: cpn.minOrderAmount,
      maxDiscountAmount: cpn.maxDiscountAmount,
      usageLimit: cpn.usageLimit,
      expiresAtLocal: toDatetimeLocalValue(cpn.expiresAt),
      active: cpn.active,
      showOnStorefront: cpn.showOnStorefront,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const isoExpiry = new Date(form.expiresAtLocal).toISOString();
      await onSaveCoupon({
        id: form.id,
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue) || 0,
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscountAmount: form.discountType === 'PERCENT' ? Number(form.maxDiscountAmount) || 0 : Number(form.discountValue) || 0,
        usageLimit: Number(form.usageLimit) || 0,
        expiresAt: isoExpiry,
        active: form.active,
        showOnStorefront: form.showOnStorefront,
      });
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const filteredCoupons = useMemo(() => {
    return coupons.filter((c) => {
      const isExpired = new Date(c.expiresAt).getTime() <= nowMs;
      if (filterMode === 'ACTIVE') return c.active && !isExpired;
      if (filterMode === 'EXPIRED') return isExpired || !c.active;
      return true;
    });
  }, [coupons, filterMode, nowMs]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const applyQuickExpiryPreset = (hoursFromNow: number) => {
    setForm((prev) => ({
      ...prev,
      expiresAtLocal: toDatetimeLocalValue(new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString()),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900">Promotions &amp; Coupon Codes</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create fixed PKR or percentage (%) discount codes with exact expiry date &amp; time.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#3B5BFF] text-slate-700 text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-4 h-4 text-[#3B5BFF]" />
            <span>Export List</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3B5BFF] hover:bg-[#2442D8] text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Coupon</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'ACTIVE', 'EXPIRED'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setFilterMode(m)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              filterMode === m
                ? 'bg-[#3B5BFF] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {m === 'ALL' ? `All Coupons (${coupons.length})` : m === 'ACTIVE' ? 'Live & Active' : 'Paused / Expired'}
          </button>
        ))}
      </div>

      {/* Coupon Cards Grid */}
      {filteredCoupons.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-2">
          <Tag className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-display font-bold text-slate-800">No coupons in this view</p>
          <p className="text-xs text-slate-500">Create your first percentage or fixed PKR coupon code above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCoupons.map((cpn) => {
            const expiryInfo = getTimeLeftLabel(cpn.expiresAt);
            const usagePct =
              cpn.usageLimit > 0 ? Math.min(100, Math.round((cpn.usedCount / cpn.usageLimit) * 100)) : 0;

            return (
              <div
                key={cpn.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => copyCode(cpn.code)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EEF2FF] hover:bg-[#3B5BFF] text-[#3B5BFF] hover:text-white font-mono font-extrabold text-sm tracking-wider transition-colors"
                    >
                      <span>{cpn.code}</span>
                      {copiedCode === cpn.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <div className="flex items-center gap-1.5">
                      {cpn.showOnStorefront && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                          <Sparkles className="w-3 h-3" />
                          Featured
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          expiryInfo.expired
                            ? 'bg-slate-100 text-slate-500 border-slate-200'
                            : cpn.active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {expiryInfo.expired ? 'Expired' : cpn.active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="font-display font-extrabold text-2xl text-slate-900 tabular-nums">
                      {cpn.discountType === 'PERCENT'
                        ? `${cpn.discountValue}% OFF`
                        : `${formatPkr(cpn.discountValue)} OFF`}
                    </div>
                    <div className="text-xs font-medium text-slate-600 mt-0.5">{cpn.title}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-[#F8FAFC] p-3 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Min. Order</span>
                      <span className="font-mono font-bold text-slate-800">
                        {cpn.minOrderAmount > 0 ? formatPkr(cpn.minOrderAmount) : 'No Minimum'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        {cpn.discountType === 'PERCENT' ? 'Max Discount Cap' : 'Discount Type'}
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        {cpn.discountType === 'PERCENT'
                          ? cpn.maxDiscountAmount > 0
                            ? formatPkr(cpn.maxDiscountAmount)
                            : 'No Cap'
                          : 'Fixed PKR'}
                      </span>
                    </div>
                  </div>

                  {/* Expiry & Usage Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-[#3B5BFF]" />
                        <span>{expiryInfo.label}</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        Ends {new Date(cpn.expiresAt).toLocaleString()}
                      </span>
                    </div>
                    {cpn.usageLimit > 0 && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                          <span>Redemptions</span>
                          <span>
                            {cpn.usedCount} / {cpn.usageLimit}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3B5BFF] rounded-full"
                            style={{ width: `${usagePct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => void onSaveCoupon({ ...cpn, active: !cpn.active })}
                    className="text-xs font-semibold text-slate-600 hover:text-[#3B5BFF]"
                  >
                    {cpn.active ? 'Pause Coupon' : 'Activate Coupon'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(cpn)}
                      className="p-2 rounded-lg bg-[#F4F6FB] hover:bg-[#EEF2FF] text-slate-600 hover:text-[#3B5BFF]"
                      aria-label="Edit coupon"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteCoupon(cpn.id)}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                      aria-label="Delete coupon"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Coupon Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#3B5BFF] flex items-center justify-center">
                  <Percent className="w-4 h-4" />
                </span>
                <h2 className="font-display font-bold text-base text-slate-900">
                  {form.id ? `Edit Coupon ${form.code}` : 'Create New Promo Coupon'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Coupon Code *</label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })}
                    placeholder="e.g. RAMADAN15"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#3B5BFF] text-sm font-mono font-bold uppercase focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Discount Type *</label>
                  <select
                    value={form.discountType}
                    onChange={(e) =>
                      setForm({ ...form, discountType: e.target.value === 'FIXED' ? 'FIXED' : 'PERCENT' })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium focus:border-[#3B5BFF] focus:outline-none"
                  >
                    <option value="PERCENT">Percentage Discount (%)</option>
                    <option value="FIXED">Fixed Price Discount (PKR)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Campaign Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Weekend Flash Sale — 15% Off All ACs & Fridges"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#3B5BFF] text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {form.discountType === 'PERCENT' ? 'Discount % *' : 'Discount (PKR) *'}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={form.discountType === 'PERCENT' ? 90 : 500000}
                    value={form.discountValue}
                    onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] font-mono text-sm focus:border-[#3B5BFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Min Order (PKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] font-mono text-sm focus:border-[#3B5BFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {form.discountType === 'PERCENT' ? 'Max Cap (PKR)' : 'Usage Limit'}
                  </label>
                  {form.discountType === 'PERCENT' ? (
                    <input
                      type="number"
                      min={0}
                      value={form.maxDiscountAmount}
                      onChange={(e) => setForm({ ...form, maxDiscountAmount: Number(e.target.value) })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] font-mono text-sm focus:border-[#3B5BFF] focus:outline-none"
                    />
                  ) : (
                    <input
                      type="number"
                      min={0}
                      value={form.usageLimit}
                      onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] font-mono text-sm focus:border-[#3B5BFF] focus:outline-none"
                    />
                  )}
                </div>
              </div>

              {form.discountType === 'PERCENT' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Usage Limit (0 = Unlimited)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] font-mono text-sm focus:border-[#3B5BFF] focus:outline-none"
                  />
                </div>
              )}

              {/* Exact Expiry Date & Time + Quick Presets */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Expiry Date &amp; Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={form.expiresAtLocal}
                  onChange={(e) => setForm({ ...form, expiresAtLocal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#3B5BFF] text-sm font-mono focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '+24 Hours', hrs: 24 },
                    { label: '+3 Days', hrs: 72 },
                    { label: '+7 Days', hrs: 168 },
                    { label: '+30 Days', hrs: 720 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => applyQuickExpiryPreset(p.hrs)}
                      className="px-2.5 py-1 rounded-lg bg-[#F4F6FB] hover:bg-[#EEF2FF] text-slate-600 hover:text-[#3B5BFF] text-[11px] font-semibold"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="rounded border-slate-300 text-[#3B5BFF]"
                  />
                  Coupon Active Immediately
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.showOnStorefront}
                    onChange={(e) => setForm({ ...form, showOnStorefront: e.target.checked })}
                    className="rounded border-slate-300 text-[#3B5BFF]"
                  />
                  Feature on Storefront Banner &amp; Checkout
                </label>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#3B5BFF] hover:bg-[#2442D8] text-white text-xs font-semibold shadow-sm"
              >
                {saving ? 'Saving...' : 'Save Coupon'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
