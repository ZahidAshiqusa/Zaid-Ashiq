import React, { useMemo, useState } from 'react';
import { Download, MessageCircle, Search, Users } from 'lucide-react';
import type { ContactMessage, InstallmentRecord, OrderRecord } from '../../types';
import { formatPkr } from '../../utils/format';

interface AdminCustomersTabProps {
  orders: OrderRecord[];
  installments: InstallmentRecord[];
  messages: ContactMessage[];
  onExportCsv: (rows: CustomerSummary[]) => void;
}

export interface CustomerSummary {
  phone: string;
  name: string;
  city: string;
  ordersCount: number;
  installmentsCount: number;
  messagesCount: number;
  totalSpentPkr: number;
  lastActivityAt: string;
}

export const AdminCustomersTab: React.FC<AdminCustomersTabProps> = ({
  orders,
  installments,
  messages,
  onExportCsv,
}) => {
  const [search, setSearch] = useState('');

  const customers = useMemo(() => {
    const map = new Map<string, CustomerSummary>();

    const touch = (phoneRaw: string, name: string, city: string, dateIso: string) => {
      const phone = String(phoneRaw || '').replace(/\D/g, '');
      if (!phone) return null;
      const existing = map.get(phone);
      if (!existing) {
        const entry: CustomerSummary = {
          phone,
          name: name || 'Customer',
          city: city || 'Pakistan',
          ordersCount: 0,
          installmentsCount: 0,
          messagesCount: 0,
          totalSpentPkr: 0,
          lastActivityAt: dateIso,
        };
        map.set(phone, entry);
        return entry;
      }
      if (new Date(dateIso).getTime() > new Date(existing.lastActivityAt).getTime()) {
        existing.lastActivityAt = dateIso;
        if (name) existing.name = name;
        if (city) existing.city = city;
      }
      return existing;
    };

    for (const o of orders) {
      const c = touch(o.customerPhone, o.customerName, o.city, o.createdAt);
      if (c) {
        c.ordersCount += 1;
        if (o.orderStatus !== 'CANCELLED') c.totalSpentPkr += o.totalAmount;
      }
    }
    for (const p of installments) {
      const c = touch(p.customerPhone, p.applicantName, p.city, p.createdAt);
      if (c) {
        c.installmentsCount += 1;
        if (p.approvalStatus !== 'REJECTED') c.totalSpentPkr += p.totalPaidSoFar;
      }
    }
    for (const m of messages) {
      const c = touch(m.customerPhone, m.customerName, m.city, m.createdAt);
      if (c) {
        c.messagesCount += 1;
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.totalSpentPkr - a.totalSpentPkr || new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime()
    );
  }, [orders, installments, messages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900">Customer Directory</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Unified CRM directory built automatically from COD orders, installment applicants, and Contact Us messages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onExportCsv(filtered)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#3B5BFF] text-slate-700 text-xs font-semibold shadow-xs transition-colors"
        >
          <Download className="w-4 h-4 text-[#3B5BFF]" />
          <span>Export CRM CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer by name, phone (923XX), or city..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#3B5BFF] text-sm focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-2">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-display font-bold text-slate-800">No customers recorded yet</p>
          <p className="text-xs text-slate-500">
            Customers appear automatically when they submit orders, installment plans, or Contact Us messages.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 bg-[#F8FAFC]">
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">WhatsApp / Phone</th>
                <th className="py-3.5 px-4">City</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">EMI Plans</th>
                <th className="py-3.5 px-4">Messages</th>
                <th className="py-3.5 px-4">Total Value</th>
                <th className="py-3.5 px-4 text-right">Outreach</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.phone} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{c.name}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-600">+{c.phone}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">{c.city}</td>
                  <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-800">{c.ordersCount}</td>
                  <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#3B5BFF]">{c.installmentsCount}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-600">{c.messagesCount}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900 tabular-nums">
                    {formatPkr(c.totalSpentPkr)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <a
                      href={`https://wa.me/${c.phone}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
