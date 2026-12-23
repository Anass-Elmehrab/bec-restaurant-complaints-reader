"use client";

import { useMemo, useState } from "react";
import { Check, Link2, Volume2, X } from "lucide-react";
import { seededShuffle } from "@/lib/shuffle";
import { isSpeechSupported, speakText } from "@/lib/speech";
import ActivityActionBar from "./ActivityActionBar";

const BADGE_CLASSES = [
  "bg-boston-navy text-white",
  "bg-boston-teal text-white",
  "bg-amber-600 text-white",
  "bg-indigo-600 text-white",
  "bg-boston-crimson text-white",
  "bg-sky-700 text-white",
  "bg-emerald-700 text-white",
];

export default function ScenarioMatchActivity({
  slide,
  savedAnswer,
  result,
  onSaveAnswer,
  onSaveResult,
  onReset,
}) {
  const scenarios = useMemo(() => slide.scenarioMatch || [], [slide.scenarioMatch]);
  const shuffledResponses = useMemo(
    () =>
      seededShuffle(
        scenarios.map((sc) => ({ id: sc.id, responses: sc.responses })),
        `${slide.id}-resp`
      ),
    [scenarios, slide.id]
  );

  // assignments: { [situationId]: responseSetId }
  const assignments = savedAnswer && typeof savedAnswer === "object" ? savedAnswer : {};
  const [activeSituationId, setActiveSituationId] = useState(null);

  const isChecked = Boolean(result?.checked);
  const isRevealed = Boolean(result?.revealed);

  const usedResponseMap = new Map();
  Object.entries(assignments).forEach(([sitId, respId]) => {
    if (respId) usedResponseMap.set(respId, sitId);
  });

  const handleSelectSituation = (sitId) => {
    if (isRevealed) return;
    setActiveSituationId((prev) => (prev === sitId ? null : sitId));
  };

  const handleSelectResponse = (respId) => {
    if (isRevealed) return;
    if (!activeSituationId) {
      const linked = usedResponseMap.get(respId);
      if (linked) {
        const next = { ...assignments };
        delete next[linked];
        onSaveAnswer(next);
        if (isChecked) onSaveResult({ checked: false, revealed: false });
      }
      return;
    }

    const next = { ...assignments };
    Object.keys(next).forEach((k) => {
      if (next[k] === respId) delete next[k];
    });
    next[activeSituationId] = respId;
    onSaveAnswer(next);
    setActiveSituationId(null);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const clearPair = (e, sitId) => {
    e.stopPropagation();
    const next = { ...assignments };
    delete next[sitId];
    onSaveAnswer(next);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const handleCheck = () => {
    let score = 0;
    scenarios.forEach((sc) => {
      if (assignments[sc.id] === sc.id) score += 1;
    });
    onSaveResult({
      checked: true,
      revealed: false,
      score,
      total: scenarios.length,
    });
  };

  const handleShowAnswers = () => {
    const solved = {};
    scenarios.forEach((sc) => {
      solved[sc.id] = sc.id;
    });
    onSaveAnswer(solved);
    onSaveResult({
      checked: true,
      revealed: true,
      score: scenarios.length,
      total: scenarios.length,
    });
    setActiveSituationId(null);
  };

  const handleReset = () => {
    setActiveSituationId(null);
    onReset();
  };

  const matchedCount = Object.keys(assignments).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
        <p>
          Match each restaurant <span className="font-semibold text-boston-navy">situation</span>{" "}
          with the best <span className="font-semibold text-boston-teal">polite phrase(s)</span>.
        </p>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold text-xs tabular-nums">
          {matchedCount}/{scenarios.length} paired
        </span>
      </div>

      {activeSituationId && (
        <div className="px-3.5 py-2 rounded-xl bg-boston-navy/5 border border-boston-navy/20 text-xs sm:text-sm text-boston-navy font-medium flex items-center gap-2">
          <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Situation #{scenarios.findIndex((s) => s.id === activeSituationId) + 1} selected — now
            tap the matching polite phrase card.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
        {/* Situations */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-boston-navy px-1">
            Situations
          </h3>
          {scenarios.map((sc, idx) => {
            const assignedRespId = assignments[sc.id];
            const isActive = activeSituationId === sc.id;
            const isCorrect = isChecked && assignedRespId === sc.id;
            const isWrong = isChecked && !isRevealed && assignedRespId !== sc.id;
            const badge = BADGE_CLASSES[idx % BADGE_CLASSES.length];

            return (
              <div
                key={sc.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectSituation(sc.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectSituation(sc.id);
                  }
                }}
                aria-pressed={isActive}
                className={`rounded-xl border p-3.5 cursor-pointer transition-all ${
                  isCorrect
                    ? "bg-emerald-50 border-emerald-400"
                    : isWrong
                      ? "bg-red-50 border-red-300"
                      : isActive
                        ? "bg-boston-navy/[0.04] border-boston-navy ring-2 ring-boston-navy/20"
                        : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${badge}`}
                  >
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 leading-snug">
                      {sc.situation}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      {assignedRespId && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          Matched to{" "}
                          {String.fromCharCode(
                            65 + shuffledResponses.findIndex((r) => r.id === assignedRespId)
                          )}
                          {!isRevealed && (
                            <button
                              type="button"
                              onClick={(e) => clearPair(e, sc.id)}
                              aria-label={`Clear match for situation ${idx + 1}`}
                              className="ml-0.5 hover:text-boston-crimson"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      )}
                      {isCorrect && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <Check className="w-3.5 h-3.5" /> Correct
                        </span>
                      )}
                      {isWrong && (
                        <span className="text-[11px] font-bold text-boston-crimson">
                          Mismatch — try again
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Shuffled Response Sets */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-boston-teal px-1">
            Polite Phrases
          </h3>
          {shuffledResponses.map((resp, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const linkedSitId = usedResponseMap.get(resp.id);
            const linkedSitIdx = linkedSitId
              ? scenarios.findIndex((s) => s.id === linkedSitId)
              : -1;
            const isCorrect = isChecked && linkedSitId === resp.id;
            const isWrong = isChecked && !isRevealed && linkedSitId && linkedSitId !== resp.id;

            return (
              <div
                key={resp.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectResponse(resp.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectResponse(resp.id);
                  }
                }}
                className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  isCorrect
                    ? "bg-emerald-50 border-emerald-400"
                    : isWrong
                      ? "bg-red-50 border-red-300"
                      : linkedSitIdx >= 0
                        ? "bg-slate-50 border-slate-300"
                        : activeSituationId
                          ? "bg-white border-boston-teal/50 hover:bg-teal-50/40 hover:border-boston-teal"
                          : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold">
                    {letter}
                  </span>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    {resp.responses.map((phrase, pIdx) => (
                      <div key={pIdx} className="flex items-start justify-between gap-2">
                        <p className="text-[13px] text-slate-800 leading-snug">
                          &ldquo;{phrase}&rdquo;
                        </p>
                        {isSpeechSupported() && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakText(phrase, { rate: 0.92 });
                            }}
                            aria-label={`Listen to "${phrase}"`}
                            className="p-1 rounded text-slate-400 hover:text-boston-navy shrink-0"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    {linkedSitIdx >= 0 && (
                      <span
                        className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          BADGE_CLASSES[linkedSitIdx % BADGE_CLASSES.length]
                        }`}
                      >
                        Paired with #{linkedSitIdx + 1}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ActivityActionBar
        onCheck={handleCheck}
        onShowAnswers={handleShowAnswers}
        onReset={handleReset}
        checkDisabled={matchedCount === 0}
        result={result}
      />
    </div>
  );
}
