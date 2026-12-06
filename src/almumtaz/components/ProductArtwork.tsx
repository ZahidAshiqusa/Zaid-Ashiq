import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { CategoryIcon } from './CategoryIcon';
import { ManufacturerBrandLogo } from './ManufacturerBrandLogo';

interface ProductArtworkProps {
  category: string;
  brand?: string;
  title?: string;
  imageUrl?: string;
  variantBadge?: string;
  showBrandCorner?: boolean;
  badgeSize?: 'sm' | 'lg';
  className?: string;
}

const BRAND_ACCENTS: Record<string, string> = {
  Haier: '#005AAA',
  Dawlance: '#D32F2F',
  TCL: '#E11D48',
  AUX: '#1D4ED8',
  Orient: '#0F766E',
  Gree: '#0369A1',
  PEL: '#B91C1C',
  Hisense: '#00A699',
  Kenwood: '#DC2626',
  Samsung: '#1428A0',
  LG: '#A50034',
  Sony: '#0F172A',
  Canon: '#B91C1C',
  'Super Asia': '#047857',
  Yadea: '#16A34A',
  United: '#D32F2F',
  Xiaomi: '#FF6900',
  Vivo: '#2563EB',
  Anex: '#B45309',
  Royal: '#4338CA',
  GFC: '#1E3A8A',
};

export function resolveCategoryPhoto(category: string, title = ''): string | null {
  const c = String(category || '').toLowerCase();
  const t = String(title || '').toLowerCase();

  if (c.includes('air conditioner')) {
    if (t.includes('black') || t.includes('graphite') || t.includes('chrome') || t.includes('hfpca')) {
      return '/almumtaz-assets/images/ac_mirror_black_inverter_1796014791973.jpg';
    }
    return '/almumtaz-assets/images/ac_inverter_unit_1795865352192.jpg';
  }
  if (c.includes('refrigerator') || c.includes('freezer')) {
    if (t.includes('vertical') || t.includes('chrome') || t.includes('silver') || t.includes('9193') || t.includes('side')) {
      return '/almumtaz-assets/images/fridge_vertical_freezer_1796014793438.jpg';
    }
    return '/almumtaz-assets/images/refrigerator_glass_door_1795865353687.jpg';
  }
  if (c.includes('tv') || c.includes('audio')) {
    if (t.includes('50"') || t.includes('55"') || t.includes('65"') || t.includes('75"') || t.includes('50k') || t.includes('65s') || t.includes('75s')) {
      return '/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg';
    }
    return '/almumtaz-assets/images/qled_smart_tv_1795865354850.jpg';
  }
  if (c.includes('washer') || c.includes('dryer')) {
    if (t.includes('top load') || t.includes('single tub') || t.includes('twin tub') || t.includes('spinner') || t.includes('dw ')) {
      return '/almumtaz-assets/images/washer_top_load_auto_1796014793378.jpg';
    }
    return '/almumtaz-assets/images/front_load_washer_1795865355700.jpg';
  }
  if (c.includes('kitchen')) {
    return '/almumtaz-assets/images/kitchen_microwave_oven_1795868487107.jpg';
  }
  if (c.includes('geyser') || c.includes('heater')) {
    if (t.includes('instant gas') || t.includes('igwh')) {
      return '/almumtaz-assets/images/geyser_instant_gas_1796014794296.jpg';
    }
    return '/almumtaz-assets/images/electric_water_geyser_1795865357568.jpg';
  }
  if (c.includes('cooler')) {
    return '/almumtaz-assets/images/room_air_cooler_1795868488766.jpg';
  }
  if (c.includes('dispenser')) {
    return '/almumtaz-assets/images/water_dispenser_unit_1795868489766.jpg';
  }
  if (c.includes('purifier')) {
    return '/almumtaz-assets/images/hepa_air_purifier_1795868490690.jpg';
  }
  if (c.includes('small')) {
    return '/almumtaz-assets/images/small_kitchen_appliances_1795868491368.jpg';
  }
  if (c.includes('mobile') || c.includes('phone')) {
    return '/almumtaz-assets/images/flagship_smartphone_pro_1795868492287.jpg';
  }
  if (c.includes('scooter') || c.includes('vehicle')) {
    if (t.includes('yadea') || t.includes('g5') || t.includes('epoc') || t.includes('sharp') || t.includes('sport')) {
      return '/almumtaz-assets/images/scooter_sport_ev_1796014796381.jpg';
    }
    return '/almumtaz-assets/images/electric_scooter_ev_1795865356550.jpg';
  }
  return '/almumtaz-assets/images/kitchen_microwave_oven_1795868487107.jpg';
}

function getCategoryIconName(category: string): string {
  const c = String(category || '').toLowerCase();
  if (c.includes('air conditioner')) return 'Wind';
  if (c.includes('refrigerator') || c.includes('freezer')) return 'Snowflake';
  if (c.includes('tv') || c.includes('audio')) return 'Tv';
  if (c.includes('washer') || c.includes('dryer')) return 'Waves';
  if (c.includes('kitchen')) return 'Flame';
  if (c.includes('geyser') || c.includes('heater')) return 'Droplets';
  if (c.includes('cooler')) return 'Fan';
  if (c.includes('dispenser')) return 'GlassWater';
  if (c.includes('purifier')) return 'Sparkles';
  if (c.includes('mobile') || c.includes('phone')) return 'Smartphone';
  if (c.includes('scooter') || c.includes('vehicle')) return 'Bike';
  return 'Zap';
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  category,
  brand = 'Al Mumtaz',
  title = 'Electronics Appliance',
  imageUrl,
  variantBadge,
  showBrandCorner = false,
  badgeSize = 'sm',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const accent = BRAND_ACCENTS[brand] || '#2F55FF';
  const resolvedUrl = (imageUrl && imageUrl.trim()) || resolveCategoryPhoto(category, title) || '';
  const showRealBrand = Boolean(showBrandCorner && brand && brand !== 'Al Mumtaz');

  const cornerOverlay = (
    <>
      {/* Subtle Bottom Scrim for High-Contrast Corner Spec & Brand Legibility */}
      {(variantBadge || showRealBrand) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/55 via-slate-950/15 to-transparent z-10"
        />
      )}

      {/* Corner Variant Spec Stamp (e.g. 55" · QLED on TV corner, 1.5 TON on AC corner) */}
      {variantBadge && (
        <div
          className={`pointer-events-none absolute z-20 ${
            badgeSize === 'lg'
              ? 'bottom-3 left-3 px-3 py-1.5 rounded-lg text-xs'
              : 'bottom-1.5 left-1.5 px-2 py-0.5 rounded-md text-[9.5px]'
          } bg-slate-950/92 text-white font-mono font-extrabold tracking-wide border border-white/25 shadow-md leading-tight`}
        >
          {variantBadge}
        </div>
      )}

      {/* Opposite-Corner Brand Emblem Pill */}
      {showRealBrand && (
        <div
          className={`pointer-events-none absolute z-20 ${
            badgeSize === 'lg'
              ? 'bottom-3 right-3 px-2.5 py-1 rounded-lg'
              : 'bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md'
          } bg-white/95 border border-white/90 shadow-sm`}
        >
          <ManufacturerBrandLogo brand={brand} size={badgeSize === 'lg' ? 'sm' : 'xs'} />
        </div>
      )}
    </>
  );

  if (resolvedUrl && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-white/45 flex items-center justify-center ${className}`}>
        <img
          src={resolvedUrl}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        {cornerOverlay}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-slate-50/90 via-slate-100/85 to-slate-200/85 flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <div
        className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-slate-200/80 flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-105"
        style={{ color: accent }}
      >
        <CategoryIcon name={getCategoryIconName(category)} className="w-7 h-7" />
      </div>
      <div className="font-display font-extrabold text-sm tracking-wide uppercase text-slate-900">
        {brand}
      </div>
      <div className="text-[11px] font-medium text-slate-500 mt-0.5 line-clamp-1 max-w-[90%]">
        {category}
      </div>
      <div className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 bg-white/90 border border-slate-200 rounded-md px-2 py-0.5">
        <ShieldCheck className="w-3 h-3 text-[#16A34A]" />
        <span>Official Sealed Unit</span>
      </div>
      {cornerOverlay}
    </div>
  );
};
