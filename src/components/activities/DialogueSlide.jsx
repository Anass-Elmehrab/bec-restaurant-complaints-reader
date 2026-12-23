"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  Info,
  Pause,
  Play,
  Square,
  User,
  UtensilsCrossed,
  Volume2,
} from "lucide-react";
import { isSpeechSupported, speakText, stopSpeech } from "@/lib/speech";

export default function DialogueSlide({ slide }) {
  const lines = slide.dialogue || [];
  const isRoleplay = slide.type === "roleplay-video";

  const [roleMode, setRoleMode] = useState("all"); // "all" | "hide-customer" | "hide-waiter"
  const [revealedLines, setRevealedLines] = useState({});
  const [activeLineIdx, setActiveLineIdx] = useState(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [speechReady, setSpeechReady] = useState(false);

  const playingRef = useRef(false);
  const indexRef = useRef(0);

  useEffect(() => {
    setSpeechReady(isSpeechSupported());
    return () => {
      playingRef.current = false;
      stopSpeech();
    };
  }, []);

  // Stop speech when switching slides
  useEffect(() => {
    playingRef.current = false;
    setIsPlayingAll(false);
    setActiveLineIdx(null);
    stopSpeech();
  }, [slide.id]);

  const stopPlayback = useCallback(() => {
    playingRef.current = false;
    setIsPlayingAll(false);
    setActiveLineIdx(null);
    stopSpeech();
  }, []);

  const playFromIndex = useCallback(
    (startIdx) => {
      if (!speechReady || startIdx >= lines.length) {
        stopPlayback();
        return;
      }
      playingRef.current = true;
      indexRef.current = startIdx;
      setIsPlayingAll(true);
      setActiveLineIdx(startIdx);

      const line = lines[startIdx];
      speakText(line.text, {
        rate: 0.96,
        pitch: line.role === "customer" ? 1.05 : 0.92,
        onEnd: () => {
          if (!playingRef.current) return;
          if (startIdx + 1 < lines.length) {
            playFromIndex(startIdx + 1);
          } else {
            stopPlayback();
          }
        },
      });
    },
    [lines, speechReady, stopPlayback]
  );

  const playSingleLine = (idx) => {
    if (!speechReady) return;
    if (activeLineIdx === idx && !isPlayingAll) {
      stopPlayback();
      return;
    }
    playingRef.current = false;
    setIsPlayingAll(false);
    setActiveLineIdx(idx);
    const line = lines[idx];
    speakText(line.text, {
      rate: 0.96,
      pitch: line.role === "customer" ? 1.05 : 0.92,
      onEnd: () => setActiveLineIdx(null),
    });
  };

  const toggleRevealLine = (idx) => {
    setRevealedLines((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <div className="space-y-5">
      {slide.externalEmbedNote && (
        <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs sm:text-[13px] text-amber-900">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{slide.externalEmbedNote}</span>
        </div>
      )}

      {/* Control Strip: Audio Read-Aloud & Role-Play Practice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90">
        <div className="flex flex-wrap items-center gap-2">
          {speechReady ? (
            <>
              <button
                type="button"
                onClick={() => (isPlayingAll ? stopPlayback() : playFromIndex(0))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-boston-navy text-white text-xs sm:text-sm font-semibold hover:bg-boston-navy-light transition-colors shadow-sm"
              >
                {isPlayingAll ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pause Audio</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Listen to Dialogue</span>
                  </>
                )}
              </button>
              {activeLineIdx !== null && (
                <button
                  type="button"
                  onClick={stopPlayback}
                  aria-label="Stop audio"
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100"
                >
                  <Square className="w-3 h-3" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              )}
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Read the dialogue aloud with a partner
            </span>
          )}
        </div>

        {/* Role-play toggle */}
        <div
          className="inline-flex items-center rounded-xl bg-white p-1 border border-slate-200 self-start sm:self-auto"
          role="group"
          aria-label="Role-play line visibility"
        >
          {[
            { id: "all", label: "Show All" },
            { id: "hide-customer", label: isRoleplay ? "Be Customer" : "Hide Customer" },
            { id: "hide-waiter", label: isRoleplay ? "Be Waiter" : "Hide Waiter" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setRoleMode(opt.id);
                setRevealedLines({});
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                roleMode === opt.id
                  ? "bg-boston-navy text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Role legends */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 px-1">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-2.5 h-2.5 rounded-full bg-boston-navy" />
          Customer
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-2.5 h-2.5 rounded-full bg-boston-teal" />
          Waiter
        </span>
        {roleMode !== "all" && (
          <span className="text-boston-gold font-medium">
            Tap any hidden line to reveal it during practice.
          </span>
        )}
      </div>

      {/* Dialogue Transcript Bubbles */}
      <div className="space-y-3">
        {lines.map((line, idx) => {
          const isCustomer = line.role === "customer";
          const isMaskedByMode =
            (roleMode === "hide-customer" && isCustomer) ||
            (roleMode === "hide-waiter" && !isCustomer);
          const isHidden = isMaskedByMode && !revealedLines[idx];
          const isActive = activeLineIdx === idx;

          return (
            <div
              key={`${slide.id}-line-${idx}`}
              className={`flex items-start gap-2.5 sm:gap-3 ${
                isCustomer ? "flex-row" : "flex-row-reverse"
              }`}
            >
              {/* Avatar */}
              <div
                className={`shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shadow-sm ${
                  isCustomer ? "bg-boston-navy text-white" : "bg-boston-teal text-white"
                }`}
                aria-hidden="true"
              >
                {isCustomer ? (
                  <User className="w-4 h-4" />
                ) : (
                  <UtensilsCrossed className="w-4 h-4" />
                )}
              </div>

              {/* Speech Bubble */}
              <div
                className={`max-w-[82%] sm:max-w-[74%] rounded-2xl border px-3.5 py-2.5 sm:px-4 sm:py-3 transition-all ${
                  isActive
                    ? "ring-2 ring-boston-crimson/50 border-boston-crimson/50 shadow-md"
                    : isCustomer
                      ? "bg-slate-50 border-slate-200 rounded-tl-sm"
                      : "bg-teal-50/70 border-teal-200/80 rounded-tr-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      isCustomer ? "text-boston-navy" : "text-boston-teal"
                    }`}
                  >
                    {line.speaker}
                  </span>

                  <div className="flex items-center gap-1">
                    {isMaskedByMode && (
                      <button
                        type="button"
                        onClick={() => toggleRevealLine(idx)}
                        aria-label={isHidden ? "Show line" : "Hide line"}
                        className="p-1 rounded-md text-slate-400 hover:text-boston-navy hover:bg-white/80 transition-colors"
                      >
                        {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    )}
                    {speechReady && !isHidden && (
                      <button
                        type="button"
                        onClick={() => playSingleLine(idx)}
                        aria-label={`Play line by ${line.speaker}`}
                        className={`p-1 rounded-md transition-colors ${
                          isActive
                            ? "text-boston-crimson bg-red-50"
                            : "text-slate-400 hover:text-boston-navy hover:bg-white/80"
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {isHidden ? (
                  <button
                    type="button"
                    onClick={() => toggleRevealLine(idx)}
                    className="w-full text-left py-1.5 px-2.5 rounded-lg border border-dashed border-slate-300 bg-white/70 text-xs font-medium text-slate-500 hover:border-boston-navy hover:text-boston-navy transition-colors"
                  >
                    Your turn to speak — tap to reveal hint
                  </button>
                ) : (
                  <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">{line.text}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
