import React, { useId } from 'react';

interface BrandLogoProps {
  className?: string;
}

/**
 * Al Mumtaz Group of Electronics store emblem (circuit-ring delta prism logo).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-9 h-9' }) => {
  const uid = useId().replace(/:/g, '');
  const ringGrad = `alm-ring-${uid}`;
  const indigo = `alm-ind-${uid}`;
  const cyan = `alm-cyn-${uid}`;
  const red = `alm-red-${uid}`;

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Al Mumtaz Electronics Logo"
    >
      <defs>
        <linearGradient id={ringGrad} x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#2F55FF" />
        </linearGradient>
        <linearGradient id={indigo} x1="50%" y1="0%" x2="10%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="50%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#091034" />
        </linearGradient>
        <linearGradient id={cyan} x1="15%" y1="5%" x2="90%" y2="95%">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="45%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
        <linearGradient id={red} x1="0%" y1="50%" x2="100%" y2="20%">
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="55%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="88" fill="none" stroke={`url(#${ringGrad})`} strokeWidth="14" />
      <circle
        cx="100"
        cy="100"
        r="88"
        fill="none"
        stroke="#7DD3FC"
        strokeWidth="2"
        strokeDasharray="24 10 8 12"
      />
      <polygon points="100,28 32,142 54,136 90,62" fill={`url(#${indigo})`} />
      <polygon points="100,28 168,142 150,128 98,46" fill={`url(#${cyan})`} />
      <polygon points="32,142 142,118 168,142" fill={`url(#${red})`} />
    </svg>
  );
};
