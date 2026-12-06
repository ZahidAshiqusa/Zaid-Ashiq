import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const LOADER_VIDEO_SRC = '/assets/aistudio/401379937_1795867943568690_a3d99a67.mp4';
const LOADER_POSTER_SRC = '/assets/aistudio/1795852651892_75d8db79.jpg';
const LOADER_EVENT_NAME = 'almumtaz:show-loader';

export type LoaderMode = 'visit' | 'category';

/**
 * Programmatically triggers the full-screen brand logo video loader
 * (e.g., when clicking any category on the homepage, header, or shop sidebar).
 */
export function triggerStoreLoader(mode: LoaderMode = 'category'): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname.startsWith('/almumtaz/admin')) return;
  window.dispatchEvent(new CustomEvent(LOADER_EVENT_NAME, { detail: { mode } }));
}

/**
 * Full-Screen Brand Logo Video Loader
 * - Plays the full logo video to completion on every store visit and page refresh.
 * - Plays the full logo video full-screen to completion whenever any category is clicked.
 * - Never blocks the hidden /admin control center.
 */
export const FirstVisitSplash: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    return !window.location.pathname.startsWith('/almumtaz/admin');
  });
  const [exiting, setExiting] = useState(false);
  const [mode, setMode] = useState<LoaderMode>('visit');
  const [runId, setRunId] = useState(1);
  const [videoFailed, setVideoFailed] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const exitingRef = useRef<boolean>(false);
  const lastTriggerAtRef = useRef<number>(0);
  const prevLocationKeyRef = useRef<string>(`${location.pathname}${location.search}`);

  const targetPlaybackRate = mode === 'visit' ? 1.5 : 2.25;

  const clearTimers = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (doneTimerRef.current !== null) {
      window.clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
  }, []);

  const finishLoader = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    clearTimers();
    setExiting(true);
    window.dispatchEvent(new CustomEvent('almumtaz:loader-finished'));
    doneTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      setExiting(false);
      exitingRef.current = false;
      document.body.style.overflow = '';
    }, 320);
  }, [clearTimers]);

  const startLoader = useCallback(
    (nextMode: LoaderMode) => {
      if (typeof window === 'undefined') return;
      if (window.location.pathname.startsWith('/almumtaz/admin')) return;

      const now = Date.now();
      if (now - lastTriggerAtRef.current < 260) return;
      lastTriggerAtRef.current = now;

      clearTimers();
      exitingRef.current = false;
      setMode(nextMode);
      setExiting(false);
      setVisible(true);
      setRunId((id) => id + 1);
    },
    [clearTimers]
  );

  // Hide immediately if user navigates into /admin
  useEffect(() => {
    if (!isAdminRoute || !visible) return;
    const t = window.setTimeout(() => {
      clearTimers();
      setVisible(false);
      setExiting(false);
      document.body.style.overflow = '';
    }, 0);
    return () => window.clearTimeout(t);
  }, [isAdminRoute, visible, clearTimers]);

  // Trigger full-screen logo loader when navigating to any category or returning home
  useEffect(() => {
    const currentKey = `${location.pathname}${location.search}`;
    const prevKey = prevLocationKeyRef.current;
    prevLocationKeyRef.current = currentKey;

    if (currentKey === prevKey) return;
    if (location.pathname.startsWith('/admin')) return;

    const params = new URLSearchParams(location.search);
    const hasCategoryContext =
      location.pathname === '/shop' &&
      (params.has('category') || params.has('brand') || params.has('sale') || params.toString() === '');

    if (hasCategoryContext || location.pathname === '/') {
      startLoader('category');
    }
  }, [location.pathname, location.search, startLoader]);

  // Listen for explicit category-click loader events (Home tabs, Header links, Shop sidebar)
  useEffect(() => {
    const handleCustomLoader = (e: Event) => {
      const custom = e as CustomEvent<{ mode?: LoaderMode }>;
      startLoader(custom.detail?.mode || 'category');
    };
    window.addEventListener(LOADER_EVENT_NAME, handleCustomLoader);
    return () => window.removeEventListener(LOADER_EVENT_NAME, handleCustomLoader);
  }, [startLoader]);

  const applyPlaybackRate = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    try {
      vid.playbackRate = targetPlaybackRate;
    } catch {
      // ignore if browser disallows changing playbackRate
    }
  }, [targetPlaybackRate]);

  // Start video playback from frame 0 and wait for full logo completion (onEnded)
  useEffect(() => {
    if (!visible || isAdminRoute) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || videoFailed) {
      safetyTimerRef.current = window.setTimeout(finishLoader, 1100);
      return () => {
        clearTimers();
        document.body.style.overflow = prevOverflow;
      };
    }

    const vid = videoRef.current;
    if (vid) {
      try {
        vid.pause();
        vid.currentTime = 0;
        vid.playbackRate = targetPlaybackRate;
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Autoplay blocked fallback: dismiss cleanly after short pause
            safetyTimerRef.current = window.setTimeout(finishLoader, 1600);
          });
        }
      } catch {
        safetyTimerRef.current = window.setTimeout(finishLoader, 1600);
      }
    }

    // Safety fallback strictly longer than full 8.04s video playback so the logo ALWAYS completes
    const fallbackMs = Math.ceil((8100 / targetPlaybackRate) + 1800);
    safetyTimerRef.current = window.setTimeout(finishLoader, fallbackMs);

    return () => {
      clearTimers();
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, runId, targetPlaybackRate, isAdminRoute, videoFailed, clearTimers, finishLoader]);

  if (!visible || isAdminRoute) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Al Mumtaz Group of Electronics"
      className={`fixed inset-0 z-[9999] w-screen h-screen bg-[#050811] flex items-center justify-center overflow-hidden select-none transition-opacity duration-300 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle HUD Skip Control */}
      <button
        type="button"
        onClick={finishLoader}
        className="clip-game-btn absolute top-4 right-4 z-20 min-h-[36px] px-4 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-cyan-200 hover:text-white bg-[#0B1224]/90 hover:bg-cyan-500/20 border border-cyan-400/35 transition-colors cursor-pointer"
      >
        Skip Intro
      </button>

      {/* Full-Screen Brand Logo Video (Plays Completely to End Frame) */}
      {videoFailed ? (
        <img
          src={LOADER_POSTER_SRC}
          alt="Al Mumtaz Group of Electronics"
          className="w-full h-full object-contain bg-[#050811]"
        />
      ) : (
        <video
          ref={videoRef}
          key={runId}
          src={LOADER_VIDEO_SRC}
          poster={LOADER_POSTER_SRC}
          autoPlay
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={applyPlaybackRate}
          onPlay={applyPlaybackRate}
          onEnded={() => {
            // Brief beat on the completed logo before dissolving into the page
            clearTimers();
            safetyTimerRef.current = window.setTimeout(finishLoader, 180);
          }}
          onError={() => setVideoFailed(true)}
          className="w-full h-full object-contain pointer-events-none bg-[#050811]"
        />
      )}
    </div>
  );
};
