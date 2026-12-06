'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface LoadingScreenProps {
  visible: boolean;
  progress: number;
  statusLabel: string;
  fullName: string;
}

export function LoadingScreen({
  visible,
  progress,
  statusLabel,
  fullName,
}: LoadingScreenProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="studio-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05070d] px-6"
        >
          <div className="glass-panel clip-game-card w-full max-w-sm space-y-5 p-6 text-center">
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan-400">
                System Boot // Command HUD
              </p>
              <p className="font-gaming text-2xl font-bold uppercase tracking-wider text-white">
                {fullName}
              </p>
              <p className="text-xs text-slate-400">
                Interactive Gaming Portfolio
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="h-2 w-full overflow-hidden border border-white/10 bg-slate-900">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400"
                  initial={{ width: '0%' }}
                  animate={{ width: `${clamped}%` }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                />
              </div>

              <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                <span className="truncate pr-3">{statusLabel}</span>
                <span className="tabular-nums text-cyan-300">{clamped}%</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
