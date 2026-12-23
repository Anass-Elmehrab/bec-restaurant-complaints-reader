"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LESSON_SLIDES } from "@/data/lessonData";

const STORAGE_KEY = "bec-restaurant-complaints-progress-v1";

const DEFAULT_STATE = {
  currentSlideIndex: 0,
  visitedSlides: [LESSON_SLIDES[0].id],
  answers: {},
  results: {},
  learnedVocab: {},
  checkedObjectives: [],
  discussionNotes: {},
  writingDraft: {
    subject: "Complaint about my visit last weekend",
    body: "",
    checklist: [],
  },
  reflection: "",
};

function safeReadStorage() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

function safeWriteStorage(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function useLessonProgress() {
  const [state, setState] = useState(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  // Load persisted progress after mount to guarantee clean SSR hydration
  useEffect(() => {
    const stored = safeReadStorage();
    if (stored) {
      const maxIndex = LESSON_SLIDES.length - 1;
      const safeIndex =
        typeof stored.currentSlideIndex === "number"
          ? Math.max(0, Math.min(maxIndex, stored.currentSlideIndex))
          : 0;
      const visited = Array.isArray(stored.visitedSlides)
        ? Array.from(new Set([...stored.visitedSlides, LESSON_SLIDES[safeIndex].id]))
        : [LESSON_SLIDES[safeIndex].id];

      setState({
        currentSlideIndex: safeIndex,
        visitedSlides: visited,
        answers: stored.answers && typeof stored.answers === "object" ? stored.answers : {},
        results: stored.results && typeof stored.results === "object" ? stored.results : {},
        learnedVocab:
          stored.learnedVocab && typeof stored.learnedVocab === "object" ? stored.learnedVocab : {},
        checkedObjectives: Array.isArray(stored.checkedObjectives) ? stored.checkedObjectives : [],
        discussionNotes:
          stored.discussionNotes && typeof stored.discussionNotes === "object"
            ? stored.discussionNotes
            : {},
        writingDraft: {
          subject:
            typeof stored.writingDraft?.subject === "string"
              ? stored.writingDraft.subject
              : DEFAULT_STATE.writingDraft.subject,
          body: typeof stored.writingDraft?.body === "string" ? stored.writingDraft.body : "",
          checklist: Array.isArray(stored.writingDraft?.checklist)
            ? stored.writingDraft.checklist
            : [],
        },
        reflection: typeof stored.reflection === "string" ? stored.reflection : "",
      });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    safeWriteStorage(state);
  }, [state, hydrated]);

  const goToSlide = useCallback((index) => {
    setState((prev) => {
      const clamped = Math.max(0, Math.min(LESSON_SLIDES.length - 1, index));
      const slideId = LESSON_SLIDES[clamped].id;
      const visitedSlides = prev.visitedSlides.includes(slideId)
        ? prev.visitedSlides
        : [...prev.visitedSlides, slideId];
      return {
        ...prev,
        currentSlideIndex: clamped,
        visitedSlides,
      };
    });
  }, []);

  const nextSlide = useCallback(() => {
    setState((prev) => {
      const clamped = Math.min(LESSON_SLIDES.length - 1, prev.currentSlideIndex + 1);
      const slideId = LESSON_SLIDES[clamped].id;
      const visitedSlides = prev.visitedSlides.includes(slideId)
        ? prev.visitedSlides
        : [...prev.visitedSlides, slideId];
      return {
        ...prev,
        currentSlideIndex: clamped,
        visitedSlides,
      };
    });
  }, []);

  const prevSlide = useCallback(() => {
    setState((prev) => {
      const clamped = Math.max(0, prev.currentSlideIndex - 1);
      const slideId = LESSON_SLIDES[clamped].id;
      const visitedSlides = prev.visitedSlides.includes(slideId)
        ? prev.visitedSlides
        : [...prev.visitedSlides, slideId];
      return {
        ...prev,
        currentSlideIndex: clamped,
        visitedSlides,
      };
    });
  }, []);

  const saveAnswer = useCallback((slideId, value) => {
    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [slideId]: value,
      },
    }));
  }, []);

  const saveResult = useCallback((slideId, result) => {
    setState((prev) => ({
      ...prev,
      results: {
        ...prev.results,
        [slideId]: {
          ...result,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  }, []);

  const resetActivity = useCallback((slideId) => {
    setState((prev) => {
      const nextAnswers = { ...prev.answers };
      const nextResults = { ...prev.results };
      delete nextAnswers[slideId];
      delete nextResults[slideId];
      return {
        ...prev,
        answers: nextAnswers,
        results: nextResults,
      };
    });
  }, []);

  const toggleVocabTerm = useCallback((slideId, term) => {
    setState((prev) => {
      const existing = Array.isArray(prev.learnedVocab[slideId]) ? prev.learnedVocab[slideId] : [];
      const updated = existing.includes(term)
        ? existing.filter((t) => t !== term)
        : [...existing, term];
      return {
        ...prev,
        learnedVocab: {
          ...prev.learnedVocab,
          [slideId]: updated,
        },
      };
    });
  }, []);

  const toggleObjective = useCallback((index) => {
    setState((prev) => {
      const exists = prev.checkedObjectives.includes(index);
      return {
        ...prev,
        checkedObjectives: exists
          ? prev.checkedObjectives.filter((i) => i !== index)
          : [...prev.checkedObjectives, index],
      };
    });
  }, []);

  const saveDiscussionNote = useCallback((index, text) => {
    setState((prev) => ({
      ...prev,
      discussionNotes: {
        ...prev.discussionNotes,
        [index]: text,
      },
    }));
  }, []);

  const updateWritingDraft = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      writingDraft: {
        ...prev.writingDraft,
        ...patch,
      },
    }));
  }, []);

  const setReflection = useCallback((text) => {
    setState((prev) => ({
      ...prev,
      reflection: text,
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(DEFAULT_STATE);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const stats = useMemo(() => {
    const scoredSlides = LESSON_SLIDES.filter((s) =>
      ["matching-pairs", "mixed-quiz", "definition-match", "listening-quiz", "unjumble", "group-sort", "scenario-match"].includes(
        s.type
      )
    );

    let totalScore = 0;
    let totalCheckedPossible = 0;
    let checkedActivitiesCount = 0;

    for (const slide of scoredSlides) {
      const res = state.results[slide.id];
      if (res?.checked || res?.revealed) {
        checkedActivitiesCount += 1;
        if (typeof res.score === "number" && typeof res.total === "number" && !res.revealed) {
          totalScore += res.score;
          totalCheckedPossible += res.total;
        }
      }
    }

    const totalVocabTerms = LESSON_SLIDES.filter((s) => s.type === "vocabulary").reduce(
      (sum, s) => sum + s.vocabulary.length,
      0
    );
    const learnedVocabCount = Object.values(state.learnedVocab).reduce(
      (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
      0
    );

    const writingWords = state.writingDraft.body.trim()
      ? state.writingDraft.body.trim().split(/\s+/).length
      : 0;

    const completedIds = new Set();
    for (const slide of LESSON_SLIDES) {
      const res = state.results[slide.id];
      if (res?.checked || res?.revealed || res?.completed) {
        completedIds.add(slide.id);
      } else if (
        slide.type === "vocabulary" &&
        Array.isArray(state.learnedVocab[slide.id]) &&
        state.learnedVocab[slide.id].length >= Math.ceil(slide.vocabulary.length / 2)
      ) {
        completedIds.add(slide.id);
      } else if (slide.type === "writing" && writingWords >= 40) {
        completedIds.add(slide.id);
      } else if (slide.type === "objectives" && state.checkedObjectives.length === slide.objectives.length) {
        completedIds.add(slide.id);
      }
    }

    return {
      visitedCount: state.visitedSlides.length,
      totalSlides: LESSON_SLIDES.length,
      scoredActivitiesTotal: scoredSlides.length,
      checkedActivitiesCount,
      totalScore,
      totalCheckedPossible,
      learnedVocabCount,
      totalVocabTerms,
      writingWords,
      completedIds,
    };
  }, [state]);

  return {
    state,
    hydrated,
    stats,
    goToSlide,
    nextSlide,
    prevSlide,
    saveAnswer,
    saveResult,
    resetActivity,
    toggleVocabTerm,
    toggleObjective,
    saveDiscussionNote,
    updateWritingDraft,
    setReflection,
    resetAllProgress,
  };
}
