import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Info, Monitor, Users, Wind } from 'lucide-react';
import type { Product } from '../types';
import {
  calculateAcRecommendation,
  calculateHouseholdCapacities,
  calculateTvRecommendation,
  evaluateProductFit,
} from '../utils/applianceAdvisor';

interface ApplianceAdvisorProps {
  /** When passed on a Product Detail Page, locks to that product's domain & shows live compatibility fit. */
  product?: Product;
  /** Callback when clicking "Find Matching Models" in global/Shop mode. */
  onApplyRecommendation?: (filter: { category: string; query?: string }) => void;
}

type AdvisorMode = 'ac' | 'tv' | 'household';

function inferModeFromProduct(product?: Product): AdvisorMode {
  if (!product) return 'ac';
  const c = product.category.toLowerCase();
  if (c.includes('tv') || c.includes('audio')) return 'tv';
  if (c.includes('air conditioner') || c.includes('cooler')) return 'ac';
  return 'household';
}

export const ApplianceAdvisor: React.FC<ApplianceAdvisorProps> = ({
  product,
  onApplyRecommendation,
}) => {
  const lockedMode = product ? inferModeFromProduct(product) : null;
  const [tab, setTab] = useState<AdvisorMode>(lockedMode || 'ac');

  // AC Inputs
  const [roomSqFt, setRoomSqFt] = useState(160);
  const [topFloorOrSun, setTopFloorOrSun] = useState(false);
  const [occupants, setOccupants] = useState(2);

  // TV Inputs
  const [distanceFeet, setDistanceFeet] = useState(9);
  const [brightRoom, setBrightRoom] = useState(true);

  // Household Inputs
  const [familyMembers, setFamilyMembers] = useState(5);
  const [heavyUsage, setHeavyUsage] = useState(false);

  const activeTab = lockedMode || tab;

  const acRec = useMemo(
    () => calculateAcRecommendation({ roomSqFt, topFloorOrSun, occupants }),
    [roomSqFt, topFloorOrSun, occupants]
  );

  const tvRec = useMemo(
    () => calculateTvRecommendation({ distanceFeet, brightRoom }),
    [distanceFeet, brightRoom]
  );

  const familyRec = useMemo(
    () => calculateHouseholdCapacities({ familyMembers, heavyUsage }),
    [familyMembers, heavyUsage]
  );

  const pdpFit = useMemo(() => {
    if (!product) return null;
    if (activeTab === 'ac') return evaluateProductFit(product, acRec.recommendedTons);
    if (activeTab === 'tv') return evaluateProductFit(product, `${tvRec.idealMinInches}"`);
    return evaluateProductFit(product, familyRec.fridgeLitersRange);
  }, [product, activeTab, acRec.recommendedTons, tvRec.idealMinInches, familyRec.fridgeLitersRange]);

  return (
    <div className="bg-white/65 backdrop-blur-sm rounded-2xl border border-white/85 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#2F55FF] flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900">
              {product ? 'Room & Capacity Fit Checker' : 'Smart Room & Appliance Sizing Advisor'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Match capacity precisely to your Pakistani room dimensions, sunlight exposure, or household size.
            </p>
          </div>
        </div>

        {!lockedMode && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80 shrink-0 self-start">
            <button
              type="button"
              onClick={() => setTab('ac')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'ac' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Inverter AC</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('tv')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'tv' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>QLED / LED TV</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('household')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'household'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Fridge &amp; Washer</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-4">
          {activeTab === 'ac' && (
            <>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700">Room Floor Area</span>
                  <span className="font-mono font-bold text-[#2F55FF] tabular-nums">
                    {roomSqFt} sq ft (approx. {Math.round(Math.sqrt(roomSqFt))} x {Math.round(Math.sqrt(roomSqFt))} ft)
                  </span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={420}
                  step={10}
                  value={roomSqFt}
                  onChange={(e) => setRoomSqFt(Number(e.target.value))}
                  className="w-full accent-[#2F55FF]"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-0.5">
                  <span>80 sq ft</span>
                  <span>220 sq ft</span>
                  <span>420 sq ft</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/80 border border-slate-200 cursor-pointer text-xs font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={topFloorOrSun}
                    onChange={(e) => setTopFloorOrSun(e.target.checked)}
                    className="rounded border-slate-300 text-[#2F55FF]"
                  />
                  <span>Top Floor / Direct Afternoon Sun</span>
                </label>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/80 border border-slate-200 text-xs">
                  <span className="font-medium text-slate-700">Occupants</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOccupants((v) => Math.max(1, v - 1))}
                      className="w-6 h-6 rounded border border-slate-300 font-bold hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="font-mono font-bold w-5 text-center tabular-nums">{occupants}</span>
                    <button
                      type="button"
                      onClick={() => setOccupants((v) => Math.min(12, v + 1))}
                      className="w-6 h-6 rounded border border-slate-300 font-bold hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'tv' && (
            <>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700">Sofa to Wall Viewing Distance</span>
                  <span className="font-mono font-bold text-[#2F55FF] tabular-nums">{distanceFeet} feet</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={16}
                  step={1}
                  value={distanceFeet}
                  onChange={(e) => setDistanceFeet(Number(e.target.value))}
                  className="w-full accent-[#2F55FF]"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-0.5">
                  <span>5 ft (Bedroom)</span>
                  <span>10 ft (Lounge)</span>
                  <span>16 ft (Hall)</span>
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/80 border border-slate-200 cursor-pointer text-xs font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={brightRoom}
                  onChange={(e) => setBrightRoom(e.target.checked)}
                  className="rounded border-slate-300 text-[#2F55FF]"
                />
                <span>Bright Daylight Living Room (Anti-glare QLED recommended)</span>
              </label>
            </>
          )}

          {activeTab === 'household' && (
            <>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700">Household Members</span>
                  <span className="font-mono font-bold text-[#2F55FF] tabular-nums">{familyMembers} People</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={1}
                  value={familyMembers}
                  onChange={(e) => setFamilyMembers(Number(e.target.value))}
                  className="w-full accent-[#2F55FF]"
                />
              </div>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/80 border border-slate-200 cursor-pointer text-xs font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={heavyUsage}
                  onChange={(e) => setHeavyUsage(e.target.checked)}
                  className="rounded border-slate-300 text-[#2F55FF]"
                />
                <span>Bulk Weekly Meal Prep / Heavy Winter Laundry</span>
              </label>
            </>
          )}
        </div>

        {/* Result Output Column */}
        <div className="lg:col-span-5 rounded-xl bg-[#0F172A] text-white p-4 sm:p-5 space-y-3">
          {activeTab === 'ac' && (
            <>
              <div className="text-[11px] text-slate-400 font-medium">
                Estimated Cooling Load · {acRec.requiredBtu.toLocaleString('en-US')} BTU/hr
              </div>
              <div className="font-display font-extrabold text-xl text-[#4ADE80]">
                {acRec.headline}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{acRec.guidance}</p>
            </>
          )}

          {activeTab === 'tv' && (
            <>
              <div className="text-[11px] text-slate-400 font-medium">
                Recommended Screen &amp; Panel · {tvRec.recommendedPanel}
              </div>
              <div className="font-display font-extrabold text-xl text-[#60A5FA]">
                {tvRec.recommendedSizeLabel}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{tvRec.guidance}</p>
            </>
          )}

          {activeTab === 'household' && (
            <>
              <div className="text-[11px] text-slate-400 font-medium">
                Tailored for {familyMembers} Household Members
              </div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Refrigerator</dt>
                  <dd className="font-semibold text-white text-right">{familyRec.fridgeLitersRange}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Washer Drum</dt>
                  <dd className="font-semibold text-white text-right">{familyRec.washerKgRange}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Water Geyser</dt>
                  <dd className="font-semibold text-white text-right">{familyRec.geyserSpec}</dd>
                </div>
              </dl>
              <p className="text-xs text-slate-300 leading-relaxed">{familyRec.guidance}</p>
            </>
          )}

          {pdpFit && (
            <div
              className={`pt-2.5 border-t border-slate-700/80 flex items-start gap-2 text-xs font-semibold ${
                pdpFit.status === 'compact' ? 'text-amber-300' : 'text-[#4ADE80]'
              }`}
            >
              {pdpFit.status === 'compact' ? (
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{pdpFit.message}</span>
            </div>
          )}

          {onApplyRecommendation && (
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'ac') {
                  onApplyRecommendation({
                    category: 'Air Conditioners',
                    query: acRec.recommendedTons.replace('.0', ''),
                  });
                } else if (activeTab === 'tv') {
                  onApplyRecommendation({
                    category: 'LED TVs & Audio',
                    query: `${tvRec.idealMinInches}`,
                  });
                } else {
                  onApplyRecommendation({
                    category: 'Refrigerators & Deep Freezers',
                  });
                }
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#2F55FF] hover:bg-[#1E40AF] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Filter Matching Showroom Models</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
