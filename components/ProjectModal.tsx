'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Code2,
  Layers,
  TrendingUp,
  X,
} from 'lucide-react';
import type { PortfolioProject } from '@/lib/portfolioData';
import { playGameSound } from '@/lib/gamingSound';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  const handleClose = () => {
    playGameSound('click');
    onClose();
  };

  const isInternalRoute = Boolean(project?.liveUrl.startsWith('/'));

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel clip-game-card relative w-full max-w-2xl max-h-[86vh] overflow-y-auto studio-scroll p-6 sm:p-7 transition-all duration-300"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="animate-text-fade-in space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                  Mission Briefing // {project.category} · {project.year}
                </p>
                <h2
                  id="project-modal-title"
                  className="font-gaming text-xl sm:text-2xl font-bold uppercase tracking-wide text-white"
                >
                  {project.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close project details"
                className="clip-game-btn flex h-9 w-9 items-center justify-center border border-white/15 bg-white/5 text-slate-300 hover:bg-white/12 hover:text-white transition-colors shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="animate-text-fade-in mt-4 text-sm leading-relaxed text-slate-300">
              {project.summary}
            </p>

            <div className="mt-5 flex items-center gap-3 clip-game-btn border border-cyan-400/35 bg-cyan-500/12 px-4 py-3">
              <TrendingUp
                className="h-4 w-4 shrink-0 text-cyan-300"
                aria-hidden="true"
              />
              <span className="font-mono text-xs sm:text-sm font-semibold text-cyan-100">
                {project.metrics}
              </span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="clip-game-btn border border-white/10 bg-white/[0.03] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Challenge Addressed
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {project.problemSolved}
                </p>
              </div>

              <div className="clip-game-btn border border-white/10 bg-white/[0.03] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Engineering Outcome
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {project.impact}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <Layers className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                <span>Architecture Stack</span>
              </div>
              <p className="mt-2 font-mono text-xs text-slate-200 leading-relaxed">
                {project.techStack.join(' · ')}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
              {isInternalRoute ? (
                <Link
                  href={project.liveUrl}
                  onClick={() => playGameSound('sector')}
                  className="game-btn-sheen clip-game-btn flex items-center gap-2 bg-cyan-400 px-4 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300 transition-colors whitespace-nowrap"
                >
                  <span>Launch Live Module</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playGameSound('click')}
                  className="game-btn-sheen clip-game-btn flex items-center gap-2 bg-cyan-400 px-4 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300 transition-colors whitespace-nowrap"
                >
                  <span>Live Showcase</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playGameSound('click')}
                className="game-btn-sheen clip-game-btn flex items-center gap-2 border border-white/15 bg-white/5 px-4 py-2.5 font-gaming text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                <span>Developer Profile</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
