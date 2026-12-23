"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { LESSON_META, LESSON_SLIDES } from "@/data/lessonData";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import ReaderHeader from "@/components/layout/ReaderHeader";
import ReaderFooter from "@/components/layout/ReaderFooter";
import SlideNavigationDrawer from "@/components/layout/SlideNavigationDrawer";
import SlideRenderer from "@/components/slides/SlideRenderer";

const slideVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 22 : -22,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction > 0 ? -22 : 22,
  }),
};

export default function LessonReaderPage() {
  const progress = useLessonProgress();
  const { state, stats, goToSlide, nextSlide, prevSlide, resetAllProgress } = progress;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [direction, setDirection] = useState(1);

  const currentIndex = state.currentSlideIndex;
  const activeSlide = LESSON_SLIDES[currentIndex] || LESSON_SLIDES[0];

  const handleSelectSlide = useCallback(
    (targetIdx) => {
      if (targetIdx === currentIndex) return;
      setDirection(targetIdx > currentIndex ? 1 : -1);
      goToSlide(targetIdx);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [currentIndex, goToSlide]
  );

  const handleNext = useCallback(() => {
    if (currentIndex >= LESSON_SLIDES.length - 1) return;
    setDirection(1);
    nextSlide();
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentIndex, nextSlide]);

  const handlePrev = useCallback(() => {
    if (currentIndex <= 0) return;
    setDirection(-1);
    prevSlide();
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentIndex, prevSlide]);

  // Keyboard navigation: ArrowLeft / ArrowRight when not focused inside form controls
  useEffect(() => {
    const onKeyDown = (event) => {
      if (drawerOpen) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const target = event.target;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, handleNext, handlePrev]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] flex flex-col overflow-x-hidden">
        <ReaderHeader
          meta={LESSON_META}
          currentIndex={currentIndex}
          totalSlides={LESSON_SLIDES.length}
          stats={stats}
          onOpenDrawer={() => setDrawerOpen(true)}
          onGoHome={() => handleSelectSlide(0)}
        />

        <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={activeSlide.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <SlideRenderer
                slide={activeSlide}
                progress={progress}
                onNext={handleNext}
                onGoHome={() => handleSelectSlide(0)}
                onOpenDrawer={() => setDrawerOpen(true)}
              />
            </motion.div>
          </AnimatePresence>
        </main>

        <ReaderFooter
          slides={LESSON_SLIDES}
          currentIndex={currentIndex}
          completedIds={stats.completedIds}
          onPrev={handlePrev}
          onNext={handleNext}
          onSelectSlide={handleSelectSlide}
        />

        <SlideNavigationDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          meta={LESSON_META}
          slides={LESSON_SLIDES}
          currentIndex={currentIndex}
          visitedSlides={state.visitedSlides}
          completedIds={stats.completedIds}
          results={state.results}
          stats={stats}
          onSelectSlide={handleSelectSlide}
          onResetAll={resetAllProgress}
        />
      </div>
    </MotionConfig>
  );
}
