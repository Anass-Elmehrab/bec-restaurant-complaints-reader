"use client";

import { ArrowLeft, ArrowRight, Keyboard, RotateCcw } from "lucide-react";

export default function ReaderFooter({
  slides,
  currentIndex,
  completedIds,
  onPrev,
  onNext,
  onSelectSlide,
}) {
  const totalSlides = slides.length;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalSlides - 1;

  return (
    <footer className="sticky bottom-0 z-30 w-full bg-white/95 backdrop-blur-md border-t border-slate-200/85 shadow-[0_-2px_14px_rgba(15,39,68,0.04)]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Previous Button */}
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-boston-navy hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors min-h-[42px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
          <span className="sm:hidden">Prev</span>
        </button>

        {/* Center Slide Dots Rail (desktop) / Progress Indicator (mobile & tablet) */}
        <div className="flex-1 flex flex-col items-center justify-center min-w-0 px-1">
          <div
            className="hidden lg:flex items-center justify-center gap-1.5"
            role="navigation"
            aria-label="Slide quick navigation"
          >
            {slides.map((slide, idx) => {
              const isCurrent = idx === currentIndex;
              const isCompleted = completedIds?.has(slide.id);
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => onSelectSlide(idx)}
                  title={`${slide.slideNumber}. ${slide.title}`}
                  aria-label={`Go to slide ${slide.slideNumber}: ${slide.title}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className="p-1 -m-0.5 rounded-full group"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      isCurrent
                        ? "w-6 h-2.5 bg-boston-navy shadow-sm"
                        : isCompleted
                          ? "w-2.5 h-2.5 bg-emerald-500 group-hover:bg-emerald-600"
                          : "w-2 h-2 bg-slate-300 group-hover:bg-slate-400"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex lg:hidden flex-col items-center gap-1 w-full max-w-[160px]">
            <span className="text-[11px] font-bold text-slate-600 tabular-nums">
              Slide {currentIndex + 1} of {totalSlides}
            </span>
            <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-boston-navy rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / totalSlides) * 100}%` }}
              />
            </div>
          </div>

          <p className="hidden xl:flex items-center gap-1 text-[10px] font-medium text-slate-400 mt-1">
            <Keyboard className="w-3 h-3" aria-hidden="true" />
            <span>Use ← / → arrow keys to turn slides</span>
          </p>
        </div>

        {/* Next / Restart Button */}
        {isLast ? (
          <button
            type="button"
            onClick={() => onSelectSlide(0)}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2.5 rounded-xl bg-boston-teal text-white text-sm font-semibold hover:bg-teal-800 shadow-sm transition-colors min-h-[42px]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Back to Cover</span>
            <span className="sm:hidden">Cover</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2.5 rounded-xl bg-boston-navy text-white text-sm font-semibold hover:bg-boston-navy-light shadow-sm transition-colors min-h-[42px]"
          >
            <span>{currentIndex === 0 ? "Start" : "Next"}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </footer>
  );
}
