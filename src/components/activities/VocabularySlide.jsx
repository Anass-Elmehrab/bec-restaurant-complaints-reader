"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
  RotateCw,
  Volume2,
} from "lucide-react";
import { isSpeechSupported, speakText, stopSpeech } from "@/lib/speech";

export default function VocabularySlide({ slide, learnedTerms = [], onToggleLearned }) {
  const items = slide.vocabulary || [];
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "flashcards"
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [speechReady, setSpeechReady] = useState(false);

  useEffect(() => {
    setSpeechReady(isSpeechSupported());
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [slide.id]);

  const activeCard = items[cardIndex] || items[0];
  const learnedSet = new Set(learnedTerms);
  const learnedCount = items.filter((item) => learnedSet.has(item.term)).length;

  const handleSpeak = (e, word) => {
    e.stopPropagation();
    speakText(word, { rate: 0.9 });
  };

  const goCard = (dir) => {
    setFlipped(false);
    setCardIndex((prev) => (prev + dir + items.length) % items.length);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold tabular-nums">
            {learnedCount}/{items.length} words learned
          </div>
          <p className="text-xs text-slate-500 hidden sm:block">
            Tap any word to mark it as learned.
          </p>
        </div>

        <div
          className="inline-flex items-center rounded-xl bg-slate-100 p-1 self-start sm:self-auto"
          role="group"
          aria-label="Vocabulary view mode"
        >
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              viewMode === "grid"
                ? "bg-white text-boston-navy shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Study List</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("flashcards");
              setFlipped(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              viewMode === "flashcards"
                ? "bg-white text-boston-navy shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flashcards</span>
          </button>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((item, idx) => {
            const isLearned = learnedSet.has(item.term);
            return (
              <div
                key={`${slide.id}-${item.term}-${idx}`}
                role="button"
                tabIndex={0}
                onClick={() => onToggleLearned(item.term)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onToggleLearned(item.term);
                  }
                }}
                aria-pressed={isLearned}
                className={`group rounded-2xl border p-4 text-left transition-all cursor-pointer flex items-start gap-3 ${
                  isLearned
                    ? "bg-emerald-50/70 border-emerald-300"
                    : "bg-white border-slate-200 hover:border-boston-navy/35 hover:shadow-card"
                }`}
              >
                <span
                  className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums mt-0.5 ${
                    isLearned
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-600 group-hover:bg-boston-navy group-hover:text-white transition-colors"
                  }`}
                >
                  {isLearned ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[15px] font-bold text-boston-navy leading-snug">
                      {item.term}
                    </h3>
                    {speechReady && (
                      <button
                        type="button"
                        onClick={(e) => handleSpeak(e, item.term)}
                        aria-label={`Pronounce ${item.term}`}
                        className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-boston-navy hover:bg-slate-100 transition-colors"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.meaning}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="max-w-lg mx-auto space-y-5 py-2">
          <div className="text-center text-xs font-semibold text-slate-500 tabular-nums">
            Card {cardIndex + 1} of {items.length} — Tap card to flip
          </div>

          <div className="flashcard-perspective w-full">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? "Show vocabulary term" : "Show definition"}
              className="w-full text-left block"
            >
              <div className={`flashcard-inner relative w-full min-h-[240px] ${flipped ? "is-flipped" : ""}`}>
                {/* Front */}
                <div className="flashcard-face absolute inset-0 rounded-2xl border-2 border-boston-navy/15 bg-gradient-to-br from-boston-navy to-boston-navy-light text-white p-7 flex flex-col items-center justify-center text-center shadow-lg">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-300 mb-3">
                    Vocabulary Term
                  </span>
                  <p className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-snug">
                    {activeCard.term}
                  </p>
                  {speechReady && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => handleSpeak(e, activeCard.term)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSpeak(e, activeCard.term);
                        }
                      }}
                      className="mt-5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Listen</span>
                    </span>
                  )}
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                    <RotateCw className="w-3 h-3" aria-hidden="true" />
                    Tap to see meaning
                  </span>
                </div>

                {/* Back */}
                <div className="flashcard-face flashcard-back absolute inset-0 rounded-2xl border-2 border-emerald-200 bg-white p-7 flex flex-col items-center justify-center text-center shadow-lg">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-boston-teal mb-2">
                    Meaning
                  </span>
                  <p className="text-sm font-semibold text-slate-400 mb-3">{activeCard.term}</p>
                  <p className="font-serif text-2xl sm:text-3xl font-medium text-boston-navy leading-snug">
                    {activeCard.meaning}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                    <RotateCw className="w-3 h-3" aria-hidden="true" />
                    Tap to flip back
                  </span>
                </div>
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goCard(-1)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-boston-navy"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Prev
            </button>

            <button
              type="button"
              onClick={() => onToggleLearned(activeCard.term)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                learnedSet.has(activeCard.term)
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{learnedSet.has(activeCard.term) ? "Learned" : "Mark Learned"}</span>
            </button>

            <button
              type="button"
              onClick={() => goCard(1)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-boston-navy"
            >
              Next
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
