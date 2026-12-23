"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Headphones,
  ListOrdered,
  MessageSquare,
  PenLine,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  UtensilsCrossed,
} from "lucide-react";
import { LESSON_META, SLIDE_TYPE_META } from "@/data/lessonData";
import MatchingPairsActivity from "@/components/activities/MatchingPairsActivity";
import DialogueSlide from "@/components/activities/DialogueSlide";
import VocabularySlide from "@/components/activities/VocabularySlide";
import MixedQuizSlide from "@/components/activities/MixedQuizSlide";
import DefinitionMatchSlide from "@/components/activities/DefinitionMatchSlide";
import ListeningQuizSlide from "@/components/activities/ListeningQuizSlide";
import LanguageGuideSlide from "@/components/activities/LanguageGuideSlide";
import UnjumbleActivity from "@/components/activities/UnjumbleActivity";
import GroupSortActivity from "@/components/activities/GroupSortActivity";
import ScenarioMatchActivity from "@/components/activities/ScenarioMatchActivity";
import WritingActivity from "@/components/activities/WritingActivity";

function CoverSlide({ slide, stats, onNext, onOpenDrawer }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-boston-navy-deep via-boston-navy to-boston-navy-light text-white p-6 sm:p-10 lg:p-12 shadow-lg">
      {/* Subtle geometric accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-boston-crimson/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-boston-teal/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 max-w-2xl space-y-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-boston-crimson text-white text-xs font-bold uppercase tracking-wider shadow-sm">
            {LESSON_META.level}
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/12 border border-white/15 text-slate-100 text-xs font-semibold tracking-wide">
            {LESSON_META.unit}
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/12 border border-white/15 text-amber-300 text-xs font-bold tracking-wider">
            {LESSON_META.lesson}
          </span>
        </div>

        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            <UtensilsCrossed className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>Boston English Center · Digital Lesson Reader</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]">
            {slide.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
            Learn how to describe food and order problems clearly, complain politely, respond to
            apologies, and write a short complaint email to a restaurant manager.
          </p>
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {[
            { icon: Clock, label: "~45 min", sub: "17 Slides" },
            { icon: MessageSquare, label: "Role-Play", sub: "2 Dialogues" },
            { icon: Headphones, label: "Listening", sub: "Audio Quiz" },
            { icon: PenLine, label: "Writing", sub: "40–60 Words" },
          ].map(({ icon: Icon, label, sub }) => (
            <div
              key={label}
              className="rounded-xl bg-white/10 border border-white/15 px-3 py-2.5 backdrop-blur-sm"
            >
              <Icon className="w-4 h-4 text-amber-300 mb-1" aria-hidden="true" />
              <p className="text-xs font-bold text-white leading-tight">{label}</p>
              <p className="text-[11px] text-slate-300 leading-tight mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-boston-navy text-sm sm:text-base font-bold hover:bg-amber-50 shadow-lg transition-colors"
          >
            <span>Start Lesson</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/25 text-white text-sm font-semibold hover:bg-white/20 transition-colors"
          >
            <ListOrdered className="w-4 h-4" aria-hidden="true" />
            <span>Browse All 17 Slides</span>
          </button>
        </div>

        {stats.visitedCount > 1 && (
          <p className="text-xs text-slate-300">
            Progress saved automatically · {stats.visitedCount} of {stats.totalSlides} slides viewed
            so far.
          </p>
        )}
      </div>
    </div>
  );
}

function ObjectivesSlide({ slide, checkedObjectives = [], onToggleObjective }) {
  const checkedSet = new Set(checkedObjectives);
  const stages = [
    { label: "Warm-Up", slides: "Slides 3–4" },
    { label: "Video & Vocab", slides: "Slides 5–8" },
    { label: "Listening", slides: "Slides 9–11" },
    { label: "Language & Practice", slides: "Slides 12–15" },
    { label: "Write & Reflect", slides: "Slides 16–17" },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        {slide.objectives.map((obj, idx) => {
          const checked = checkedSet.has(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onToggleObjective(idx)}
              aria-pressed={checked}
              className={`w-full flex items-center gap-3.5 p-4 rounded-2xl border text-left transition-all ${
                checked
                  ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                  : "bg-slate-50/70 border-slate-200 hover:border-boston-navy/35 hover:bg-white text-slate-800"
              }`}
            >
              <span
                className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold transition-colors ${
                  checked ? "bg-emerald-600 text-white" : "bg-boston-navy text-white"
                }`}
              >
                {checked ? <Check className="w-4 h-4" /> : idx + 1}
              </span>
              <span className="text-sm sm:text-base font-medium leading-snug flex-1">
                {obj.charAt(0).toUpperCase() + obj.slice(1)}
              </span>
              <span className="hidden sm:inline text-[11px] font-semibold text-slate-400">
                {checked ? "Got it!" : "Mark ready"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-boston-navy">
          <Target className="w-4 h-4 text-boston-crimson" aria-hidden="true" />
          <span>Lesson Roadmap</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {stages.map((stage, idx) => (
            <div
              key={stage.label}
              className="rounded-xl bg-white border border-slate-200 px-3 py-2.5 text-center"
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider text-boston-teal">
                Step {idx + 1}
              </span>
              <span className="block text-xs font-bold text-boston-navy mt-0.5 leading-snug">
                {stage.label}
              </span>
              <span className="block text-[11px] text-slate-500 mt-0.5">{stage.slides}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Tip: Check off each objective as you feel confident with it — your checklist stays saved as
        you move through the lesson.
      </p>
    </div>
  );
}

function DiscussionSlide({ slide, discussionNotes = {}, onSaveNote }) {
  const questions = slide.discussionQuestions || [];
  const [spotlightIdx, setSpotlightIdx] = useState(null);
  const [openNoteIdx, setOpenNoteIdx] = useState(null);

  const pickRandom = () => {
    if (questions.length === 0) return;
    let next = Math.floor(Math.random() * questions.length);
    if (questions.length > 1 && next === spotlightIdx) {
      next = (next + 1) % questions.length;
    }
    setSpotlightIdx(next);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Discuss these questions with a partner or teacher, or jot down a quick idea for each one.
        </p>
        <button
          type="button"
          onClick={pickRandom}
          className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-boston-navy/10 hover:bg-boston-navy text-boston-navy hover:text-white text-xs font-bold transition-colors self-start sm:self-auto"
        >
          <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Spotlight Question</span>
        </button>
      </div>

      <div className="space-y-3">
        {questions.map((question, idx) => {
          const isSpotlight = spotlightIdx === idx;
          const noteOpen = openNoteIdx === idx;
          const noteText = discussionNotes[idx] || "";

          return (
            <div
              key={idx}
              className={`rounded-2xl border p-4 transition-all ${
                isSpotlight
                  ? "bg-amber-50/80 border-amber-400 shadow-md ring-2 ring-amber-200"
                  : "bg-white border-slate-200 shadow-card"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold ${
                    isSpotlight ? "bg-amber-500 text-white" : "bg-boston-navy text-white"
                  }`}
                >
                  {idx + 1}
                </span>

                <div className="flex-1 min-w-0">
                  <p className="font-serif text-lg sm:text-[19px] font-medium text-boston-navy leading-snug">
                    {question}
                  </p>

                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setOpenNoteIdx(noteOpen ? null : idx)}
                      className="text-xs font-semibold text-boston-teal hover:underline"
                    >
                      {noteOpen ? "Hide my notes" : noteText ? "Edit my note" : "+ Add quick note"}
                    </button>
                    {isSpotlight && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Speaking Spotlight
                      </span>
                    )}
                  </div>

                  {noteOpen && (
                    <textarea
                      value={noteText}
                      onChange={(e) => onSaveNote(idx, e.target.value)}
                      rows={2}
                      placeholder="Write a few keywords to help you speak..."
                      className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-boston-navy"
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OutroSlide({ slide, stats, reflection, onSetReflection, onOpenDrawer, onGoHome }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!reflection.trim()) return;
    try {
      await navigator.clipboard.writeText(
        `Boston English Center — Restaurant Complaints\nMy reflection: ${reflection.trim()}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-boston-navy via-boston-navy-light to-boston-teal text-white p-6 sm:p-8 text-center space-y-3 shadow-md">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-white/15 flex items-center justify-center">
          <Award className="w-8 h-8 text-amber-300" aria-hidden="true" />
        </div>
        <h3 className="font-serif text-2xl sm:text-3xl font-bold">
          Great work completing this lesson!
        </h3>
        <p className="text-sm sm:text-base text-slate-100 max-w-xl mx-auto leading-relaxed">
          {slide.outroPrompt}
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
          <BookOpen className="w-5 h-5 text-boston-navy mx-auto mb-1.5" aria-hidden="true" />
          <p className="text-xl font-extrabold text-boston-navy tabular-nums">
            {stats.visitedCount}/{stats.totalSlides}
          </p>
          <p className="text-xs font-medium text-slate-500">Slides Viewed</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1.5" aria-hidden="true" />
          <p className="text-xl font-extrabold text-emerald-700 tabular-nums">
            {stats.checkedActivitiesCount}/{stats.scoredActivitiesTotal}
          </p>
          <p className="text-xs font-medium text-slate-500">Tasks Checked</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
          <Sparkles className="w-5 h-5 text-amber-600 mx-auto mb-1.5" aria-hidden="true" />
          <p className="text-xl font-extrabold text-boston-navy tabular-nums">
            {stats.totalCheckedPossible > 0
              ? `${stats.totalScore}/${stats.totalCheckedPossible}`
              : "—"}
          </p>
          <p className="text-xs font-medium text-slate-500">Quiz Score</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
          <PenLine className="w-5 h-5 text-boston-teal mx-auto mb-1.5" aria-hidden="true" />
          <p className="text-xl font-extrabold text-boston-navy tabular-nums">
            {stats.learnedVocabCount}/{stats.totalVocabTerms}
          </p>
          <p className="text-xs font-medium text-slate-500">Words Learned</p>
        </div>
      </div>

      {/* Reflection Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3 shadow-card">
        <label htmlFor="lesson-reflection" className="block text-sm font-bold text-boston-navy">
          Share Your Takeaway
        </label>
        <textarea
          id="lesson-reflection"
          value={reflection}
          onChange={(e) => onSetReflection(e.target.value)}
          rows={3}
          placeholder="Example: Today I learnt 'undercooked' and 'We removed it from your bill.'"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 leading-relaxed focus:border-boston-navy"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!reflection.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-boston-navy text-white text-xs sm:text-sm font-semibold hover:bg-boston-navy-light disabled:opacity-40 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied!" : "Copy Reflection"}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenDrawer}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-boston-navy"
            >
              <ListOrdered className="w-4 h-4" />
              <span>Review Slides</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs sm:text-sm font-semibold text-slate-700"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Back to Slide 1</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SlideRenderer({
  slide,
  progress,
  onNext,
  onGoHome,
  onOpenDrawer,
}) {
  const {
    state,
    stats,
    saveAnswer,
    saveResult,
    resetActivity,
    toggleVocabTerm,
    toggleObjective,
    saveDiscussionNote,
    updateWritingDraft,
    setReflection,
  } = progress;

  if (slide.type === "cover") {
    return (
      <CoverSlide
        slide={slide}
        stats={stats}
        onNext={onNext}
        onOpenDrawer={onOpenDrawer}
      />
    );
  }

  const typeLabel = SLIDE_TYPE_META[slide.type]?.label || "Lesson";
  const isCompleted = stats.completedIds.has(slide.id);

  return (
    <article className="bg-white rounded-2xl border border-slate-200/90 shadow-reader overflow-hidden">
      {/* Slide Card Header */}
      <div className="px-5 sm:px-8 pt-5 sm:pt-7 pb-4 sm:pb-5 border-b border-slate-100 bg-gradient-to-b from-slate-50/70 to-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-boston-navy text-white text-[11px] font-bold tabular-nums">
              Slide {slide.slideNumber}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-boston-slate text-[11px] font-bold uppercase tracking-wider">
              {typeLabel}
            </span>
          </div>

          {isCompleted && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Completed
            </span>
          )}
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-boston-navy tracking-tight leading-tight">
          {slide.title}
        </h2>
        {slide.subtitle && (
          <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5 leading-relaxed">
            {slide.subtitle}
          </p>
        )}
      </div>

      {/* Slide Content Body */}
      <div className="p-5 sm:p-8">
        {slide.type === "objectives" && (
          <ObjectivesSlide
            slide={slide}
            checkedObjectives={state.checkedObjectives}
            onToggleObjective={toggleObjective}
          />
        )}

        {slide.type === "matching-pairs" && (
          <MatchingPairsActivity
            slide={slide}
            savedAnswer={state.answers[slide.id]}
            result={state.results[slide.id]}
            onSaveAnswer={(val) => saveAnswer(slide.id, val)}
            onSaveResult={(res) => saveResult(slide.id, res)}
            onReset={() => resetActivity(slide.id)}
          />
        )}

        {slide.type === "discussion" && (
          <DiscussionSlide
            slide={slide}
            discussionNotes={state.discussionNotes}
            onSaveNote={saveDiscussionNote}
          />
        )}

        {(slide.type === "dialogue-video" || slide.type === "roleplay-video") && (
          <DialogueSlide slide={slide} />
        )}

        {slide.type === "vocabulary" && (
          <VocabularySlide
            slide={slide}
            learnedTerms={state.learnedVocab[slide.id] || []}
            onToggleLearned={(term) => toggleVocabTerm(slide.id, term)}
          />
        )}

        {slide.type === "mixed-quiz" && (
          <MixedQuizSlide
            slide={slide}
            savedAnswer={state.answers[slide.id]}
            result={state.results[slide.id]}
            onSaveAnswer={(val) => saveAnswer(slide.id, val)}
            onSaveResult={(res) => saveResult(slide.id, res)}
            onReset={() => resetActivity(slide.id)}
          />
        )}

        {slide.type === "definition-match" && (
          <DefinitionMatchSlide
            slide={slide}
            savedAnswer={state.answers[slide.id]}
            result={state.results[slide.id]}
            onSaveAnswer={(val) => saveAnswer(slide.id, val)}
            onSaveResult={(res) => saveResult(slide.id, res)}
            onReset={() => resetActivity(slide.id)}
          />
        )}

        {slide.type === "listening-quiz" && (
          <ListeningQuizSlide
            slide={slide}
            savedAnswer={state.answers[slide.id]}
            result={state.results[slide.id]}
            onSaveAnswer={(val) => saveAnswer(slide.id, val)}
            onSaveResult={(res) => saveResult(slide.id, res)}
            onReset={() => resetActivity(slide.id)}
          />
        )}

        {slide.type === "language-guide" && <LanguageGuideSlide slide={slide} />}

        {slide.type === "unjumble" && (
          <UnjumbleActivity
            slide={slide}
            savedAnswer={state.answers[slide.id]}
            result={state.results[slide.id]}
            onSaveAnswer={(val) => saveAnswer(slide.id, val)}
            onSaveResult={(res) => saveResult(slide.id, res)}
            onReset={() => resetActivity(slide.id)}
          />
        )}

        {slide.type === "group-sort" && (
          <GroupSortActivity
            slide={slide}
            savedAnswer={state.answers[slide.id]}
            result={state.results[slide.id]}
            onSaveAnswer={(val) => saveAnswer(slide.id, val)}
            onSaveResult={(res) => saveResult(slide.id, res)}
            onReset={() => resetActivity(slide.id)}
          />
        )}

        {slide.type === "scenario-match" && (
          <ScenarioMatchActivity
            slide={slide}
            savedAnswer={state.answers[slide.id]}
            result={state.results[slide.id]}
            onSaveAnswer={(val) => saveAnswer(slide.id, val)}
            onSaveResult={(res) => saveResult(slide.id, res)}
            onReset={() => resetActivity(slide.id)}
          />
        )}

        {slide.type === "writing" && (
          <WritingActivity
            slide={slide}
            draft={state.writingDraft}
            onUpdateDraft={updateWritingDraft}
          />
        )}

        {slide.type === "outro" && (
          <OutroSlide
            slide={slide}
            stats={stats}
            reflection={state.reflection}
            onSetReflection={setReflection}
            onOpenDrawer={onOpenDrawer}
            onGoHome={onGoHome}
          />
        )}
      </div>
    </article>
  );
}
