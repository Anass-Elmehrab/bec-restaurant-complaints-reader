"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Headphones,
  MessageSquare,
  PenLine,
  PlayCircle,
  Puzzle,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";
import { SLIDE_TYPE_META } from "@/data/lessonData";

function getSlideIcon(type) {
  switch (type) {
    case "cover":
      return Sparkles;
    case "objectives":
      return Target;
    case "discussion":
      return MessageSquare;
    case "dialogue-video":
    case "roleplay-video":
      return PlayCircle;
    case "vocabulary":
      return BookOpen;
    case "listening-quiz":
      return Headphones;
    case "writing":
      return PenLine;
    case "outro":
      return Award;
    default:
      return Puzzle;
  }
}

export default function SlideNavigationDrawer({
  isOpen,
  onClose,
  meta,
  slides,
  currentIndex,
  visitedSlides,
  completedIds,
  results,
  stats,
  onSelectSlide,
  onResetAll,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmReset(false);
      return;
    }
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const visitedSet = new Set(visitedSlides);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Lesson slide navigation"
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close slide menu"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-boston-navy-deep/45 backdrop-blur-[2px] cursor-default"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 w-[88vw] max-w-[360px] h-full bg-white shadow-2xl border-r border-slate-200 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-boston-navy text-white">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-300">
                    {meta.level} · {meta.lesson}
                  </p>
                  <h2 className="font-serif text-xl font-semibold leading-snug mt-0.5 truncate">
                    {meta.title}
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5 truncate">{meta.unit}</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close slide menu"
                  className="shrink-0 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mini Summary Strip */}
              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="rounded-xl bg-white/10 px-2.5 py-2 text-center">
                  <p className="text-sm font-bold tabular-nums">
                    {stats.visitedCount}/{stats.totalSlides}
                  </p>
                  <p className="text-[10px] text-slate-300 uppercase tracking-wide">Viewed</p>
                </div>
                <div className="rounded-xl bg-white/10 px-2.5 py-2 text-center">
                  <p className="text-sm font-bold tabular-nums">
                    {stats.checkedActivitiesCount}/{stats.scoredActivitiesTotal}
                  </p>
                  <p className="text-[10px] text-slate-300 uppercase tracking-wide">Tasks</p>
                </div>
                <div className="rounded-xl bg-white/10 px-2.5 py-2 text-center">
                  <p className="text-sm font-bold tabular-nums">
                    {stats.learnedVocabCount}/{stats.totalVocabTerms}
                  </p>
                  <p className="text-[10px] text-slate-300 uppercase tracking-wide">Words</p>
                </div>
              </div>
            </div>

            {/* Slide List */}
            <nav className="flex-1 overflow-y-auto reader-scroll p-3 space-y-1">
              {slides.map((slide, idx) => {
                const Icon = getSlideIcon(slide.type);
                const isActive = idx === currentIndex;
                const isDone = completedIds?.has(slide.id);
                const isVisited = visitedSet.has(slide.id);
                const res = results?.[slide.id];
                const typeLabel = SLIDE_TYPE_META[slide.type]?.label || slide.type;

                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      onSelectSlide(idx);
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                      isActive
                        ? "bg-boston-navy text-white shadow-sm"
                        : "hover:bg-slate-100 text-slate-800"
                    }`}
                  >
                    <span
                      className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums ${
                        isActive
                          ? "bg-white/20 text-white"
                          : isDone
                            ? "bg-emerald-100 text-emerald-700"
                            : isVisited
                              ? "bg-slate-200/80 text-boston-navy"
                              : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {slide.slideNumber}
                    </span>

                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-[13px] font-semibold leading-snug truncate ${
                          isActive ? "text-white" : "text-slate-800"
                        }`}
                      >
                        {slide.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Icon
                          className={`w-3 h-3 shrink-0 ${
                            isActive ? "text-slate-300" : "text-slate-400"
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`text-[11px] truncate ${
                            isActive ? "text-slate-300" : "text-slate-500"
                          }`}
                        >
                          {typeLabel}
                        </span>
                        {res?.checked && !res?.revealed && typeof res.score === "number" && (
                          <span
                            className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                              isActive
                                ? "bg-white/20 text-white"
                                : res.score === res.total
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {res.score}/{res.total}
                          </span>
                        )}
                      </div>
                    </div>

                    {isDone && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-emerald-300" : "text-emerald-500"
                        }`}
                        aria-label="Completed"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Footer Reset Progress */}
            <div className="p-3.5 border-t border-slate-200 bg-slate-50">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-boston-crimson text-xs font-semibold text-slate-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Lesson Progress</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-700 text-center">
                    Clear all saved answers, scores, and drafts?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                        onClose();
                      }}
                      className="px-3 py-2 rounded-xl bg-boston-crimson text-white text-xs font-semibold hover:bg-red-800"
                    >
                      Yes, reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
