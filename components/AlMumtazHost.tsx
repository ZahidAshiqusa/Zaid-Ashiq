'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';

const AlMumtazApp = dynamic(() => import('@/src/almumtaz/App'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center bg-[#050811] text-slate-100">
      <div className="flex flex-col items-center gap-3">
        <div className="clip-game-btn w-11 h-11 border border-cyan-400/50 bg-cyan-500/15 text-cyan-300 font-gaming font-bold flex items-center justify-center shadow-lg">
          AM
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">
          Initializing Al Mumtaz Gaming Storefront...
        </p>
      </div>
    </div>
  ),
});

export function AlMumtazHost() {
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    html.classList.add('dark');
    body.style.backgroundColor = '#050811';
    body.style.color = '#f1f5f9';
  }, []);

  return <AlMumtazApp />;
}
