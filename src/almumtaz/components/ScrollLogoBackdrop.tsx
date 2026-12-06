import React, { useEffect, useId, useRef } from 'react';
import { useLocation } from 'react-router-dom';

interface PieceSpec {
  id: string;
  /** Scroll fraction (0..0.58) when this piece begins detaching */
  start: number;
  /** Scroll fraction (0..0.58) when this piece hits its break limit */
  end: number;
  /** Max outward translation at break limit (SVG units) */
  tx: number;
  ty: number;
  /** Max rotation at break limit (degrees) */
  rot: number;
  /** Scale at break limit */
  scale: number;
  /** Orbital sweep arc during reassembly phase */
  arcX: number;
  arcY: number;
  /** Initial post-load shatter offset (rearranges to 0 right after loading completes) */
  loadTx: number;
  loadTy: number;
  loadRot: number;
}

/**
 * 16 sequential vector pieces of the Al Mumtaz circuit-ring delta logo.
 * Lifecycle:
 * 1) Right after loading completes: starts briefly fractured & smoothly rearranges into the unified logo.
 * 2) Scroll 0% -> 58%: breaks apart piece-by-piece slowly up to a clean limit; freezes instantly if scroll stops.
 * 3) Scroll 60% -> 95%: broken pieces smoothly orbit & rearrange back into the locked logo by the bottom!
 */
const PIECE_SPECS: PieceSpec[] = [
  // 6 Outer circuit ring arcs (break one-by-one first)
  { id: 'ring-1', start: 0.00, end: 0.20, tx: 46, ty: -48, rot: 24, scale: 1.05, arcX: 18, arcY: 16, loadTx: 38, loadTy: -42, loadRot: 20 },
  { id: 'ring-2', start: 0.04, end: 0.24, tx: 68, ty: 16, rot: 30, scale: 1.04, arcX: -14, arcY: 22, loadTx: 56, loadTy: 14, loadRot: 26 },
  { id: 'ring-3', start: 0.08, end: 0.28, tx: 16, ty: 70, rot: -26, scale: 1.05, arcX: -22, arcY: -12, loadTx: 14, loadTy: 58, loadRot: -22 },
  { id: 'ring-4', start: 0.12, end: 0.32, tx: -64, ty: 40, rot: -32, scale: 1.04, arcX: -12, arcY: -22, loadTx: -52, loadTy: 32, loadRot: -28 },
  { id: 'ring-5', start: 0.16, end: 0.36, tx: -68, ty: -30, rot: -28, scale: 1.05, arcX: 16, arcY: -18, loadTx: -54, loadTy: -26, loadRot: -24 },
  { id: 'ring-6', start: 0.20, end: 0.40, tx: -12, ty: -68, rot: 22, scale: 1.05, arcX: 24, arcY: 12, loadTx: -10, loadTy: -54, loadRot: 18 },

  // 2 Inner metallic bevels
  { id: 'bevel-1', start: 0.24, end: 0.44, tx: 54, ty: -38, rot: 38, scale: 1.07, arcX: -16, arcY: 16, loadTx: 44, loadTy: -30, loadRot: 32 },
  { id: 'bevel-2', start: 0.27, end: 0.47, tx: -54, ty: 38, rot: -36, scale: 1.07, arcX: 16, arcY: -16, loadTx: -44, loadTy: 30, loadRot: -30 },

  // 3 Primary faceted delta prism blades
  { id: 'blade-cyan', start: 0.30, end: 0.52, tx: 70, ty: -40, rot: 26, scale: 1.03, arcX: 20, arcY: 18, loadTx: 58, loadTy: -34, loadRot: 22 },
  { id: 'blade-indigo', start: 0.35, end: 0.56, tx: -72, ty: -26, rot: -28, scale: 1.03, arcX: -18, arcY: 20, loadTx: -58, loadTy: -22, loadRot: -24 },
  { id: 'blade-red', start: 0.40, end: 0.60, tx: 18, ty: 70, rot: -20, scale: 1.05, arcX: -16, arcY: -22, loadTx: 14, loadTy: 56, loadRot: -16 },

  // 5 Crystalline micro-shards
  { id: 'shard-1', start: 0.14, end: 0.42, tx: -94, ty: -76, rot: -72, scale: 1.2, arcX: 28, arcY: -14, loadTx: -76, loadTy: -60, loadRot: -58 },
  { id: 'shard-2', start: 0.22, end: 0.48, tx: 96, ty: -68, rot: 78, scale: 1.18, arcX: 16, arcY: 28, loadTx: 78, loadTy: -54, loadRot: 62 },
  { id: 'shard-3', start: 0.32, end: 0.56, tx: 90, ty: 74, rot: -66, scale: 1.22, arcX: -28, arcY: 14, loadTx: 72, loadTy: 60, loadRot: -52 },
  { id: 'shard-4', start: 0.38, end: 0.58, tx: -90, ty: 72, rot: 70, scale: 1.18, arcX: -16, arcY: -28, loadTx: -72, loadTy: 58, loadRot: 56 },
  { id: 'shard-5', start: 0.44, end: 0.60, tx: 0, ty: -96, rot: 52, scale: 1.15, arcX: 24, arcY: 18, loadTx: 0, loadTy: -74, loadRot: 44 },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Scroll-Scrubbed & Post-Load Rearranging Brand Logo Backdrop
 * - Visible across the entire site behind frosted-transparent cards & sections.
 * - Rearranges smoothly from broken pieces right after the loading screen finishes.
 * - Breaks piece-by-one slowly with scroll up to a clean limit, pauses cleanly when scroll stops,
 *   and rearranges back into a unified logo toward the bottom of the page.
 */
export const ScrollLogoBackdrop: React.FC = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const uid = useId().replace(/:/g, '');

  const pieceRefs = useRef<Record<string, SVGGElement | null>>({});
  const stageRef = useRef<HTMLDivElement | null>(null);
  const coreGlowRef = useRef<SVGCircleElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isAdmin) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isAutostart =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1';

    let currentScrollP = 0;
    let targetScrollP = 0;
    const INTRO_DURATION_MS = 1650;
    let introStartMs =
      prefersReduced || isAutostart ? performance.now() - INTRO_DURATION_MS : performance.now();
    let rafId: number | null = null;

    const computeScrollProgress = (): number => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      return clamp01(scrollTop / maxScroll);
    };

    const applyToDom = (p: number, nowMs: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (prefersReduced) return false;

      // Post-loading rearrange factor: starts broken (1.0) right after loading finishes, then smoothly locks into place (0.0)
      const introElapsed = Math.max(0, nowMs - introStartMs);
      const introProgress = clamp01(introElapsed / INTRO_DURATION_MS);
      const postLoadBrokenFactor = Math.pow(1 - introProgress, 2.3);

      // Subtle architectural stage rotation & breathing driven by scroll + post-load settle
      if (stageRef.current) {
        const stageRot = (p * 16 - postLoadBrokenFactor * 14).toFixed(3);
        const stageScale = (1 + Math.sin(p * Math.PI) * 0.08 + postLoadBrokenFactor * 0.06).toFixed(4);
        stageRef.current.style.transform = `rotate(${stageRot}deg) scale(${stageScale})`;
      }

      // Scroll-driven rearrangement curve:
      // Break phase: 0..0.60, Rearrange-back phase: 0.62..0.95
      const reassembleT = smoothstep(0.62, 0.95, p);
      const orbitalArc = Math.sin(reassembleT * Math.PI);

      if (coreGlowRef.current) {
        const breakGlow = smoothstep(0.18, 0.56, p) * (1 - reassembleT * 0.55);
        const coreScale = 0.72 + breakGlow * 0.6 + postLoadBrokenFactor * 0.35;
        const coreOpacity = 0.14 + breakGlow * 0.38 + postLoadBrokenFactor * 0.25;
        coreGlowRef.current.style.opacity = coreOpacity.toFixed(3);
        coreGlowRef.current.style.transform = `scale(${coreScale.toFixed(3)})`;
      }

      for (const spec of PIECE_SPECS) {
        const el = pieceRefs.current[spec.id];
        if (!el) continue;

        const rawBreak = smoothstep(spec.start, spec.end, p);
        // Multiply by (1 - reassembleT) so broken pieces rearrange back into formation at lower scroll
        const scrollBreak = rawBreak * (1 - reassembleT);

        const x =
          spec.tx * scrollBreak +
          spec.arcX * orbitalArc +
          spec.loadTx * postLoadBrokenFactor;
        const y =
          spec.ty * scrollBreak +
          spec.arcY * orbitalArc +
          spec.loadTy * postLoadBrokenFactor;
        const r =
          spec.rot * scrollBreak +
          spec.loadRot * postLoadBrokenFactor;
        const s =
          1 +
          (spec.scale - 1) * scrollBreak +
          0.08 * postLoadBrokenFactor;

        el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      }

      return introProgress < 1;
    };

    const tick = (nowMs: number) => {
      const diff = targetScrollP - currentScrollP;
      const scrollSettled = Math.abs(diff) < 0.00025;
      currentScrollP = scrollSettled ? targetScrollP : currentScrollP + diff * 0.16;

      const introStillRunning = applyToDom(currentScrollP, nowMs);

      if (scrollSettled && !introStillRunning) {
        rafId = null;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScrollOrResize = () => {
      targetScrollP = computeScrollProgress();
      ensureLoop();
    };

    const onLoaderFinished = () => {
      if (prefersReduced) return;
      introStartMs = performance.now();
      targetScrollP = computeScrollProgress();
      currentScrollP = targetScrollP;
      ensureLoop();
    };

    targetScrollP = computeScrollProgress();
    currentScrollP = targetScrollP;
    ensureLoop();

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('almumtaz:loader-finished', onLoaderFinished);

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('almumtaz:loader-finished', onLoaderFinished);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isAdmin, location.pathname, location.search]);

  if (isAdmin) return null;

  const ringGrad = `bg-ring-${uid}`;
  const indigoOuter = `bg-ind-o-${uid}`;
  const indigoInner = `bg-ind-i-${uid}`;
  const cyanOuter = `bg-cyn-o-${uid}`;
  const cyanInner = `bg-cyn-i-${uid}`;
  const redTop = `bg-red-t-${uid}`;
  const redBot = `bg-red-b-${uid}`;
  const coreRadial = `bg-core-${uid}`;

  return (
    <>
      {/* Ultra-slim Scroll Progress Rail synchronized with logo animation */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2.5px] pointer-events-none bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#2F55FF] via-[#0EA5E9] to-[#E11D48] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Fixed Background Scroll-Driven Breaking & Rearranging Logo Art */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden flex items-center justify-center select-none"
      >
        {/* Subtle studio radial ambient glow */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(47,85,255,0.08) 0%, rgba(14,165,233,0.045) 38%, rgba(246,248,252,0) 74%)',
          }}
        />

        {/* High-Visibility Sculptural Emblem Stage (Shines through translucent front cards) */}
        <div
          ref={stageRef}
          className="relative w-[min(88vw,700px)] h-[min(88vw,700px)] max-h-[84vh] max-w-[84vh] opacity-[0.34] sm:opacity-[0.38]"
        >
          <svg
            viewBox="-95 -95 390 390"
            className="w-full h-full overflow-hidden"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id={ringGrad} x1="10%" y1="10%" x2="90%" y2="90%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="30%" stopColor="#0284C7" />
                <stop offset="56%" stopColor="#1E3A8A" />
                <stop offset="82%" stopColor="#2F55FF" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>

              <linearGradient id={indigoOuter} x1="50%" y1="0%" x2="10%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="35%" stopColor="#2541B2" />
                <stop offset="80%" stopColor="#132263" />
                <stop offset="100%" stopColor="#091034" />
              </linearGradient>
              <linearGradient id={indigoInner} x1="80%" y1="15%" x2="20%" y2="95%">
                <stop offset="0%" stopColor="#3B5BFF" />
                <stop offset="55%" stopColor="#1E3A8A" />
                <stop offset="100%" stopColor="#0B153D" />
              </linearGradient>

              <linearGradient id={cyanOuter} x1="15%" y1="5%" x2="90%" y2="95%">
                <stop offset="0%" stopColor="#BAE6FD" />
                <stop offset="28%" stopColor="#38BDF8" />
                <stop offset="70%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#0369A1" />
              </linearGradient>
              <linearGradient id={cyanInner} x1="10%" y1="10%" x2="90%" y2="90%">
                <stop offset="0%" stopColor="#0EA5E9" />
                <stop offset="55%" stopColor="#0C4A6E" />
                <stop offset="100%" stopColor="#172554" />
              </linearGradient>

              <linearGradient id={redTop} x1="0%" y1="50%" x2="100%" y2="20%">
                <stop offset="0%" stopColor="#991B1B" />
                <stop offset="35%" stopColor="#EF4444" />
                <stop offset="68%" stopColor="#F87171" />
                <stop offset="100%" stopColor="#991B1B" />
              </linearGradient>
              <linearGradient id={redBot} x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#7F1D1D" />
                <stop offset="48%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#7F1D1D" />
              </linearGradient>

              <radialGradient id={coreRadial} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.72" />
                <stop offset="55%" stopColor="#2F55FF" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#2F55FF" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Inner Core Energy Field */}
            <circle
              ref={coreGlowRef}
              cx="100"
              cy="102"
              r="72"
              fill={`url(#${coreRadial})`}
              style={{ transformOrigin: '100px 102px', opacity: 0.14 }}
            />

            {/* 6 SEGMENTED OUTER CIRCUIT RING ARCS */}
            <g ref={(el) => { pieceRefs.current['ring-1'] = el; }} style={{ transformOrigin: '145px 42px' }}>
              <path d="M 100 11 A 89 89 0 0 1 177.1 55.5" fill="none" stroke={`url(#${ringGrad})`} strokeWidth="14" strokeLinecap="butt" />
              <path d="M 100 11 A 89 89 0 0 1 177.1 55.5" fill="none" stroke="#0B1F54" strokeWidth="6" strokeOpacity="0.55" />
              <path d="M 105 11.4 A 89 89 0 0 1 174 52" fill="none" stroke="#7DD3FC" strokeWidth="1.6" strokeDasharray="16 8 6 10" />
              <circle cx="144" cy="23" r="3" fill="#38BDF8" />
            </g>

            <g ref={(el) => { pieceRefs.current['ring-2'] = el; }} style={{ transformOrigin: '184px 112px' }}>
              <path d="M 177.1 55.5 A 89 89 0 0 1 177.1 144.5" fill="none" stroke={`url(#${ringGrad})`} strokeWidth="14" strokeLinecap="butt" />
              <path d="M 177.1 55.5 A 89 89 0 0 1 177.1 144.5" fill="none" stroke="#0B1F54" strokeWidth="6" strokeOpacity="0.55" />
              <path d="M 178 60 A 89 89 0 0 1 178 140" fill="none" stroke="#7DD3FC" strokeWidth="1.6" strokeDasharray="14 9 5 12" />
              <circle cx="187" cy="100" r="2.8" fill="#67E8F9" />
            </g>

            <g ref={(el) => { pieceRefs.current['ring-3'] = el; }} style={{ transformOrigin: '100px 188px' }}>
              <path d="M 177.1 144.5 A 89 89 0 0 1 100 189" fill="none" stroke={`url(#${ringGrad})`} strokeWidth="14" strokeLinecap="butt" />
              <path d="M 177.1 144.5 A 89 89 0 0 1 100 189" fill="none" stroke="#0B1F54" strokeWidth="6" strokeOpacity="0.55" />
              <path d="M 173 149 A 89 89 0 0 1 104 188.5" fill="none" stroke="#7DD3FC" strokeWidth="1.6" strokeDasharray="18 8 6 12" />
            </g>

            <g ref={(el) => { pieceRefs.current['ring-4'] = el; }} style={{ transformOrigin: '26px 142px' }}>
              <path d="M 100 189 A 89 89 0 0 1 22.9 144.5" fill="none" stroke={`url(#${ringGrad})`} strokeWidth="14" strokeLinecap="butt" />
              <path d="M 100 189 A 89 89 0 0 1 22.9 144.5" fill="none" stroke="#0B1F54" strokeWidth="6" strokeOpacity="0.55" />
              <path d="M 96 188.5 A 89 89 0 0 1 27 149" fill="none" stroke="#7DD3FC" strokeWidth="1.6" strokeDasharray="14 10 5 10" />
              <circle cx="56" cy="177" r="2.8" fill="#38BDF8" />
            </g>

            <g ref={(el) => { pieceRefs.current['ring-5'] = el; }} style={{ transformOrigin: '24px 62px' }}>
              <path d="M 22.9 144.5 A 89 89 0 0 1 22.9 55.5" fill="none" stroke={`url(#${ringGrad})`} strokeWidth="14" strokeLinecap="butt" />
              <path d="M 22.9 144.5 A 89 89 0 0 1 22.9 55.5" fill="none" stroke="#0B1F54" strokeWidth="6" strokeOpacity="0.55" />
              <path d="M 22 140 A 89 89 0 0 1 22 60" fill="none" stroke="#7DD3FC" strokeWidth="1.6" strokeDasharray="16 8 6 10" />
              <circle cx="13" cy="100" r="2.8" fill="#67E8F9" />
            </g>

            <g ref={(el) => { pieceRefs.current['ring-6'] = el; }} style={{ transformOrigin: '100px 12px' }}>
              <path d="M 22.9 55.5 A 89 89 0 0 1 100 11" fill="none" stroke={`url(#${ringGrad})`} strokeWidth="14" strokeLinecap="butt" />
              <path d="M 22.9 55.5 A 89 89 0 0 1 100 11" fill="none" stroke="#0B1F54" strokeWidth="6" strokeOpacity="0.55" />
              <path d="M 27 52 A 89 89 0 0 1 95 11.4" fill="none" stroke="#7DD3FC" strokeWidth="1.6" strokeDasharray="18 9 5 10" />
            </g>

            {/* 2 INNER METALLIC BEVEL ARCS */}
            <g ref={(el) => { pieceRefs.current['bevel-1'] = el; }} style={{ transformOrigin: '100px 100px' }}>
              <path d="M 100 18 A 82 82 0 0 1 172 138" fill="none" stroke="#38BDF8" strokeWidth="1.7" strokeDasharray="22 8 6 8" strokeOpacity="0.85" />
            </g>
            <g ref={(el) => { pieceRefs.current['bevel-2'] = el; }} style={{ transformOrigin: '100px 100px' }}>
              <path d="M 100 182 A 82 82 0 0 1 28 62" fill="none" stroke="#2F55FF" strokeWidth="1.7" strokeDasharray="20 9 5 9" strokeOpacity="0.85" />
            </g>

            {/* 3 FACETED DELTA PRISM BLADES */}
            <g ref={(el) => { pieceRefs.current['blade-indigo'] = el; }} style={{ transformOrigin: '66px 86px' }}>
              <polygon points="100,28 32,142 50,136 86,62" fill={`url(#${indigoOuter})`} />
              <polygon points="100,28 86,62 50,136 66,130 92,58" fill={`url(#${indigoInner})`} />
              <polyline points="32,142 100,28" fill="none" stroke="#93C5FD" strokeWidth="1.4" />
              <polyline points="54,126 73,90 79,90 87,74" fill="none" stroke="#60A5FA" strokeWidth="1.1" />
            </g>

            <g ref={(el) => { pieceRefs.current['blade-cyan'] = el; }} style={{ transformOrigin: '134px 86px' }}>
              <polygon points="99,45 89,58 143,125 153,127" fill={`url(#${cyanInner})`} />
              <polygon points="100,28 168,142 152,126 99,45" fill={`url(#${cyanOuter})`} />
              <polyline points="100,28 152,126 168,142" fill="none" stroke="#E0F2FE" strokeWidth="1.5" />
              <polyline points="104,48 122,78 119,82 138,113" fill="none" stroke="#BAE6FD" strokeWidth="1.1" />
            </g>

            <g ref={(el) => { pieceRefs.current['blade-red'] = el; }} style={{ transformOrigin: '100px 134px' }}>
              <polygon points="32,142 141,117 151,131" fill={`url(#${redTop})`} />
              <polygon points="32,142 151,131 168,142" fill={`url(#${redBot})`} />
              <polygon points="141,117 168,142 151,131" fill="#7F1D1D" />
              <polyline points="36,141 141,117" fill="none" stroke="#FECACA" strokeWidth="1.4" />
              <polyline points="72,137 112,131 118,127 137,125" fill="none" stroke="#FCA5A5" strokeWidth="1.05" />
            </g>

            {/* 5 CRYSTALLINE CIRCUIT SHARDS */}
            <g ref={(el) => { pieceRefs.current['shard-1'] = el; }} style={{ transformOrigin: '62px 48px' }}>
              <polygon points="52,44 72,34 64,56" fill="#2541B2" />
              <polyline points="54,44 70,36" fill="none" stroke="#93C5FD" strokeWidth="1" />
            </g>
            <g ref={(el) => { pieceRefs.current['shard-2'] = el; }} style={{ transformOrigin: '140px 50px' }}>
              <polygon points="130,38 152,48 136,60" fill="#0EA5E9" />
              <polyline points="132,40 150,48" fill="none" stroke="#E0F2FE" strokeWidth="1" />
            </g>
            <g ref={(el) => { pieceRefs.current['shard-3'] = el; }} style={{ transformOrigin: '146px 146px' }}>
              <polygon points="136,138 158,144 144,160" fill="#DC2626" />
              <polyline points="138,140 156,144" fill="none" stroke="#FECACA" strokeWidth="1" />
            </g>
            <g ref={(el) => { pieceRefs.current['shard-4'] = el; }} style={{ transformOrigin: '54px 146px' }}>
              <polygon points="42,144 64,136 58,158" fill="#1E3A8A" />
              <polyline points="44,144 62,138" fill="none" stroke="#93C5FD" strokeWidth="1" />
            </g>
            <g ref={(el) => { pieceRefs.current['shard-5'] = el; }} style={{ transformOrigin: '100px 36px' }}>
              <polygon points="100,20 110,38 90,38" fill="#38BDF8" />
            </g>
          </svg>
        </div>
      </div>
    </>
  );
};
