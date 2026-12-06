'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { RunningCatLoader } from '@/components/RunningCatLoader';

const CAT_LOADER_EVENT = 'zh-cat-route-loader';
const CAT_SERVICE_EVENT = 'zh-cat-service-state';
const CAT_VIEW_MOUNTED_EVENT = 'zh-cat-view-mounted';

const activeServiceLoads = new Set<string>();

export function triggerCatLoader(
  label = 'Opening tool...',
  autoDismissMs?: number,
  targetPathname?: string,
) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{
      label: string;
      autoDismissMs?: number;
      targetPathname?: string;
    }>(CAT_LOADER_EVENT, {
      detail: { label, autoDismissMs, targetPathname },
    }),
  );
}

export function beginServiceLoad(serviceId: string, label?: string) {
  if (typeof window === 'undefined') return;
  activeServiceLoads.add(serviceId);
  window.dispatchEvent(
    new CustomEvent<{ label?: string }>(CAT_SERVICE_EVENT, {
      detail: { label },
    }),
  );
}

export function finishServiceLoad(serviceId: string) {
  if (typeof window === 'undefined') return;
  activeServiceLoads.delete(serviceId);
  window.dispatchEvent(new CustomEvent(CAT_SERVICE_EVENT));
}

export function notifyPageViewMounted() {
  if (typeof window === 'undefined') return;
  // Defer by 1 macrotask so all useEffect hooks in the current React commit
  // (including child beginServiceLoad calls and Next.js history.pushState) finish first.
  window.setTimeout(() => {
    window.dispatchEvent(
      new CustomEvent<{ pathname: string }>(CAT_VIEW_MOUNTED_EVENT, {
        detail: { pathname: window.location.pathname },
      }),
    );
  }, 0);
}

export function SitePreloader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [stageLabel, setStageLabel] = useState('Loading...');

  const navTimeoutRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const isInitialPageReadyRef = useRef(false);
  const waitingForViewMountRef = useRef(false);
  const targetPathnameRef = useRef<string | null>(null);
  const isCustomDismissActiveRef = useRef(false);
  const prevPathnameRef = useRef(pathname);

  const clearTimers = useCallback(() => {
    if (navTimeoutRef.current !== null) {
      window.clearTimeout(navTimeoutRef.current);
      navTimeoutRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  const checkAndDismissIfComplete = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        settleTimerRef.current = window.setTimeout(() => {
          if (
            isInitialPageReadyRef.current &&
            !waitingForViewMountRef.current &&
            !isCustomDismissActiveRef.current &&
            activeServiceLoads.size === 0
          ) {
            setVisible(false);
          }
        }, 40);
      });
    });
  }, []);

  // 1. Wait until initial document/fonts and mounted service are ready (bounded so external fonts never hang startup)
  useEffect(() => {
    let cancelled = false;

    const runInitialLoad = async () => {
      const fontsReady =
        typeof document !== 'undefined' && 'fonts' in document
          ? Promise.race([
              document.fonts.ready.then(() => undefined).catch(() => undefined),
              new Promise<void>((r) => window.setTimeout(r, 400)),
            ])
          : Promise.resolve();

      await fontsReady;
      if (cancelled) return;
      isInitialPageReadyRef.current = true;
      checkAndDismissIfComplete();
    };

    void runInitialLoad();

    return () => {
      cancelled = true;
    };
  }, [checkAndDismissIfComplete]);

  // 2. Listen for route transitions, explicit view mount completion, and async service loading states
  useEffect(() => {
    const startLoader = (
      label: string,
      customDismissMs?: number,
      targetPathname?: string,
    ) => {
      clearTimers();
      setStageLabel(label);

      if (customDismissMs !== undefined) {
        waitingForViewMountRef.current = false;
        targetPathnameRef.current = null;
        isCustomDismissActiveRef.current = true;
        setVisible(true);
        navTimeoutRef.current = window.setTimeout(() => {
          isCustomDismissActiveRef.current = false;
          checkAndDismissIfComplete();
        }, customDismissMs);
        return;
      }

      // Real route navigation: wait until destination tool view explicitly mounts + all services finish
      isCustomDismissActiveRef.current = false;
      waitingForViewMountRef.current = true;
      targetPathnameRef.current = targetPathname || null;
      setVisible(true);

      // Safety fallback only if a navigation is cancelled or hangs beyond 15s
      navTimeoutRef.current = window.setTimeout(() => {
        waitingForViewMountRef.current = false;
        targetPathnameRef.current = null;
        checkAndDismissIfComplete();
      }, 15000);
    };

    const onCustomTrigger = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          label?: string;
          autoDismissMs?: number;
          targetPathname?: string;
        }>
      ).detail;
      startLoader(
        detail?.label || 'Opening tool...',
        detail?.autoDismissMs,
        detail?.targetPathname,
      );
    };

    const onServiceStateChange = (e: Event) => {
      const detail = (e as CustomEvent<{ label?: string }>).detail;
      if (activeServiceLoads.size > 0) {
        if (detail?.label) {
          setStageLabel(detail.label);
        }
        setVisible(true);
      } else {
        checkAndDismissIfComplete();
      }
    };

    const onViewMounted = (e: Event) => {
      const detail = (e as CustomEvent<{ pathname?: string }>).detail;
      const mountedPathname = detail?.pathname || window.location.pathname;

      // Ignore mount notifications from the previous route before navigation commits
      if (
        targetPathnameRef.current &&
        mountedPathname !== targetPathnameRef.current
      ) {
        return;
      }

      clearTimers();
      waitingForViewMountRef.current = false;
      targetPathnameRef.current = null;
      checkAndDismissIfComplete();
    };

    const onDocumentClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute('download') || anchor.target === '_blank') return;

      const rawHref = anchor.getAttribute('href') || '';
      if (
        !rawHref.startsWith('/') ||
        rawHref.startsWith('/api/') ||
        rawHref.endsWith('.pdf')
      ) {
        return;
      }

      const nextUrl = new URL(anchor.href, window.location.origin);
      if (nextUrl.origin !== window.location.origin) return;

      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return;
      }

      const customLabel = anchor.getAttribute('data-loader-label');
      const loaderLabel = customLabel
        ? customLabel
        : nextUrl.pathname === '/'
          ? 'Returning to categories...'
          : 'Opening tool...';
      const destinationPathname = nextUrl.pathname;

      // Defer state update to next macrotask so React & Next.js <Link> click transition starts without synchronous interruption
      window.setTimeout(() => {
        startLoader(loaderLabel, undefined, destinationPathname);
      }, 0);
    };

    window.addEventListener(CAT_LOADER_EVENT, onCustomTrigger);
    window.addEventListener(CAT_SERVICE_EVENT, onServiceStateChange);
    window.addEventListener(CAT_VIEW_MOUNTED_EVENT, onViewMounted);
    document.addEventListener('click', onDocumentClick, false);

    return () => {
      window.removeEventListener(CAT_LOADER_EVENT, onCustomTrigger);
      window.removeEventListener(CAT_SERVICE_EVENT, onServiceStateChange);
      window.removeEventListener(CAT_VIEW_MOUNTED_EVENT, onViewMounted);
      document.removeEventListener('click', onDocumentClick, false);
      clearTimers();
    };
  }, [clearTimers, checkAndDismissIfComplete]);

  // 3. Track pathname updates
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
    }
  }, [pathname]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cat-preloader-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            pointerEvents: 'none',
            transition: { duration: 0.14, ease: 'easeOut' },
          }}
          transition={{ duration: 0.08 }}
          className="fixed inset-0 z-[100]"
        >
          <RunningCatLoader label={stageLabel} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
