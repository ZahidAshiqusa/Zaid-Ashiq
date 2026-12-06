import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  MailOpen,
  MessageCircle,
  Phone,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import type { ContactMessage } from '../../types';

interface AdminMessagesTabProps {
  messages: ContactMessage[];
  onUpdateMessage: (id: string, patch: { status?: ContactMessage['status']; adminNote?: string }) => Promise<void>;
  onDeleteMessage: (id: string) => Promise<void>;
  onExportCsv: () => void;
}

const STATUS_BADGES: Record<ContactMessage['status'], string> = {
  UNREAD: 'bg-rose-50 text-rose-700 border-rose-200',
  READ: 'bg-blue-50 text-blue-700 border-blue-200',
  REPLIED: 'bg-amber-50 text-amber-700 border-amber-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const AdminMessagesTab: React.FC<AdminMessagesTabProps> = ({
  messages,
  onUpdateMessage,
  onDeleteMessage,
  onExportCsv,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ContactMessage['status']>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(messages[0]?.id || null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.customerName.toLowerCase().includes(q) ||
        m.customerPhone.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [messages, search, statusFilter]);

  const selected = useMemo(() => {
    return filtered.find((m) => m.id === selectedId) || filtered[0] || null;
  }, [filtered, selectedId]);

  const handleSelect = async (msg: ContactMessage) => {
    setSelectedId(msg.id);
    setNoteDraft(msg.adminNote || '');
    if (msg.status === 'UNREAD') {
      await onUpdateMessage(msg.id, { status: 'READ' });
    }
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    try {
      setSavingNote(true);
      await onUpdateMessage(selected.id, { adminNote: noteDraft });
    } finally {
      setSavingNote(false);
    }
  };

  const unreadCount = messages.filter((m) => m.status === 'UNREAD').length;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900">Message Center</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Customer Contact Us messages posted from the website ({messages.length} total · {unreadCount} unread).
          </p>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#3B5BFF] text-slate-700 text-xs font-semibold shadow-xs transition-colors"
        >
          <Download className="w-4 h-4 text-[#3B5BFF]" />
          <span>Export Messages CSV</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, 03XX phone, city, or message..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#3B5BFF] text-sm focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'UNREAD', 'READ', 'REPLIED', 'RESOLVED'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-[#3B5BFF] text-white'
                  : 'bg-[#F4F6FB] text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {st === 'ALL' ? `All (${messages.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {/* Split Inbox View */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-2">
          <MailOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-display font-bold text-slate-800">No contact messages found</p>
          <p className="text-xs text-slate-500">
            Messages sent through the website Contact Us form or Homepage inquiry widget will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Message List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {filtered.map((msg) => {
              const isSelected = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => void handleSelect(msg)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected ? 'bg-[#EEF2FF]/70 border-l-4 border-l-[#3B5BFF]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {msg.status === 'UNREAD' && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                        )}
                        <span className="font-display font-bold text-sm text-slate-900 truncate">
                          {msg.customerName}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">
                        +{msg.customerPhone} · {msg.city}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                        STATUS_BADGES[msg.status]
                      }`}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#3B5BFF] mt-2 truncate">{msg.subject}</div>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">{msg.message}</p>
                  <div className="text-[10px] text-slate-400 mt-2 font-mono">
                    {msg.id} · {new Date(msg.createdAt).toLocaleString()}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Message Detail & Quick Reply */}
          {selected && (
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#3B5BFF] bg-[#EEF2FF] px-2.5 py-0.5 rounded-md">
                      {selected.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        STATUS_BADGES[selected.status]
                      }`}
                    >
                      {selected.status}
                    </span>
                  </div>
                  <h2 className="font-display font-extrabold text-xl text-slate-900 mt-2">
                    {selected.customerName}
                  </h2>
                  <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-slate-800">+{selected.customerPhone}</span>
                    <span>·</span>
                    <span>{selected.city}</span>
                    <span>·</span>
                    <span>{new Date(selected.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:+${selected.customerPhone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/${selected.customerPhone}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum ${selected.customerName}, thank you for contacting Al Mumtaz Group of Electronics regarding "${selected.subject}". How can we assist you today?`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => void onUpdateMessage(selected.id, { status: 'REPLIED' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Reply on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Topic: {selected.subject}
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {selected.message}
                </div>
              </div>

              {/* Status Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Update Status:</span>
                  {(['UNREAD', 'READ', 'REPLIED', 'RESOLVED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void onUpdateMessage(selected.id, { status: st })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        selected.status === st
                          ? 'bg-[#3B5BFF] text-white border-[#3B5BFF]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void onDeleteMessage(selected.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              {/* Internal Admin Note */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Internal Team Follow-Up Note
                </label>
                <textarea
                  rows={3}
                  value={noteDraft || selected.adminNote || ''}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record showroom callback outcome, quoted price, or branch referral..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#3B5BFF] text-sm focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={savingNote}
                    onClick={() => void handleSaveNote()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#3B5BFF] text-white text-xs font-semibold transition-colors"
                  >
                    {savingNote ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{savingNote ? 'Saving...' : 'Save Note'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
