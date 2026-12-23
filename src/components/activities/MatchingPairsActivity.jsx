"use client";

import { useMemo, useState } from "react";
import { Check, Info, Link2, X } from "lucide-react";
import { seededShuffle } from "@/lib/shuffle";
import ActivityActionBar from "./ActivityActionBar";

const PAIR_BADGE_COLORS = [
  "bg-boston-navy text-white",
  "bg-teal-700 text-white",
  "bg-amber-600 text-white",
  "bg-indigo-600 text-white",
  "bg-rose-700 text-white",
];

export default function MatchingPairsActivity({
  slide,
  savedAnswer,
  result,
  onSaveAnswer,
  onSaveResult,
  onReset,
}) {
  const pairs = useMemo(() => slide.matchingPairs || [], [slide.matchingPairs]);
  const shuffledRights = useMemo(
    () => seededShuffle(pairs.map((p) => ({ id: p.id, text: p.right })), `${slide.id}-right`),
    [pairs, slide.id]
  );

  // assignments: { [leftId]: rightId }
  const assignments = savedAnswer && typeof savedAnswer === "object" ? savedAnswer : {};
  const [activeLeftId, setActiveLeftId] = useState(null);

  const isChecked = Boolean(result?.checked);
  const isRevealed = Boolean(result?.revealed);

  const usedRightIds = new Map();
  Object.entries(assignments).forEach(([leftId, rightId]) => {
    if (rightId) usedRightIds.set(rightId, leftId);
  });

  const handleSelectLeft = (leftId) => {
    if (isRevealed) return;
    setActiveLeftId((prev) => (prev === leftId ? null : leftId));
  };

  const handleSelectRight = (rightId) => {
    if (isRevealed) return;
    if (!activeLeftId) {
      // If clicking an already matched response without an active left card, clear that match
      const linkedLeft = usedRightIds.get(rightId);
      if (linkedLeft) {
        const next = { ...assignments };
        delete next[linkedLeft];
        onSaveAnswer(next);
        if (isChecked) onSaveResult({ checked: false, revealed: false });
      }
      return;
    }

    const next = { ...assignments };
    // Detach any other left card currently using this rightId
    Object.keys(next).forEach((k) => {
      if (next[k] === rightId) delete next[k];
    });
    next[activeLeftId] = rightId;
    onSaveAnswer(next);
    setActiveLeftId(null);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const handleClearPair = (e, leftId) => {
    e.stopPropagation();
    const next = { ...assignments };
    delete next[leftId];
    onSaveAnswer(next);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const handleCheck = () => {
    let score = 0;
    pairs.forEach((p) => {
      if (assignments[p.id] === p.id) score += 1;
    });
    onSaveResult({
      checked: true,
      revealed: false,
      score,
      total: pairs.length,
    });
  };

  const handleShowAnswers = () => {
    const solved = {};
    pairs.forEach((p) => {
      solved[p.id] = p.id;
    });
    onSaveAnswer(solved);
    onSaveResult({
      checked: true,
      revealed: true,
      score: pairs.length,
      total: pairs.length,
    });
    setActiveLeftId(null);
  };

  const handleReset = () => {
    setActiveLeftId(null);
    onReset();
  };

  const matchedCount = Object.keys(assignments).length;

  return (
    <div className="space-y-5">
      {slide.externalEmbedNote && (
        <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-[13px] text-slate-600">
          <Info className="w-4 h-4 text-boston-navy shrink-0 mt-0.5" aria-hidden="true" />
          <span>{slide.externalEmbedNote}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
        <p>
          Select a <span className="font-semibold text-boston-navy">tenant complaint</span>, then
          select the matching <span className="font-semibold text-boston-teal">neighbour response</span>.
        </p>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold text-xs tabular-nums">
          {matchedCount}/{pairs.length} paired
        </span>
      </div>

      {activeLeftId && (
        <div className="px-3.5 py-2 rounded-xl bg-boston-navy/5 border border-boston-navy/20 text-xs sm:text-sm text-boston-navy font-medium flex items-center gap-2">
          <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Complaint #{pairs.findIndex((p) => p.id === activeLeftId) + 1} selected — now tap a
            matching response.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Left Column: Complaints */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-boston-navy px-1">
            Tenant Complaints
          </h3>
          {pairs.map((pair, idx) => {
            const assignedRight = assignments[pair.id];
            const isActive = activeLeftId === pair.id;
            const isCorrect = isChecked && assignedRight === pair.id;
            const isWrong = isChecked && !isRevealed && assignedRight !== pair.id;

            const badgeClass = PAIR_BADGE_COLORS[idx % PAIR_BADGE_COLORS.length];

            return (
              <div
                key={pair.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectLeft(pair.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectLeft(pair.id);
                  }
                }}
                aria-pressed={isActive}
                className={`relative rounded-xl border p-3.5 sm:p-4 text-left transition-all cursor-pointer select-none ${
                  isCorrect
                    ? "bg-emerald-50 border-emerald-400"
                    : isWrong
                      ? "bg-red-50 border-red-300"
                      : isActive
                        ? "bg-boston-navy/[0.04] border-boston-navy ring-2 ring-boston-navy/20 shadow-sm"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-card"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${badgeClass}`}
                  >
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 leading-relaxed">{pair.left}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {assignedRight && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          Matched to{" "}
                          {String.fromCharCode(
                            65 + shuffledRights.findIndex((r) => r.id === assignedRight)
                          )}
                          {!isRevealed && (
                            <button
                              type="button"
                              onClick={(e) => handleClearPair(e, pair.id)}
                              aria-label={`Clear match for complaint ${idx + 1}`}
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
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-boston-crimson">
                          Try again
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Responses */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-boston-teal px-1">
            Neighbour Responses
          </h3>
          {shuffledRights.map((resp, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const linkedLeftId = usedRightIds.get(resp.id);
            const linkedPairIdx = linkedLeftId ? pairs.findIndex((p) => p.id === linkedLeftId) : -1;
            const isCorrect = isChecked && linkedLeftId === resp.id;
            const isWrong = isChecked && !isRevealed && linkedLeftId && linkedLeftId !== resp.id;

            return (
              <button
                key={resp.id}
                type="button"
                onClick={() => handleSelectRight(resp.id)}
                className={`w-full rounded-xl border p-3.5 sm:p-4 text-left transition-all ${
                  isCorrect
                    ? "bg-emerald-50 border-emerald-400"
                    : isWrong
                      ? "bg-red-50 border-red-300"
                      : linkedPairIdx >= 0
                        ? "bg-slate-50 border-slate-300"
                        : activeLeftId
                          ? "bg-white border-boston-teal/50 hover:bg-teal-50/40 hover:border-boston-teal cursor-pointer"
                          : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold">
                    {letter}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 leading-relaxed">{resp.text}</p>
                    {linkedPairIdx >= 0 && (
                      <span
                        className={`inline-flex items-center gap-1 mt-2 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          PAIR_BADGE_COLORS[linkedPairIdx % PAIR_BADGE_COLORS.length]
                        }`}
                      >
                        Paired with #{linkedPairIdx + 1}
                      </span>
                    )}
                  </div>
                </div>
              </button>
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
