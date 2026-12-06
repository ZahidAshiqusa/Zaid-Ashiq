import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Package,
  Search,
  X,
} from 'lucide-react';
import type { InstallmentRecord, OrderRecord } from '../types';
import { ScrollReveal } from '../components/ScrollReveal';
import { formatPkr } from '../utils/format';

interface TrackApiResponse {
  query: string;
  summary: {
    totalOrders: number;
    pendingOrdersCount: number;
    activeInstallmentPlans: number;
    totalRemainingBalance: number;
    nextInstallmentDue: {
      dueDate: string;
      amount: number;
      productName: string;
      installmentId: string;
      monthNumber: number;
    } | null;
  };
  orders: OrderRecord[];
  installments: InstallmentRecord[];
}

const ORDER_STEPS = ['PENDING_OTP', 'VERIFIED', 'CONFIRMED', 'DISPATCHED', 'Delivered'] as const;

export const TrackOrderPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackApiResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'installments' | 'orders'>('installments');
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);

  const runSearch = useCallback(async (qValue: string) => {
    const clean = qValue.trim();
    if (!clean) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/almumtaz/track?q=${encodeURIComponent(clean)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Tracking lookup failed.');
      setResult(json as TrackApiResponse);
      if ((json as TrackApiResponse).installments.length > 0) {
        setActiveTab('installments');
        setExpandedPlanId((json as TrackApiResponse).installments[0].installmentId);
      } else if ((json as TrackApiResponse).orders.length > 0) {
        setActiveTab('orders');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialQ) return;
    const t = window.setTimeout(() => {
      void runSearch(initialQ);
    }, 0);
    return () => window.clearTimeout(t);
  }, [initialQ, runSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ q: query.trim() });
    void runSearch(query.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header & Dual Search Bar */}
      <ScrollReveal variant="fade-up">
      <div className="bg-[#0F172A]/84 backdrop-blur-sm border border-white/15 text-white rounded-2xl p-6 sm:p-8 space-y-5 shadow-md">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold text-blue-300">Unified Customer Self-Service Portal</div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl mt-1">
            Track Your Orders &amp; Monthly Installments
          </h1>
          <p className="text-sm text-slate-300 mt-1.5">
            Enter your <strong className="text-white">Mobile / WhatsApp Number</strong> (e.g., 03001234567) to view ALL your cash orders and installment plans at once, or search by <strong className="text-white">Order ID / Plan ID</strong> (ORD-1025 / INST-2040).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter 03XX-XXXXXXX or ORD-XXXX / INST-XXXX"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/92 text-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-sheen px-6 py-3 rounded-xl bg-[#D32F2F] hover:bg-[#B91C1C] text-white font-semibold text-sm transition-colors shrink-0"
          >
            {loading ? 'Searching Ledger...' : 'Track Now'}
          </button>
        </form>
      </div>
      </ScrollReveal>

      {error && (
        <div className="p-4 rounded-xl bg-red-50/90 backdrop-blur-xs border border-red-200 text-sm font-medium text-[#D32F2F]">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Top KPI Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white/58 backdrop-blur-sm rounded-xl border border-white/80 p-4 shadow-xs">
              <div className="text-xs text-slate-600">Total Orders Placed</div>
              <div className="font-mono font-bold text-2xl text-slate-900 mt-1 tabular-nums">
                {result.summary.totalOrders}
              </div>
            </div>
            <div className="bg-white/58 backdrop-blur-sm rounded-xl border border-white/80 p-4 shadow-xs">
              <div className="text-xs text-slate-600">Pending Cash Orders</div>
              <div className="font-mono font-bold text-2xl text-[#D32F2F] mt-1 tabular-nums">
                {result.summary.pendingOrdersCount}
              </div>
            </div>
            <div className="bg-white/58 backdrop-blur-sm rounded-xl border border-white/80 p-4 shadow-xs">
              <div className="text-xs text-slate-600">Active Installment Plans</div>
              <div className="font-mono font-bold text-2xl text-[#2563EB] mt-1 tabular-nums">
                {result.summary.activeInstallmentPlans}
              </div>
            </div>
            <div className="bg-white/58 backdrop-blur-sm rounded-xl border border-white/80 p-4 shadow-xs">
              <div className="text-xs text-slate-600">Total Remaining Balance</div>
              <div className="font-mono font-bold text-xl text-slate-900 mt-1 tabular-nums">
                {formatPkr(result.summary.totalRemainingBalance)}
              </div>
            </div>
            <div className="col-span-2 lg:col-span-1 bg-[#EFF6FF]/72 backdrop-blur-sm rounded-xl border border-blue-200/80 p-4 shadow-xs">
              <div className="text-xs font-semibold text-[#1D4ED8]">Next Installment Due</div>
              {result.summary.nextInstallmentDue ? (
                <div className="mt-1">
                  <div className="font-mono font-bold text-base text-slate-900 tabular-nums">
                    {formatPkr(result.summary.nextInstallmentDue.amount)}
                  </div>
                  <div className="text-[11px] text-[#1D4ED8] font-medium">
                    Due {result.summary.nextInstallmentDue.dueDate}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-600 mt-1.5">No pending dues</div>
              )}
            </div>
          </div>

          {result.orders.length === 0 && result.installments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
              <p className="font-display font-bold text-lg text-slate-900">
                No orders or installment plans found for &ldquo;{result.query}&rdquo;
              </p>
              <p className="text-sm text-slate-500">
                Check that you entered the exact WhatsApp mobile number or Order/Plan ID used at checkout.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('installments')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
                    activeTab === 'installments'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  <CalendarClock className="w-4 h-4" />
                  My Installment Plans ({result.installments.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
                    activeTab === 'orders'
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  My Cash / COD Orders ({result.orders.length})
                </button>
              </div>

              {/* Tab 1: Installment Plans & Full Month-by-Month Ledger */}
              {activeTab === 'installments' && (
                <div className="space-y-4">
                  {result.installments.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                      No installment plans registered under this lookup.
                    </div>
                  ) : (
                    result.installments.map((plan) => {
                      const paidCount = plan.schedule.filter((s) => s.status === 'PAID').length;
                      const nextUnpaid = plan.schedule.find((s) => s.status !== 'PAID');
                      const isExpanded = expandedPlanId === plan.installmentId;

                      return (
                        <div key={plan.installmentId} className="bg-white/60 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-xs">
                          <div className="p-5 sm:p-6 space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div>
                                <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                                  <span className="font-mono font-bold text-[#2563EB]">{plan.installmentId}</span>
                                  <span>·</span>
                                  <span>{plan.applicantName}</span>
                                  <span>·</span>
                                  <span className="font-semibold text-slate-800">{plan.approvalStatus.replace(/_/g, ' ')}</span>
                                </div>
                                <h3 className="font-display font-bold text-lg text-slate-900 mt-1">
                                  {plan.productName}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => setExpandedPlanId(isExpanded ? null : plan.installmentId)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 self-start"
                              >
                                {isExpanded ? 'Hide Monthly Ledger' : 'View Monthly Ledger'}
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="text-slate-500">Down Payment</div>
                                <div className="font-mono font-bold text-sm text-slate-900 mt-0.5 tabular-nums">
                                  {formatPkr(plan.downPaymentAmount)}
                                </div>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="text-slate-500">Monthly EMI</div>
                                <div className="font-mono font-bold text-sm text-[#2563EB] mt-0.5 tabular-nums">
                                  {formatPkr(plan.monthlyEMI)}
                                </div>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="text-slate-500">Installments Paid</div>
                                <div className="font-mono font-bold text-sm text-[#16A34A] mt-0.5 tabular-nums">
                                  {paidCount} of {plan.tenureMonths} Paid
                                </div>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="text-slate-500">Remaining Balance</div>
                                <div className="font-mono font-bold text-sm text-[#D32F2F] mt-0.5 tabular-nums">
                                  {formatPkr(plan.remainingBalance)}
                                </div>
                              </div>
                            </div>

                            {nextUnpaid && (
                              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                <div className="font-semibold text-amber-900">
                                  Next Installment Due (#{nextUnpaid.monthNumber} of {plan.tenureMonths}):{' '}
                                  <span className="font-mono">{nextUnpaid.dueDate}</span>
                                </div>
                                <div className="font-mono font-bold text-sm text-amber-950 tabular-nums">
                                  Payable: {formatPkr(nextUnpaid.amount)}
                                </div>
                              </div>
                            )}
                          </div>

                          {isExpanded && (
                            <div className="border-t border-slate-200 bg-slate-50 p-5 overflow-x-auto">
                              {plan.schedule.length === 0 ? (
                                <p className="text-xs text-slate-600">
                                  Monthly schedule will appear here once your application is approved and activated by Al Mumtaz Branch Admin.
                                </p>
                              ) : (
                                <table className="w-full text-left text-xs border-collapse">
                                  <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                      <th className="py-2.5 pr-4">Installment</th>
                                      <th className="py-2.5 pr-4">Due Date</th>
                                      <th className="py-2.5 pr-4">Amount</th>
                                      <th className="py-2.5 pr-4">Status</th>
                                      <th className="py-2.5 pr-4">Paid Date / Receipt #</th>
                                      <th className="py-2.5 text-right">Payment Receipt</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-200">
                                    {plan.schedule.map((item) => (
                                      <tr key={item.monthNumber} className="bg-white">
                                        <td className="py-3 px-2 font-semibold text-slate-900">
                                          Installment #{item.monthNumber}
                                        </td>
                                        <td className="py-3 pr-4 font-mono text-slate-700">{item.dueDate}</td>
                                        <td className="py-3 pr-4 font-mono font-bold text-slate-900 tabular-nums">
                                          {formatPkr(item.amount)}
                                        </td>
                                        <td className="py-3 pr-4">
                                          <span
                                            className={`font-bold ${
                                              item.status === 'PAID'
                                                ? 'text-[#16A34A]'
                                                : item.status === 'OVERDUE'
                                                ? 'text-[#D32F2F]'
                                                : 'text-[#D97706]'
                                            }`}
                                          >
                                            {item.status}
                                          </span>
                                        </td>
                                        <td className="py-3 pr-4 font-mono text-slate-600">
                                          {item.receiptNumber ? `${item.receiptNumber}` : '—'}
                                        </td>
                                        <td className="py-3 px-2 text-right">
                                          {item.receiptImageUrl ? (
                                            <div className="inline-flex items-center gap-2">
                                              <button
                                                type="button"
                                                onClick={() => setReceiptPreviewUrl(item.receiptImageUrl)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold"
                                              >
                                                <ExternalLink className="w-3.5 h-3.5" />
                                                View Receipt
                                              </button>
                                              <a
                                                href={item.receiptImageUrl}
                                                download={`${item.receiptNumber || 'receipt'}.png`}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 text-white font-semibold"
                                              >
                                                <Download className="w-3.5 h-3.5" />
                                                PNG
                                              </a>
                                            </div>
                                          ) : (
                                            <span className="text-slate-400">Pending Payment</span>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Tab 2: Regular / COD Orders History */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  {result.orders.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                      No cash or COD orders registered under this lookup.
                    </div>
                  ) : (
                    result.orders.map((order) => {
                      const currentStepIdx = ORDER_STEPS.indexOf(order.orderStatus as (typeof ORDER_STEPS)[number]);
                      return (
                        <div key={order.orderId} className="bg-white/60 backdrop-blur-sm rounded-2xl border border-white/80 p-5 sm:p-6 space-y-5 shadow-xs">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                            <div>
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-mono font-bold text-slate-900 text-sm">{order.orderId}</span>
                                <span>·</span>
                                <span>{new Date(order.createdAt).toLocaleDateString('en-PK')}</span>
                                <span>·</span>
                                <span className={order.otpVerified ? 'text-[#16A34A] font-semibold' : 'text-amber-600 font-semibold'}>
                                  {order.otpVerified ? 'WhatsApp OTP Verified' : 'Awaiting OTP'}
                                </span>
                              </div>
                              <div className="text-xs text-slate-600 mt-1">
                                {order.customerName} · {order.city} · {order.paymentMethod}
                              </div>
                            </div>
                            <div className="font-mono font-extrabold text-xl text-[#D32F2F] tabular-nums">
                              {formatPkr(order.totalAmount)}
                            </div>
                          </div>

                          {/* Step-by-step delivery tracker */}
                          <div className="grid grid-cols-5 gap-2">
                            {['Order Placed', 'Verified', 'Confirmed', 'Dispatched', 'Delivered'].map((label, idx) => {
                              const done = order.orderStatus !== 'CANCELLED' && idx <= Math.max(0, currentStepIdx);
                              return (
                                <div key={label} className="text-center">
                                  <div
                                    className={`h-2 rounded-full mb-2 ${
                                      done ? 'bg-[#16A34A]' : 'bg-slate-200'
                                    }`}
                                  />
                                  <div className={`text-[11px] font-semibold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                                    {label}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="divide-y divide-slate-100 text-xs">
                            {order.items.map((it, idx) => (
                              <div key={idx} className="py-2 flex items-center justify-between gap-3">
                                <div>
                                  <span className="font-semibold text-slate-900">{it.title}</span>
                                  <span className="text-slate-500 ml-2">× {it.quantity}</span>
                                </div>
                                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                                  {formatPkr(it.unitPrice * it.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Payment Receipt Preview Modal */}
      {receiptPreviewUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#0F172A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
                <span>Official Payment Receipt</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={receiptPreviewUrl}
                  download
                  className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PNG
                </a>
                <button type="button" onClick={() => setReceiptPreviewUrl(null)} className="p-1.5 hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex justify-center">
              <img
                src={receiptPreviewUrl}
                alt="Official Al Mumtaz Payment Receipt"
                className="max-w-full h-auto rounded-lg shadow-lg border border-slate-200"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
