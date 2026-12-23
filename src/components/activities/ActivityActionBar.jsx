"use client";

import { CheckCircle2, Eye, RotateCcw, Sparkles } from "lucide-react";

export default function ActivityActionBar({
  onCheck,
  onShowAnswers,
  onReset,
  checkDisabled = false,
  checkLabel = "Check Answers",
  result,
  extraControls = null,
}) {
  const isChecked = Boolean(result?.checked);
  const isRevealed = Boolean(result?.revealed);
  const hasScore = isChecked && !isRevealed && typeof result?.score === "number" && typeof result?.total === "number";
  const isPerfect = hasScore && result.score === result.total;

  return (
    <div className="pt-5 mt-6 border-t border-slate-200/80 flex flex-col gap-3">
      {(hasScore || isRevealed) && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${
            isRevealed
              ? "bg-sky-50 border-sky-200 text-sky-900"
              : isPerfect
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {isPerfect ? (
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            ) : isRevealed ? (
              <Eye className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isRevealed
                ? "Model answers are shown below. Reset anytime to try again."
                : isPerfect
                  ? `Excellent work! You got all ${result.score} of ${result.total} right.`
                  : `You scored ${result.score} out of ${result.total}. Review the highlighted items and try again.`}
            </span>
          </div>
          {hasScore && (
            <span
              className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-bold tabular-nums ${
                isPerfect ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"
              }`}
            >
              {result.score}/{result.total}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCheck}
            disabled={checkDisabled}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-boston-navy text-white text-sm font-semibold hover:bg-boston-navy-light disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-sm min-h-[42px]"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{checkLabel}</span>
          </button>

          <button
            type="button"
            onClick={onShowAnswers}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors min-h-[42px]"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Show Answers</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-transparent text-slate-600 hover:bg-slate-100 text-sm font-semibold transition-colors min-h-[42px]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {extraControls && <div className="flex items-center gap-2">{extraControls}</div>}
      </div>
    </div>
  );
}
