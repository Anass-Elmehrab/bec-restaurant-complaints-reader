"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X,
} from "lucide-react";
import { isSpeechSupported, speakText, stopSpeech } from "@/lib/speech";
import ActivityActionBar from "./ActivityActionBar";

export default function ListeningQuizSlide({
  slide,
  savedAnswer,
  result,
  onSaveAnswer,
  onSaveResult,
  onReset,
}) {
  const lines = slide.dialogue || [];
  const mcqs = slide.mcqs || [];
  const answers = savedAnswer && typeof savedAnswer === "object" ? savedAnswer : {};

  const [speechReady, setSpeechReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLineIdx, setCurrentLineIdx] = useState(null);
  const [rate, setRate] = useState(0.95);
  const [showTranscript, setShowTranscript] = useState(false);

  const playingRef = useRef(false);

  useEffect(() => {
    setSpeechReady(isSpeechSupported());
    return () => {
      playingRef.current = false;
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    playingRef.current = false;
    setIsPlaying(false);
    setCurrentLineIdx(null);
    stopSpeech();
  }, [slide.id]);

  const stopAudio = useCallback(() => {
    playingRef.current = false;
    setIsPlaying(false);
    setCurrentLineIdx(null);
    stopSpeech();
  }, []);

  const playSequence = useCallback(
    (idx) => {
      if (!speechReady || idx >= lines.length) {
        stopAudio();
        return;
      }
      playingRef.current = true;
      setIsPlaying(true);
      setCurrentLineIdx(idx);

      const line = lines[idx];
      speakText(line.text, {
        rate,
        pitch: line.role === "customer" ? 1.08 : 0.9,
        onEnd: () => {
          if (!playingRef.current) return;
          if (idx + 1 < lines.length) {
            playSequence(idx + 1);
          } else {
            stopAudio();
          }
        },
      });
    },
    [lines, rate, speechReady, stopAudio]
  );

  const isChecked = Boolean(result?.checked);
  const isRevealed = Boolean(result?.revealed);

  const selectOption = (qId, optIdx) => {
    if (isRevealed) return;
    onSaveAnswer({ ...answers, [qId]: optIdx });
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const handleCheck = () => {
    let score = 0;
    mcqs.forEach((q) => {
      if (answers[q.id] === q.answerIndex) score += 1;
    });
    onSaveResult({
      checked: true,
      revealed: false,
      score,
      total: mcqs.length,
    });
  };

  const handleShowAnswers = () => {
    const solved = {};
    mcqs.forEach((q) => {
      solved[q.id] = q.answerIndex;
    });
    onSaveAnswer(solved);
    onSaveResult({
      checked: true,
      revealed: true,
      score: mcqs.length,
      total: mcqs.length,
    });
  };

  const answeredCount = Object.keys(answers).length;
  const progressPct =
    currentLineIdx !== null ? Math.round(((currentLineIdx + 1) / lines.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Audio Player Panel */}
      <div className="rounded-2xl bg-gradient-to-br from-boston-navy to-boston-navy-light text-white p-5 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6 text-amber-300" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-amber-300">
                Audio Track
              </p>
              <h3 className="text-base sm:text-lg font-bold leading-snug">
                Undercooked Steak Surprise
              </h3>
              <p className="text-xs text-slate-300">
                {isPlaying && currentLineIdx !== null
                  ? `Playing line ${currentLineIdx + 1} of ${lines.length} (${lines[currentLineIdx].speaker})`
                  : "Listen carefully before opening the transcript."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {speechReady ? (
              <>
                <button
                  type="button"
                  onClick={() => (isPlaying ? stopAudio() : playSequence(0))}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-boston-navy text-sm font-bold hover:bg-amber-50 transition-colors shadow-sm"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>Play Dialogue</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    playSequence(0);
                  }}
                  aria-label="Replay audio"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <div className="inline-flex rounded-xl bg-white/10 p-1 text-xs font-bold">
                  {[0.8, 0.95, 1.15].map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => setRate(speed)}
                      className={`px-2 py-1 rounded-lg transition-colors ${
                        rate === speed ? "bg-white text-boston-navy" : "text-white/80 hover:text-white"
                      }`}
                    >
                      {speed === 0.95 ? "1.0x" : `${speed}x`}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 text-xs text-slate-200">
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>Audio playback unavailable in this browser — open the transcript below.</span>
              </div>
            )}
          </div>
        </div>

        {/* Audio Progress Track */}
        <div className="mt-4 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-amber-300 rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Collapsible Transcript */}
        <div className="mt-4 pt-3 border-t border-white/15">
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
          >
            {showTranscript ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{showTranscript ? "Hide Transcript" : "Show Transcript (after listening)"}</span>
          </button>

          {showTranscript && (
            <div className="mt-3 space-y-2 rounded-xl bg-white/10 p-3.5 text-sm">
              {lines.map((line, idx) => (
                <p
                  key={idx}
                  className={`leading-relaxed px-2 py-1 rounded-lg transition-colors ${
                    currentLineIdx === idx ? "bg-white/20 text-white font-medium" : "text-slate-100"
                  }`}
                >
                  <span className="font-bold text-amber-300 mr-1.5">{line.speaker}:</span>
                  {line.text}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Comprehension MCQs */}
      <div className="space-y-4">
        {mcqs.map((q, qIdx) => {
          const chosen = answers[q.id];
          const isCorrect = isChecked && chosen === q.answerIndex;
          const isWrong = isChecked && !isRevealed && chosen !== q.answerIndex;

          return (
            <div
              key={q.id}
              className={`rounded-2xl border p-4 transition-colors ${
                isCorrect
                  ? "bg-emerald-50/50 border-emerald-300"
                  : isWrong
                    ? "bg-red-50/40 border-red-200"
                    : "bg-slate-50/60 border-slate-200"
              }`}
            >
              <p className="text-sm sm:text-[15px] font-semibold text-slate-900 mb-3">
                <span className="text-boston-navy mr-1.5">{qIdx + 1}.</span>
                {q.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {q.options.map((opt, optIdx) => {
                  const selected = chosen === optIdx;
                  const showRight = isChecked && optIdx === q.answerIndex;
                  const showWrong = isChecked && !isRevealed && selected && optIdx !== q.answerIndex;

                  return (
                    <button
                      key={`${q.id}-${optIdx}`}
                      type="button"
                      onClick={() => selectOption(q.id, optIdx)}
                      aria-pressed={selected}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left text-sm transition-all ${
                        showRight
                          ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold"
                          : showWrong
                            ? "bg-red-50 border-red-400 text-red-900 font-medium"
                            : selected
                              ? "bg-boston-navy border-boston-navy text-white font-semibold shadow-sm"
                              : "bg-white border-slate-200 text-slate-700 hover:border-boston-navy/40"
                      }`}
                    >
                      <span
                        className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                          showRight
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : showWrong
                              ? "bg-boston-crimson border-boston-crimson text-white"
                              : selected
                                ? "bg-white text-boston-navy border-white"
                                : "border-slate-300 text-slate-500"
                        }`}
                      >
                        {showRight ? (
                          <Check className="w-3 h-3" />
                        ) : showWrong ? (
                          <X className="w-3 h-3" />
                        ) : (
                          String.fromCharCode(65 + optIdx)
                        )}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <ActivityActionBar
        onCheck={handleCheck}
        onShowAnswers={handleShowAnswers}
        onReset={onReset}
        checkDisabled={answeredCount === 0}
        result={result}
      />
    </div>
  );
}
