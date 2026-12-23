"use client";

import { useState } from "react";
import { Check, CheckCircle2, ChevronDown, ChevronUp, Copy, Mail, RotateCcw } from "lucide-react";

const MODEL_EMAIL = `Subject: Complaint about my visit last weekend

Dear Manager,

I visited your restaurant on Saturday evening with my family. There was a problem with our meal. My chicken pasta was cold and the chicken was undercooked. I told the waiter, and he apologized politely, took the dish back, and offered a free drink. I would like a partial refund or a discount on my next visit.

Best regards,
[Your Name]`;

export default function WritingActivity({ slide, draft, onUpdateDraft }) {
  const task = slide.writingTask;
  const [copied, setCopied] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const body = draft?.body || "";
  const subject = draft?.subject ?? "Complaint about my visit last weekend";
  const checkedItems = Array.isArray(draft?.checklist) ? draft.checklist : [];

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const inTarget = wordCount >= task.minWords && wordCount <= task.maxWords;
  const overTarget = wordCount > task.maxWords;
  const progressPct = Math.min(100, Math.round((wordCount / task.maxWords) * 100));

  const toggleChecklistItem = (item) => {
    const next = checkedItems.includes(item)
      ? checkedItems.filter((i) => i !== item)
      : [...checkedItems, item];
    onUpdateDraft({ checklist: next });
  };

  const insertStarter = (starter) => {
    const cleanStarter = starter.replace(/\.\.\.$/, " ");
    const separator = body.trim().length > 0 && !body.endsWith("\n") && !body.endsWith(" ") ? " " : "";
    onUpdateDraft({ body: `${body}${separator}${cleanStarter}` });
  };

  const handleCopy = async () => {
    const fullEmail = `To: Restaurant Manager\nSubject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(fullEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div className="space-y-5">
      {/* Task Prompt */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5">
        <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed font-medium">
          {task.prompt}
        </p>
        <p className="text-xs font-semibold text-boston-teal mt-2">
          Target length: {task.minWords}–{task.maxWords} words · Draft saves automatically in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Email Composer */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden flex flex-col">
          <div className="bg-boston-navy text-white px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Mail className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>New Email Draft</span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                inTarget
                  ? "bg-emerald-500 text-white"
                  : overTarget
                    ? "bg-amber-400 text-boston-navy"
                    : "bg-white/15 text-white"
              }`}
            >
              {wordCount} words
            </span>
          </div>

          <div className="px-4 py-2.5 border-b border-slate-100 text-xs sm:text-sm flex items-center gap-2">
            <span className="font-semibold text-slate-400 w-16 shrink-0">To:</span>
            <span className="text-slate-700 font-medium">Restaurant Manager</span>
          </div>

          <div className="px-4 py-2 border-b border-slate-100 text-xs sm:text-sm flex items-center gap-2">
            <label htmlFor="email-subject" className="font-semibold text-slate-400 w-16 shrink-0">
              Subject:
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => onUpdateDraft({ subject: e.target.value })}
              className="flex-1 min-w-0 py-1 bg-transparent text-slate-900 font-medium focus:outline-none focus:ring-0"
            />
          </div>

          <div className="p-4 flex-1 flex flex-col gap-3">
            <textarea
              value={body}
              onChange={(e) => onUpdateDraft({ body: e.target.value })}
              rows={8}
              placeholder="Dear Manager,&#10;&#10;Write your restaurant complaint email here..."
              aria-label="Complaint email body"
              className="w-full flex-1 resize-y rounded-xl border border-slate-200 p-3.5 text-sm sm:text-[15px] text-slate-800 leading-relaxed focus:border-boston-navy focus:ring-2 focus:ring-boston-navy/15"
            />

            {/* Word Count Bar */}
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    inTarget ? "bg-emerald-500" : overTarget ? "bg-amber-500" : "bg-boston-navy"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={`font-semibold ${
                    inTarget
                      ? "text-emerald-700"
                      : overTarget
                        ? "text-amber-700"
                        : "text-slate-600"
                  }`}
                >
                  {inTarget
                    ? "Great length! Right on target (40–60 words)."
                    : overTarget
                      ? `${wordCount - task.maxWords} word(s) above the ${task.maxWords}-word guide.`
                      : `Add ${task.minWords - wordCount} more word(s) to reach the minimum.`}
                </span>
                <span className="text-slate-400 tabular-nums">
                  {task.minWords}–{task.maxWords} target
                </span>
              </div>
            </div>

            {/* Composer Actions */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={wordCount === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-boston-navy text-white text-xs sm:text-sm font-semibold hover:bg-boston-navy-light disabled:opacity-40 transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "Copied!" : "Copy Email"}</span>
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  disabled={wordCount === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Draft</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateDraft({ body: "", checklist: [] });
                      setConfirmClear(false);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-boston-crimson text-white text-xs font-semibold"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Checklist + Sentence Starters */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-boston-navy">
              Include in Your Email
            </h3>
            <div className="space-y-2">
              {task.checklist.map((item) => {
                const done = checkedItems.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleChecklistItem(item)}
                    aria-pressed={done}
                    className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl border text-left text-xs sm:text-sm transition-colors ${
                      done
                        ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        done ? "text-emerald-600" : "text-slate-300"
                      }`}
                    />
                    <span className="capitalize">{item}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-boston-teal">
              Sentence Starters (tap to add)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {task.starters.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => insertStarter(starter)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-boston-teal/40 text-xs text-slate-700 font-medium text-left transition-colors"
                >
                  + {starter}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Model Example */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setShowExample((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span>{showExample ? "Hide" : "Show"} Model Email Example</span>
          {showExample ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>
        {showExample && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-100">
            <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-4 border border-slate-200/80">
              {MODEL_EMAIL}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
