import React, { useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  LocateFixed,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ScrollReveal } from '../components/ScrollReveal';
import { haversineDistanceKm } from '../utils/format';
import type { Branch } from '../types';

const CITY_FILTERS = [
  'All Cities',
  'Lahore',
  'Okara',
  'Sahiwal',
  'Vehari',
  'Burewala',
  'Sheikhupura',
  'Faisalabad',
  'Kasur',
  'Toba Tek Singh',
  'Other',
];

export const BranchesPage: React.FC = () => {
  const { data } = useStore();
  const branches = data?.branches || [];

  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [searchQuery, setSearchQuery] = useState('');
  const [nearestMatch, setNearestMatch] = useState<{ branch: Branch; distanceKm: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  const filteredBranches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return branches.filter((b) => {
      if (selectedCity !== 'All Cities' && b.city !== selectedCity) return false;
      if (q) {
        const hay = `${b.branchName} ${b.city} ${b.managerName} ${b.address} ${b.managerPhone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [branches, selectedCity, searchQuery]);

  const handleFindNearest = () => {
    if (!branches.length) return;
    setLocationNotice(null);

    if (!navigator.geolocation) {
      setNearestMatch({ branch: branches[0], distanceKm: 0 });
      setLocationNotice('Geolocation unavailable in this browser. Showing Head Office DHA Phase 6, Lahore.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let best = branches[0];
        let bestDist = Infinity;
        for (const br of branches) {
          const d = haversineDistanceKm(latitude, longitude, br.lat, br.lng);
          if (d < bestDist) {
            bestDist = d;
            best = br;
          }
        }
        setNearestMatch({ branch: best, distanceKm: Math.round(bestDist * 10) / 10 });
        setSelectedCity(best.city);
        setLocating(false);
      },
      () => {
        setLocating(false);
        const fallback =
          selectedCity !== 'All Cities'
            ? branches.find((b) => b.city === selectedCity) || branches[0]
            : branches[0];
        setNearestMatch({ branch: fallback, distanceKm: 0 });
        setLocationNotice('Location permission declined. Highlighted top showroom for your selected city.');
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <ScrollReveal variant="fade-up">
      <div className="bg-[#0F172A]/84 backdrop-blur-sm border border-white/15 text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-semibold text-red-400">Al Mumtaz Retail Network</div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            Our Branches — 50+ Showrooms Across Pakistan
          </h1>
          <p className="text-sm text-slate-300">
            Locate your nearest Al Mumtaz Group of Electronics showroom with direct Branch Manager contacts, instant WhatsApp chat, embedded live mini Google Maps, and turn-by-turn navigation.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFindNearest}
          disabled={locating}
          className="btn-sheen inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D32F2F] hover:bg-[#B91C1C] text-white font-semibold text-sm transition-colors shrink-0"
        >
          <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
          <span>{locating ? 'Detecting Location...' : 'Find Nearest Branch'}</span>
        </button>
      </div>
      </ScrollReveal>

      {/* Nearest Showroom Auto-Finder Highlight */}
      {nearestMatch && (
        <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#1D4ED8] flex items-center gap-1.5">
              <Navigation className="w-4 h-4" />
              Closest Recommended Al Mumtaz Showroom
              {nearestMatch.distanceKm > 0 && ` (${nearestMatch.distanceKm} km away)`}
            </div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              {nearestMatch.branch.branchName} — {nearestMatch.branch.city}
            </h2>
            <p className="text-xs text-slate-600">
              Manager: <strong>{nearestMatch.branch.managerName}</strong> · {nearestMatch.branch.address}
            </p>
            {locationNotice && <p className="text-xs text-slate-500">{locationNotice}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={`tel:+${nearestMatch.branch.whatsappNumber}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Manager
            </a>
            <a
              href={`https://wa.me/${nearestMatch.branch.whatsappNumber}?text=${encodeURIComponent(
                `Assalam-o-Alaikum, I am inquiring about appliances at ${nearestMatch.branch.branchName}.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Branch
            </a>
            <a
              href={nearestMatch.branch.googleMapsDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Directions
            </a>
          </div>
        </div>
      )}

      {/* Search & City Filter Bar */}
      <div className="bg-white/58 backdrop-blur-sm rounded-xl border border-white/80 p-4 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search branch name, manager, area, or phone..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            Showing {filteredBranches.length} of {branches.length} Verified Showrooms
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {CITY_FILTERS.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedCity === city
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Branches Grid with Live Mini Google Maps */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBranches.map((branch) => (
          <article
            key={branch.id}
            className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden flex flex-col justify-between hover:bg-white/80 hover:-translate-y-0.5 hover:shadow-md transition-all"
          >
            {/* Embedded Mini Live Google Map */}
            <div className="h-44 bg-slate-100 border-b border-slate-200 relative">
              <iframe
                title={`${branch.branchName} Location Map`}
                src={branch.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
              />
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#D32F2F]">{branch.city}</span>
                  <span className="text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    10 AM – 10 PM
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 leading-snug">
                  {branch.branchName}
                </h3>
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      Manager: <strong className="text-slate-900">{branch.managerName}</strong>
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#D32F2F] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{branch.address}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-slate-800 font-semibold">
                    <Phone className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                    <span>{branch.managerPhone}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:+${branch.whatsappNumber}`}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call Manager
                  </a>
                  <a
                    href={`https://wa.me/${branch.whatsappNumber}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum ${branch.managerName}, I want to ask about appliances & installments at ${branch.branchName}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp Branch
                  </a>
                </div>
                <a
                  href={branch.googleMapsDirectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#EFF6FF] hover:bg-[#2563EB] text-[#1D4ED8] hover:text-white border border-blue-200 text-xs font-semibold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Full Google Maps
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
