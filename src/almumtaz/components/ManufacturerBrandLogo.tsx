import React from 'react';

interface BrandStyle {
  primary: string;
  secondary: string;
  tagline: string;
  wordmarkCase?: 'upper' | 'title';
  italic?: boolean;
  serif?: boolean;
}

const BRAND_STYLES: Record<string, BrandStyle> = {
  Haier: { primary: '#005AAA', secondary: '#0EA5E9', tagline: 'Inspired Living' },
  Dawlance: { primary: '#D32F2F', secondary: '#991B1B', tagline: 'Reliable Hai' },
  Gree: { primary: '#0369A1', secondary: '#0284C7', tagline: 'Zero Carbon Tech', wordmarkCase: 'upper' },
  TCL: { primary: '#E11D48', secondary: '#111827', tagline: 'Inspire Greatness', wordmarkCase: 'upper', italic: true },
  AUX: { primary: '#1D4ED8', secondary: '#1E3A8A', tagline: 'Smart Air Tech', wordmarkCase: 'upper' },
  Orient: { primary: '#0F766E', secondary: '#14B8A6', tagline: 'Live In Innovation' },
  PEL: { primary: '#B91C1C', secondary: '#1E293B', tagline: 'Change Your Life', wordmarkCase: 'upper' },
  Hisense: { primary: '#00A699', secondary: '#0F766E', tagline: 'Laser & ULED' },
  Kenwood: { primary: '#DC2626', secondary: '#0F172A', tagline: 'eInverter Home', wordmarkCase: 'upper' },
  Ecostar: { primary: '#0284C7', secondary: '#16A34A', tagline: 'Eco Smart Tech' },
  Samsung: { primary: '#1428A0', secondary: '#1E40AF', tagline: 'Digital Appliances', wordmarkCase: 'upper' },
  LG: { primary: '#A50034', secondary: '#374151', tagline: "Life's Good", wordmarkCase: 'upper' },
  Sony: { primary: '#0F172A', secondary: '#334155', tagline: 'BRAVIA Cinema', wordmarkCase: 'upper', serif: true },
  Midea: { primary: '#009FE3', secondary: '#0369A1', tagline: 'Make Yourself Home' },
  'Changhong Ruba': { primary: '#1D4ED8', secondary: '#DC2626', tagline: 'Smart Living' },
  Canon: { primary: '#DC2626', secondary: '#7F1D1D', tagline: 'Water Heating' },
  'Super Asia': { primary: '#047857', secondary: '#065F46', tagline: 'Trusted Homeware' },
  Boss: { primary: '#1E293B', secondary: '#D97706', tagline: 'Home Comfort', wordmarkCase: 'upper' },
  GFC: { primary: '#1E3A8A', secondary: '#DC2626', tagline: 'AC/DC Cooling', wordmarkCase: 'upper' },
  Royal: { primary: '#4338CA', secondary: '#6366F1', tagline: 'Air & Fans' },
  Anex: { primary: '#B45309', secondary: '#78350F', tagline: 'Kitchen Craft', wordmarkCase: 'upper' },
  Westpoint: { primary: '#B91C1C', secondary: '#0F172A', tagline: 'France Kitchen' },
  Cherry: { primary: '#BE123C', secondary: '#9F1239', tagline: 'Instant Geysers' },
  Rays: { primary: '#EA580C', secondary: '#C2410C', tagline: 'Solar Cooling' },
  Toyo: { primary: '#0369A1', secondary: '#0F172A', tagline: 'Room Coolers', wordmarkCase: 'upper' },
  Nasgas: { primary: '#B91C1C', secondary: '#EA580C', tagline: 'Gas & Cooling' },
  Xiaomi: { primary: '#FF6900', secondary: '#C2410C', tagline: 'Redmi & Smart' },
  Vivo: { primary: '#2563EB', secondary: '#1D4ED8', tagline: '5G Smartphones' },
  Tecno: { primary: '#1D4ED8', secondary: '#0EA5E9', tagline: 'Spark & Camon', wordmarkCase: 'upper' },
  Sparx: { primary: '#7C3AED', secondary: '#4F46E5', tagline: 'Edge Series', wordmarkCase: 'upper' },
  Yadea: { primary: '#16A34A', secondary: '#15803D', tagline: 'TTFAR Graphene EV', wordmarkCase: 'upper' },
  United: { primary: '#D32F2F', secondary: '#0F172A', tagline: 'EV Mobility' },
  Honda: { primary: '#CC0000', secondary: '#1E293B', tagline: 'Power of Dreams', wordmarkCase: 'upper' },
  Octa: { primary: '#0F172A', secondary: '#2563EB', tagline: 'Smart Living', wordmarkCase: 'upper' },
  Nobel: { primary: '#1E40AF', secondary: '#0284C7', tagline: 'Home Display' },
};

export function getBrandStyle(brand: string): BrandStyle {
  return (
    BRAND_STYLES[brand] || {
      primary: '#1E3A8A',
      secondary: '#2F55FF',
      tagline: 'Official Warranty',
    }
  );
}

function BrandEmblemSvg({
  brand,
  primary,
  secondary,
  className = 'w-4 h-4',
}: {
  brand: string;
  primary: string;
  secondary: string;
  className?: string;
}) {
  const b = brand.toLowerCase();
  if (b === 'haier') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill={primary} />
        <path d="M7 6.5v11M17 6.5v11M7 12h10" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (b === 'dawlance') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M4 4h8a8 8 0 0 1 0 16H4V4Z" fill={primary} />
        <path d="M8.5 8.5h3a3.5 3.5 0 0 1 0 7h-3v-7Z" fill="#fff" />
      </svg>
    );
  }
  if (b === 'tcl') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="3" fill={primary} />
        <path d="M5.5 9h5M8 9v6M13.5 9.5a2.5 2.5 0 1 0 0 5M17.5 9v6h3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (b === 'lg') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill={primary} />
        <path d="M12 6.5v6h3.5M17.5 11.5a5.5 5.5 0 1 1-4-5.2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="9.5" cy="9.5" r="1" fill="#fff" />
      </svg>
    );
  }
  if (b === 'samsung') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="10.5" ry="6.5" transform="rotate(-12 12 12)" fill={primary} />
        <path d="M7.5 12h9" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (b === 'yadea') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill={primary} />
        <path d="M7.5 7.5 12 12.5l4.5-5M12 12.5V17.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (b === 'xiaomi') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="6" fill={primary} />
        <path d="M6.5 16V9.5c0-1 .8-1.5 2-1.5H12c1.2 0 2 .6 2 1.8V16M10 16v-4.5M17.5 8v8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (b === 'gree' || b === 'orient' || b === 'hisense' || b === 'midea') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill={primary} />
        <path d="M7.5 14.5c2-4 7-4 9-5-1.5 4.5-5.5 6.5-9 5Z" fill="#fff" />
        <circle cx="15.5" cy="8.5" r="1.5" fill={secondary === primary ? '#BAE6FD' : '#fff'} />
      </svg>
    );
  }
  if (b === 'honda' || b === 'united') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="2" y="3" width="20" height="18" rx="4" fill={primary} />
        <path d="M6.5 15.5 12 7l5.5 8.5M8.5 13h7" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill={primary} />
      <path d="M7 16.5 12 6.5l5 10" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="14" r="1.4" fill={secondary === primary ? '#fff' : '#F8FAFC'} />
    </svg>
  );
}

interface ManufacturerBrandLogoProps {
  brand: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const ManufacturerBrandLogo: React.FC<ManufacturerBrandLogoProps> = ({
  brand,
  size = 'sm',
  showTagline = false,
  className = '',
}) => {
  const style = getBrandStyle(brand);
  const label = style.wordmarkCase === 'upper' ? brand.toUpperCase() : brand;

  const sizeConfig = {
    xs: { icon: 'w-3.5 h-3.5', text: 'text-[10px]', gap: 'gap-1' },
    sm: { icon: 'w-6 h-6', text: 'text-[12px]', gap: 'gap-2' },
    md: { icon: 'w-7 h-7', text: 'text-sm', gap: 'gap-2.5' },
    lg: { icon: 'w-9 h-9', text: 'text-base', gap: 'gap-3' },
  }[size];

  return (
    <span className={`inline-flex items-center ${sizeConfig.gap} min-w-0 ${className}`}>
      <BrandEmblemSvg
        brand={brand}
        primary={style.primary}
        secondary={style.secondary}
        className={`${sizeConfig.icon} shrink-0`}
      />
      <span className="min-w-0 flex flex-col leading-none">
        <span
          style={{ color: style.primary }}
          className={`font-display font-extrabold tracking-tight truncate ${sizeConfig.text} ${
            style.italic ? 'italic' : ''
          } ${style.serif ? 'tracking-widest' : ''}`}
        >
          {label}
        </span>
        {showTagline && (
          <span className="text-[9.5px] font-medium text-slate-500 truncate mt-0.5">
            {style.tagline}
          </span>
        )}
      </span>
    </span>
  );
};
