"use client";

import { Check, X } from "lucide-react";
import ActivityActionBar from "./ActivityActionBar";

export default function DefinitionMatchSlide({
  slide,
  savedAnswer,
  result,
  onSaveAnswer,
  onSaveResult,
  onReset,
}) {
  const { items = [], definitions = [] } = slide.definitionMatch || {};
  const assignments = savedAnswer && typeof savedAnswer === "object" ? savedAnswer : {};

  const isChecked = Boolean(result?.checked);
  const isRevealed = Boolean(result?.revealed);

  const defById = new Map(definitions.map((d) => [d.id, d.text]));
  const usedLetters = new Set(Object.values(assignments).filter(Boolean));

  const assignLetter = (itemId, letter) => {
    if (isRevealed) return;
    const next = { ...assignments };
    if (next[itemId] === letter) {
      delete next[itemId];
    } else {
      // Remove duplicate use of same letter for clarity
      Object.keys(next).forEach((k) => {
        if (next[k] === letter) delete next[k];
      });
      next[itemId] = letter;
    }
    onSaveAnswer(next);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const handleCheck = () => {
    let score = 0;
    items.forEach((item) => {
      if (assignments[item.id] === item.correctDefinitionId) score += 1;
    });
    onSaveResult({
      checked: true,
      revealed: false,
      score,
      total: items.length,
    });
  };

  const handleShowAnswers = () => {
    const solved = {};
    items.forEach((item) => {
      solved[item.id] = item.correctDefinitionId;
    });
    onSaveAnswer(solved);
    onSaveResult({
      checked: true,
      revealed: true,
      score: items.length,
      total: items.length,
    });
  };

  const answeredCount = Object.keys(assignments).length;

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">
        Choose the letter (<span className="font-semibold text-boston-navy">a–e</span>) that matches
        each vocabulary word.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Definitions Reference Box */}
        <aside className="lg:col-span-5 order-1 lg:order-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2.5 lg:sticky lg:top-24">
            <h3 className="text-xs font-bold uppercase tracking-wider text-boston-teal mb-1">
              Definitions
            </h3>
            {definitions.map((def) => {
              const isUsed = usedLetters.has(def.id);
              return (
                <div
                  key={def.id}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-sm transition-colors ${
                    isUsed
                      ? "bg-white/60 border-slate-200/70 text-slate-500"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                >
                  <span
                    className={`shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold uppercase ${
                      isUsed ? "bg-slate-200 text-slate-500" : "bg-boston-teal text-white"
                    }`}
                  >
                    {def.id}
                  </span>
                  <span className="leading-snug pt-0.5">{def.text}</span>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Words Column */}
        <div className="lg:col-span-7 order-2 lg:order-1 space-y-3">
          {items.map((item) => {
            const chosen = assignments[item.id];
            const isCorrect = isChecked && chosen === item.correctDefinitionId;
            const isWrong = isChecked && !isRevealed && chosen !== item.correctDefinitionId;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  isCorrect
                    ? "bg-emerald-50/70 border-emerald-400"
                    : isWrong
                      ? "bg-red-50/50 border-red-300"
                      : "bg-white border-slate-200 shadow-card"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="shrink-0 w-7 h-7 rounded-lg bg-boston-navy text-white flex items-center justify-center text-xs font-bold">
                      {item.id}
                    </span>
                    <span className="font-serif text-lg font-semibold text-boston-navy truncate">
                      {item.word}
                    </span>
                    {isCorrect && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {isWrong && <X className="w-4 h-4 text-boston-crimson shrink-0" />}
                  </div>

                  {/* Letter Selection Pills */}
                  <div
                    className="flex items-center gap-1.5"
                    role="group"
                    aria-label={`Choose definition for ${item.word}`}
                  >
                    {definitions.map((def) => {
                      const active = chosen === def.id;
                      return (
                        <button
                          key={def.id}
                          type="button"
                          onClick={() => assignLetter(item.id, def.id)}
                          aria-pressed={active}
                          className={`w-9 h-9 rounded-lg border text-xs font-bold uppercase transition-all ${
                            active
                              ? isCorrect
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : isWrong
                                  ? "bg-boston-crimson border-boston-crimson text-white"
                                  : "bg-boston-navy border-boston-navy text-white shadow-sm"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:border-boston-navy/50"
                          }`}
                        >
                          {def.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {chosen && (
                  <p className="mt-2.5 text-xs text-slate-600 bg-white/80 px-3 py-1.5 rounded-lg border border-slate-200/80">
                    <span className="font-bold uppercase text-boston-teal mr-1">{chosen}.</span>
                    {defById.get(chosen)}
                  </p>
                )}

                {isWrong && (
                  <p className="mt-2 text-xs font-semibold text-boston-crimson">
                    Correct match:{" "}
                    <span className="uppercase">{item.correctDefinitionId}</span> —{" "}
                    {defById.get(item.correctDefinitionId)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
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
