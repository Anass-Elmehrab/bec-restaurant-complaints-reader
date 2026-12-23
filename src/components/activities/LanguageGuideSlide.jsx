"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Lightbulb, Volume2 } from "lucide-react";
import { isSpeechSupported, speakText, stopSpeech } from "@/lib/speech";

const COLUMN_THEMES = [
  {
    headerBg: "bg-boston-navy",
    border: "border-boston-navy/20",
    quoteBg: "bg-slate-50 border-boston-navy",
    pill: "text-boston-navy bg-slate-100",
  },
  {
    headerBg: "bg-boston-teal",
    border: "border-teal-200",
    quoteBg: "bg-teal-50/70 border-boston-teal",
    pill: "text-boston-teal bg-teal-50",
  },
  {
    headerBg: "bg-boston-crimson",
    border: "border-red-200",
    quoteBg: "bg-red-50/60 border-boston-crimson",
    pill: "text-boston-crimson bg-red-50",
  },
];

export default function LanguageGuideSlide({ slide }) {
  const columns = slide.languageColumns || [];
  const [speechReady, setSpeechReady] = useState(false);
  const [copiedPhrase, setCopiedPhrase] = useState(null);

  useEffect(() => {
    setSpeechReady(isSpeechSupported());
    return () => stopSpeech();
  }, []);

  const handleCopy = async (phrase) => {
    try {
      await navigator.clipboard.writeText(phrase);
      setCopiedPhrase(phrase);
      setTimeout(() => {
        setCopiedPhrase((prev) => (prev === phrase ? null : prev));
      }, 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {columns.map((col, colIdx) => {
          const theme = COLUMN_THEMES[colIdx % COLUMN_THEMES.length];
          return (
            <section
              key={col.title}
              className={`rounded-2xl border ${theme.border} bg-white shadow-card overflow-hidden flex flex-col`}
            >
              <div className={`${theme.headerBg} text-white px-4 py-3.5`}>
                <h3 className="font-serif text-lg font-semibold leading-snug">{col.title}</h3>
                <p className="text-xs text-white/85 mt-1 leading-relaxed">{col.subtitle}</p>
              </div>

              <div className="p-4 flex-1 flex flex-col gap-3">
                <blockquote className={`rounded-r-xl border-l-4 px-3.5 py-2.5 ${theme.quoteBg}`}>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                    Key Example
                  </span>
                  <p className="text-sm font-semibold text-slate-900 italic">
                    &ldquo;{col.sampleQuote}&rdquo;
                  </p>
                </blockquote>

                <div className="space-y-2 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-0.5">
                    Useful Expressions
                  </p>
                  {col.expressions.map((expr, idx) => {
                    const isCopied = copiedPhrase === expr;
                    return (
                      <div
                        key={idx}
                        className="group flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-slate-200 px-3 py-2 transition-colors"
                      >
                        <p className="text-[13px] text-slate-800 leading-snug pt-0.5">{expr}</p>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {speechReady && (
                            <button
                              type="button"
                              onClick={() => speakText(expr, { rate: 0.92 })}
                              aria-label={`Listen to "${expr}"`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-boston-navy hover:bg-slate-100 transition-colors"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(expr)}
                            aria-label={`Copy "${expr}"`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-boston-navy hover:bg-slate-100 transition-colors"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex items-start gap-3 px-4 py-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-sm text-amber-950">
        <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-bold">Speaking Tip:</span> Keep your voice calm and polite, even
          when refusing an apology. Using phrases like <em>&ldquo;I&apos;m still not happy with this&rdquo;</em>{" "}
          or <em>&ldquo;I would like a better solution&rdquo;</em> helps staff solve the problem faster.
        </p>
      </div>
    </div>
  );
}
