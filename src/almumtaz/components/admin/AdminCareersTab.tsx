import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Download,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import type { CareerApplication } from '../../types';

interface AdminCareersTabProps {
  applications: CareerApplication[];
  onUpdateApplication: (
    id: string,
    patch: { status?: CareerApplication['status']; adminNote?: string }
  ) => Promise<void>;
  onDeleteApplication: (id: string) => Promise<void>;
  onExportCsv: () => void;
}

const STATUS_BADGES: Record<CareerApplication['status'], string> = {
  NEW: 'bg-rose-50 text-rose-700 border-rose-200',
  REVIEWED: 'bg-blue-50 text-blue-700 border-blue-200',
  SHORTLISTED: 'bg-amber-50 text-amber-700 border-amber-200',
  HIRED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const AdminCareersTab: React.FC<AdminCareersTabProps> = ({
  applications,
  onUpdateApplication,
  onDeleteApplication,
  onExportCsv,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CareerApplication['status']>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(applications[0]?.id || null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.fullName.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q) ||
        a.gmail.toLowerCase().includes(q) ||
        a.education.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.address.toLowerCase().includes(q) ||
        a.experience.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    });
  }, [applications, search, statusFilter]);

  const selected = useMemo(() => {
    return filtered.find((a) => a.id === selectedId) || filtered[0] || null;
  }, [filtered, selectedId]);

  useEffect(() => {
    if (!selected) return;
    const t = window.setTimeout(() => setNoteDraft(selected.adminNote || ''), 0);
    return () => window.clearTimeout(t);
  }, [selected]);

  const handleSelect = async (app: CareerApplication) => {
    setSelectedId(app.id);
    setNoteDraft(app.adminNote || '');
    if (app.status === 'NEW') {
      await onUpdateApplication(app.id, { status: 'REVIEWED' });
    }
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    try {
      setSavingNote(true);
      await onUpdateApplication(selected.id, { adminNote: noteDraft });
    } finally {
      setSavingNote(false);
    }
  };

  const newCount = applications.filter((a) => a.status === 'NEW').length;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900">Career Forms</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Job applications submitted from the website Careers tab ({applications.length} total · {newCount} new).
          </p>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#3B5BFF] text-slate-700 text-xs font-semibold shadow-xs transition-colors"
        >
          <Download className="w-4 h-4 text-[#3B5BFF]" />
          <span>Export Career Forms CSV</span>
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
            placeholder="Search by applicant name, phone, Gmail, education, city..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#3B5BFF] text-sm focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'NEW', 'REVIEWED', 'SHORTLISTED', 'HIRED', 'REJECTED'] as const).map((st) => (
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
              {st === 'ALL' ? `All (${applications.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {/* Split Applicant Inbox */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-2">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-display font-bold text-slate-800">No career applications found</p>
          <p className="text-xs text-slate-500">
            Job applications submitted through the website Careers form will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Applicant List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {filtered.map((app) => {
              const isSelected = selected?.id === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => void handleSelect(app)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected ? 'bg-[#EEF2FF]/70 border-l-4 border-l-[#3B5BFF]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {app.status === 'NEW' && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                        )}
                        <span className="font-display font-bold text-sm text-slate-900 truncate">
                          {app.fullName}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                          {app.age} yrs
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">
                        +{app.phone} · {app.city}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                        STATUS_BADGES[app.status]
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#3B5BFF] mt-2 truncate">{app.education}</div>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">{app.experience}</p>
                  <div className="text-[10px] text-slate-400 mt-2 font-mono">
                    {app.id} · {new Date(app.createdAt).toLocaleString()}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Applicant Detail Card */}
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
                    {selected.fullName}
                  </h2>
                  <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-slate-800">+{selected.phone}</span>
                    <span>·</span>
                    <span>Age: {selected.age} Years</span>
                    <span>·</span>
                    <span>{new Date(selected.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:+${selected.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  {selected.gmail && selected.gmail.includes('@') && (
                    <a
                      href={`mailto:${encodeURIComponent(selected.gmail)}?subject=${encodeURIComponent(
                        `Al Mumtaz Electronics Career Application (${selected.id})`
                      )}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#3B5BFF] text-xs font-semibold transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Gmail</span>
                    </a>
                  )}
                  <a
                    href={`https://wa.me/${selected.phone}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum ${selected.fullName}, we received your career application (${selected.id}) at Al Mumtaz Group of Electronics. We would like to discuss your profile for an interview.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Complete Structured Applicant Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#3B5BFF]" />
                    <span>Full Name &amp; Age</span>
                  </div>
                  <div className="font-semibold text-slate-900">
                    {selected.fullName} ({selected.age} Years)
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Mobile / WhatsApp</span>
                  </div>
                  <div className="font-mono font-semibold text-slate-900">+{selected.phone}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#3B5BFF]" />
                    <span>Gmail / Email</span>
                  </div>
                  <div className="font-semibold text-slate-900 break-all">{selected.gmail}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#3B5BFF]" />
                    <span>Education</span>
                  </div>
                  <div className="font-semibold text-slate-900">{selected.education}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1 sm:col-span-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#3B5BFF]" />
                    <span>Address &amp; City</span>
                  </div>
                  <div className="font-semibold text-slate-900">
                    {selected.address} — <span className="text-[#3B5BFF]">{selected.city}</span>
                  </div>
                </div>
              </div>

              {/* Work Experience Section */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Work Experience
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {selected.experience}
                </div>
              </div>

              {/* Status Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Status:</span>
                  {(['NEW', 'REVIEWED', 'SHORTLISTED', 'HIRED', 'REJECTED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void onUpdateApplication(selected.id, { status: st })}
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
                  onClick={() => void onDeleteApplication(selected.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              {/* Internal HR Note */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  HR Interview &amp; Follow-Up Note
                </label>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Add interview date, branch assignment, salary expectation, or HR remarks..."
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
                    <span>{savingNote ? 'Saving...' : 'Save HR Note'}</span>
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
