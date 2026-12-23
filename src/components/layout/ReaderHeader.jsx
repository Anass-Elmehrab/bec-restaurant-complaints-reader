"use client";

import { motion } from "framer-motion";
import { Award, BookOpen, ListOrdered } from "lucide-react";

export default function ReaderHeader({
  meta,
  currentIndex,
  totalSlides,
  stats,
  onOpenDrawer,
  onGoHome,
}) {
  const progressPercent = Math.round(((currentIndex + 1) / totalSlides) * 100);

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/85 shadow-[0_1px_12px_rgba(15,39,68,0.04)]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Menu + Brand + Lesson Title */}
        <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open slide navigation menu"
            className="shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-boston-navy text-xs sm:text-sm font-semibold transition-colors"
          >
            <ListOrdered className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Slides</span>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 min-w-0 text-left group rounded-xl py-1 pr-1"
            title="Return to lesson cover"
          >
            <div className="shrink-0 relative w-9 h-9 rounded-xl bg-boston-navy text-white flex flex-col items-center justify-center shadow-sm overflow-hidden">
              <span className="text-[11px] font-extrabold tracking-tight leading-none">BEC</span>
              <span className="w-5 h-[2.5px] rounded-full bg-boston-crimson mt-1" />
            </div>
            <div className="min-w-0">
              <p className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500 truncate">
                <span className="text-boston-crimson font-bold">{meta.level}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{meta.lesson}</span>
              </p>
              <p className="text-sm sm:text-[15px] font-bold text-boston-navy truncate group-hover:text-boston-navy-light transition-colors leading-tight">
                {meta.title}
              </p>
              <p className="sm:hidden text-[10px] font-semibold uppercase tracking-wider text-boston-crimson truncate">
                {meta.level} · {meta.lesson}
              </p>
            </div>
          </button>
        </div>

        {/* Right: Progress / Score / Slide Counter */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {stats.totalCheckedPossible > 0 && (
            <div
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-semibold"
              title="Score across checked activities"
            >
              <Award className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>
                {stats.totalScore}/{stats.totalCheckedPossible}
              </span>
            </div>
          )}

          <div
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold"
            title="Slides visited"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>
              {stats.visitedCount}/{totalSlides} viewed
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-boston-navy text-white text-xs font-bold tracking-wide hover:bg-boston-navy-light transition-colors shadow-sm"
            aria-label={`Slide ${currentIndex + 1} of ${totalSlides}. Open slide index`}
          >
            <span>{currentIndex + 1}</span>
            <span className="text-white/50">/</span>
            <span className="text-white/85">{totalSlides}</span>
          </button>
        </div>
      </div>

      {/* Continuous bottom progress bar */}
      <div className="h-[3px] w-full bg-slate-100 overflow-hidden" aria-hidden="true">
        <motion.div
          className="h-full bg-gradient-to-r from-boston-navy via-boston-navy-light to-boston-crimson"
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </header>
  );
}
