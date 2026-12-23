"use client";

import { Check, X } from "lucide-react";
import ActivityActionBar from "./ActivityActionBar";

export default function MixedQuizSlide({
  slide,
  savedAnswer,
  result,
  onSaveAnswer,
  onSaveResult,
  onReset,
}) {
  const mcqs = slide.mcqs || [];
  const fillBlanks = slide.fillBlanks || [];
  const trueFalse = slide.trueFalse || [];

  const answer =
    savedAnswer && typeof savedAnswer === "object"
      ? {
          mcqs: savedAnswer.mcqs || {},
          fillBlanks: savedAnswer.fillBlanks || {},
          trueFalse: savedAnswer.trueFalse || {},
        }
      : { mcqs: {}, fillBlanks: {}, trueFalse: {} };

  const isChecked = Boolean(result?.checked);
  const isRevealed = Boolean(result?.revealed);

  const updateSection = (section, id, value) => {
    if (isRevealed) return;
    onSaveAnswer({
      ...answer,
      [section]: {
        ...answer[section],
        [id]: value,
      },
    });
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const totalItems = mcqs.length + fillBlanks.length + trueFalse.length;
  const answeredCount =
    Object.keys(answer.mcqs).length +
    Object.values(answer.fillBlanks).filter((v) => String(v || "").trim().length > 0).length +
    Object.keys(answer.trueFalse).length;

  const handleCheck = () => {
    let score = 0;
    mcqs.forEach((q) => {
      if (answer.mcqs[q.id] === q.answerIndex) score += 1;
    });
    fillBlanks.forEach((fb) => {
      if (String(answer.fillBlanks[fb.id] || "").trim().toLowerCase() === fb.answer.toLowerCase()) {
        score += 1;
      }
    });
    trueFalse.forEach((tf) => {
      if (answer.trueFalse[tf.id] === tf.answer) score += 1;
    });

    onSaveResult({
      checked: true,
      revealed: false,
      score,
      total: totalItems,
    });
  };

  const handleShowAnswers = () => {
    const solvedMcqs = {};
    mcqs.forEach((q) => {
      solvedMcqs[q.id] = q.answerIndex;
    });
    const solvedBlanks = {};
    fillBlanks.forEach((fb) => {
      solvedBlanks[fb.id] = fb.answer;
    });
    const solvedTf = {};
    trueFalse.forEach((tf) => {
      solvedTf[tf.id] = tf.answer;
    });

    onSaveAnswer({ mcqs: solvedMcqs, fillBlanks: solvedBlanks, trueFalse: solvedTf });
    onSaveResult({
      checked: true,
      revealed: true,
      score: totalItems,
      total: totalItems,
    });
  };

  return (
    <div className="space-y-8">
      {/* Part A: Multiple Choice */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 rounded-full bg-boston-navy text-white text-[11px] font-bold uppercase tracking-wider">
            Part A
          </span>
          <h3 className="text-sm sm:text-base font-bold text-boston-navy">
            Multiple Choice Questions
          </h3>
        </div>

        <div className="space-y-4">
          {mcqs.map((q, qIdx) => {
            const selected = answer.mcqs[q.id];
            const isCorrect = isChecked && selected === q.answerIndex;
            const isWrong = isChecked && !isRevealed && selected !== q.answerIndex;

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
                    const chosen = selected === optIdx;
                    const showRight = isChecked && optIdx === q.answerIndex;
                    const showWrong = isChecked && !isRevealed && chosen && optIdx !== q.answerIndex;

                    return (
                      <button
                        key={`${q.id}-${optIdx}`}
                        type="button"
                        onClick={() => updateSection("mcqs", q.id, optIdx)}
                        aria-pressed={chosen}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left text-sm transition-all ${
                          showRight
                            ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold"
                            : showWrong
                              ? "bg-red-50 border-red-400 text-red-900 font-medium"
                              : chosen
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
                                : chosen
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
      </section>

      {/* Part B: Fill in the Blanks */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 rounded-full bg-boston-teal text-white text-[11px] font-bold uppercase tracking-wider">
            Part B
          </span>
          <h3 className="text-sm sm:text-base font-bold text-boston-navy">Fill in the Blanks</h3>
        </div>

        <div className="space-y-3">
          {fillBlanks.map((fb, idx) => {
            const val = answer.fillBlanks[fb.id] || "";
            const isCorrect =
              isChecked && val.trim().toLowerCase() === fb.answer.toLowerCase();
            const isWrong =
              isChecked && !isRevealed && val.trim().toLowerCase() !== fb.answer.toLowerCase();

            return (
              <div
                key={fb.id}
                className={`rounded-2xl border p-4 flex flex-col gap-2 ${
                  isCorrect
                    ? "bg-emerald-50/50 border-emerald-300"
                    : isWrong
                      ? "bg-red-50/40 border-red-200"
                      : "bg-slate-50/60 border-slate-200"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-sm sm:text-[15px] text-slate-800">
                  <span className="font-bold text-boston-navy">{idx + 1}.</span>
                  <span>{fb.before}</span>
                  <input
                    type="text"
                    value={val}
                    readOnly={isRevealed}
                    onChange={(e) => updateSection("fillBlanks", fb.id, e.target.value)}
                    placeholder="type word..."
                    aria-label={`Blank ${idx + 1}: ${fb.before}`}
                    className={`w-36 sm:w-44 px-3 py-1.5 rounded-lg border text-sm font-semibold transition-colors ${
                      isCorrect
                        ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                        : isWrong
                          ? "bg-white border-red-400 text-red-900"
                          : "bg-white border-slate-300 text-boston-navy focus:border-boston-navy"
                    }`}
                  />
                  <span>{fb.after}</span>
                  {isCorrect && <Check className="w-4 h-4 text-emerald-600" aria-label="Correct" />}
                  {isWrong && <X className="w-4 h-4 text-boston-crimson" aria-label="Incorrect" />}
                </div>
                {isWrong && (
                  <p className="text-xs font-semibold text-boston-crimson">
                    Correct answer: <span className="underline">{fb.answer}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Part C: True / False */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-[11px] font-bold uppercase tracking-wider">
            Part C
          </span>
          <h3 className="text-sm sm:text-base font-bold text-boston-navy">True or False</h3>
        </div>

        <div className="space-y-3">
          {trueFalse.map((tf, idx) => {
            const val = answer.trueFalse[tf.id];
            const isCorrect = isChecked && val === tf.answer;
            const isWrong = isChecked && !isRevealed && val !== tf.answer;

            return (
              <div
                key={tf.id}
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isCorrect
                    ? "bg-emerald-50/50 border-emerald-300"
                    : isWrong
                      ? "bg-red-50/40 border-red-200"
                      : "bg-slate-50/60 border-slate-200"
                }`}
              >
                <div className="space-y-1">
                  <p className="text-sm sm:text-[15px] font-medium text-slate-800">
                    <span className="font-bold text-boston-navy mr-1.5">{idx + 1}.</span>
                    {tf.statement}
                  </p>
                  {isWrong && (
                    <p className="text-xs font-semibold text-boston-crimson">
                      Correct answer: {tf.answer ? "True" : "False"}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {[true, false].map((boolVal) => {
                    const chosen = val === boolVal;
                    const showRight = isChecked && tf.answer === boolVal;
                    const showWrong = isChecked && !isRevealed && chosen && tf.answer !== boolVal;

                    return (
                      <button
                        key={String(boolVal)}
                        type="button"
                        onClick={() => updateSection("trueFalse", tf.id, boolVal)}
                        aria-pressed={chosen}
                        className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all min-w-[78px] ${
                          showRight
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : showWrong
                              ? "bg-boston-crimson border-boston-crimson text-white"
                              : chosen
                                ? "bg-boston-navy border-boston-navy text-white shadow-sm"
                                : "bg-white border-slate-300 text-slate-700 hover:border-boston-navy/40"
                        }`}
                      >
                        {boolVal ? "True" : "False"}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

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
