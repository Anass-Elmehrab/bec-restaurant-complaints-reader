"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Info, RotateCcw, Volume2, X } from "lucide-react";
import { seededShuffle } from "@/lib/shuffle";
import { isSpeechSupported, speakText } from "@/lib/speech";
import ActivityActionBar from "./ActivityActionBar";

function tokenizeSentence(sentence) {
  return sentence.trim().split(/\s+/);
}

export default function UnjumbleActivity({
  slide,
  savedAnswer,
  result,
  onSaveAnswer,
  onSaveResult,
  onReset,
}) {
  const sentences = useMemo(() => slide.unjumbleSentences || [], [slide.unjumbleSentences]);
  const prompts = useMemo(() => slide.complaintPrompts || [], [slide.complaintPrompts]);

  const tokenPools = useMemo(
    () =>
      sentences.map((sentence, idx) => {
        const words = tokenizeSentence(sentence).map((word, wIdx) => ({
          id: `${idx}-${wIdx}`,
          word,
        }));
        return seededShuffle(words, `${slide.id}-s-${idx}`);
      }),
    [sentences, slide.id]
  );

  // savedAnswer: array of arrays of token ids selected in order for each sentence
  const selections = useMemo(() => {
    if (Array.isArray(savedAnswer) && savedAnswer.length === sentences.length) {
      return savedAnswer;
    }
    return sentences.map(() => []);
  }, [savedAnswer, sentences]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [showPromptBank, setShowPromptBank] = useState(false);

  const isChecked = Boolean(result?.checked);
  const isRevealed = Boolean(result?.revealed);

  const buildText = (idx, ids) => {
    const map = new Map(tokenPools[idx].map((t) => [t.id, t.word]));
    return ids.map((id) => map.get(id)).filter(Boolean).join(" ");
  };

  const isSentenceCorrect = (idx) => {
    return buildText(idx, selections[idx]).trim() === sentences[idx].trim();
  };

  const addToken = (sIdx, tokenId) => {
    if (isRevealed) return;
    if (selections[sIdx].includes(tokenId)) return;
    const next = selections.map((arr, i) => (i === sIdx ? [...arr, tokenId] : arr));
    onSaveAnswer(next);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const removeToken = (sIdx, tokenId) => {
    if (isRevealed) return;
    const next = selections.map((arr, i) =>
      i === sIdx ? arr.filter((id) => id !== tokenId) : arr
    );
    onSaveAnswer(next);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const clearSentence = (sIdx) => {
    if (isRevealed) return;
    const next = selections.map((arr, i) => (i === sIdx ? [] : arr));
    onSaveAnswer(next);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const handleCheck = () => {
    let score = 0;
    sentences.forEach((_, idx) => {
      if (isSentenceCorrect(idx)) score += 1;
    });
    onSaveResult({
      checked: true,
      revealed: false,
      score,
      total: sentences.length,
    });
  };

  const handleShowAnswers = () => {
    const solved = sentences.map((sentence, idx) => {
      const targetWords = tokenizeSentence(sentence);
      const pool = [...tokenPools[idx]];
      const used = new Set();
      return targetWords.map((word) => {
        const match = pool.find((t) => t.word === word && !used.has(t.id));
        if (match) {
          used.add(match.id);
          return match.id;
        }
        return null;
      }).filter(Boolean);
    });
    onSaveAnswer(solved);
    onSaveResult({
      checked: true,
      revealed: true,
      score: sentences.length,
      total: sentences.length,
    });
  };

  const handleReset = () => {
    setActiveIdx(0);
    onReset();
  };

  const activePool = tokenPools[activeIdx] || [];
  const activeSelectedIds = selections[activeIdx] || [];
  const availableTokens = activePool.filter((t) => !activeSelectedIds.includes(t.id));
  const anyBuilt = selections.some((arr) => arr.length > 0);
  const currentCorrect = isChecked && isSentenceCorrect(activeIdx);
  const currentWrong = isChecked && !isRevealed && !isSentenceCorrect(activeIdx);

  return (
    <div className="space-y-5">
      {slide.externalEmbedNote && (
        <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-[13px] text-slate-600">
          <Info className="w-4 h-4 text-boston-navy shrink-0 mt-0.5" aria-hidden="true" />
          <span>{slide.externalEmbedNote}</span>
        </div>
      )}

      <p className="text-sm text-slate-600">
        Tap the words in the correct order to build each restaurant complaint sentence.
      </p>

      {/* Sentence Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {sentences.map((_, idx) => {
          const isCurrent = idx === activeIdx;
          const ok = isChecked && isSentenceCorrect(idx);
          const bad = isChecked && !isRevealed && !isSentenceCorrect(idx);
          const started = selections[idx].length > 0;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                isCurrent
                  ? "bg-boston-navy border-boston-navy text-white shadow-sm"
                  : ok
                    ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                    : bad
                      ? "bg-red-50 border-red-300 text-boston-crimson"
                      : started
                        ? "bg-slate-100 border-slate-300 text-boston-navy"
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              <span>Sentence {idx + 1}</span>
              {ok && <Check className="w-3.5 h-3.5" />}
              {bad && <X className="w-3.5 h-3.5" />}
            </button>
          );
        })}
      </div>

      {/* Active Sentence Builder Card */}
      <div
        className={`rounded-2xl border p-4 sm:p-6 space-y-5 transition-colors ${
          currentCorrect
            ? "bg-emerald-50/50 border-emerald-300"
            : currentWrong
              ? "bg-red-50/40 border-red-200"
              : "bg-slate-50/70 border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-boston-navy">
            Your Sentence ({activeIdx + 1} of {sentences.length})
          </h3>
          {activeSelectedIds.length > 0 && !isRevealed && (
            <button
              type="button"
              onClick={() => clearSentence(activeIdx)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-boston-crimson"
            >
              <RotateCcw className="w-3 h-3" />
              Clear line
            </button>
          )}
        </div>

        {/* Answer Tray */}
        <div className="min-h-[68px] rounded-xl border-2 border-dashed border-slate-300 bg-white p-3 flex flex-wrap items-center gap-2">
          {activeSelectedIds.length === 0 ? (
            <span className="text-sm text-slate-400 italic px-1">
              Tap words below to build the sentence here...
            </span>
          ) : (
            activeSelectedIds.map((id) => {
              const token = activePool.find((t) => t.id === id);
              if (!token) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => removeToken(activeIdx, id)}
                  disabled={isRevealed}
                  className="px-3 py-1.5 rounded-xl bg-boston-navy text-white text-sm font-semibold shadow-sm hover:bg-boston-navy-light disabled:cursor-default transition-colors"
                >
                  {token.word}
                </button>
              );
            })
          )}
        </div>

        {currentCorrect && (
          <p className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
            <Check className="w-4 h-4" /> Correct! &ldquo;{sentences[activeIdx]}&rdquo;
          </p>
        )}

        {currentWrong && (
          <p className="text-sm font-semibold text-boston-crimson flex flex-wrap items-center gap-1.5">
            <X className="w-4 h-4" />
            <span>Correct order:</span>
            <span className="underline">{sentences[activeIdx]}</span>
          </p>
        )}

        {/* Word Bank */}
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Word Bank
          </p>
          <div className="flex flex-wrap gap-2 min-h-[44px]">
            {availableTokens.length === 0 ? (
              <span className="text-xs text-slate-500 italic py-2">
                All words placed! Click &ldquo;Check Answers&rdquo; or tap a word above to move it back.
              </span>
            ) : (
              availableTokens.map((token) => (
                <button
                  key={token.id}
                  type="button"
                  onClick={() => addToken(activeIdx, token.id)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:border-boston-navy hover:bg-boston-navy/[0.04] shadow-sm transition-all"
                >
                  {token.word}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Phrase Bank (kept closed by default so unjumble isn't spoiled) */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setShowPromptBank((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <span>
            {showPromptBank ? "Hide" : "Show"} Extra Complaint Phrases Reference{" "}
            <span className="font-normal text-slate-500">(open after finishing the puzzle)</span>
          </span>
          {showPromptBank ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showPromptBank && (
          <div className="px-4 pb-4 pt-1 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {prompts.map((phrase, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 text-sm text-slate-700"
              >
                <span>{phrase}</span>
                {isSpeechSupported() && (
                  <button
                    type="button"
                    onClick={() => speakText(phrase, { rate: 0.92 })}
                    aria-label={`Listen to "${phrase}"`}
                    className="p-1 text-slate-400 hover:text-boston-navy shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <ActivityActionBar
        onCheck={handleCheck}
        onShowAnswers={handleShowAnswers}
        onReset={handleReset}
        checkDisabled={!anyBuilt}
        result={result}
      />
    </div>
  );
}
