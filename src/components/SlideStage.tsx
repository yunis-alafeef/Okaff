import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePresentation } from '../context/PresentationContext';
import { TransitionType } from '../types/presentation';
import { SlideCanvas } from './SlideCanvas';

const STAGE_WIDTH = 1600;
const STAGE_HEIGHT = 900;

interface VariantConfig {
  initial: Record<string, string | number>;
  animate: Record<string, string | number>;
  exit: Record<string, string | number>;
  duration: number;
}

function getTransitionConfig(
  type: TransitionType,
  direction: 'next' | 'prev',
  reducedMotion: boolean
): VariantConfig {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      duration: 0.15,
    };
  }

  const dirSign = direction === 'next' ? 1 : -1;

  switch (type) {
    case 'cinematic-zoom':
      return {
        initial: { opacity: 0, scale: 1.07 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.95 },
        duration: 0.85,
      };
    case 'smooth-morph':
      return {
        initial: { opacity: 0, scale: 0.96, y: 18 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 1.03, y: -18 },
        duration: 0.72,
      };
    case 'directional-slide':
      return {
        initial: { opacity: 0, x: dirSign * 90 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: dirSign * -90 },
        duration: 0.62,
      };
    case 'mask-reveal':
      return {
        initial: { opacity: 0.6, clipPath: 'inset(0% 0% 100% 0%)' },
        animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' },
        exit: { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' },
        duration: 0.78,
      };
    case 'split-screen':
      return {
        initial: { opacity: 0, clipPath: 'inset(0% 50% 0% 50%)' },
        animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' },
        exit: { opacity: 0, scale: 0.98 },
        duration: 0.75,
      };
    case 'image-expansion':
      return {
        initial: { opacity: 0, scale: 0.9, clipPath: 'inset(8% 8% 8% 8%)' },
        animate: { opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' },
        exit: { opacity: 0, scale: 1.04 },
        duration: 0.8,
      };
    case 'layered-parallax':
      return {
        initial: { opacity: 0, x: dirSign * 120, scale: 0.97 },
        animate: { opacity: 1, x: 0, scale: 1 },
        exit: { opacity: 0, x: dirSign * -55, scale: 0.99 },
        duration: 0.76,
      };
    case 'circular-reveal':
      return {
        initial: { opacity: 0.5, clipPath: 'circle(0% at 50% 50%)' },
        animate: { opacity: 1, clipPath: 'circle(100% at 50% 50%)' },
        exit: { opacity: 0 },
        duration: 0.88,
      };
    case 'horizontal-scene':
      return {
        initial: { opacity: 0, x: dirSign * 160 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: dirSign * -160 },
        duration: 0.68,
      };
    case 'vertical-scene':
      return {
        initial: { opacity: 0, y: dirSign * 110 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: dirSign * -110 },
        duration: 0.68,
      };
    case 'shared-element':
      return {
        initial: { opacity: 0, scale: 0.97, y: 14 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.97, y: -14 },
        duration: 0.66,
      };
    case 'svg-morph':
    default:
      return {
        initial: { opacity: 0, scale: 0.94 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 1.02 },
        duration: 0.7,
      };
  }
}

export const SlideStage: React.FC<{ onUserActivity?: () => void }> = ({
  onUserActivity,
}) => {
  const {
    slides,
    sections,
    team,
    currentSlideIndex,
    direction,
    reducedMotion,
    nextSlide,
    prevSlide,
    getSpeakerNameForSection,
  } = usePresentation();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [sectionBanner, setSectionBanner] = useState<string | null>(null);
  const prevSectionIdRef = useRef<string | null>(null);

  const currentSlide = slides[currentSlideIndex];
  const currentSection = useMemo(
    () => sections.find((s) => s.id === currentSlide.sectionId) ?? sections[0],
    [sections, currentSlide.sectionId]
  );

  // Compute responsive 16:9 scale
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      const s = Math.min(rect.width / STAGE_WIDTH, rect.height / STAGE_HEIGHT);
      setScale(Math.max(0.2, s));
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  // Show a graceful transitional cue when switching between the 5 student sections
  useEffect(() => {
    if (
      prevSectionIdRef.current &&
      prevSectionIdRef.current !== currentSection.id
    ) {
      const speaker = getSpeakerNameForSection(currentSection);
      setSectionBanner(
        `${currentSection.defaultStudentLabel} · ${speaker} — ${currentSection.title}`
      );
      const timer = window.setTimeout(() => setSectionBanner(null), 2600);
      prevSectionIdRef.current = currentSection.id;
      return () => window.clearTimeout(timer);
    }
    prevSectionIdRef.current = currentSection.id;
  }, [currentSection, getSpeakerNameForSection]);

  const variant = useMemo(
    () => getTransitionConfig(currentSlide.transitionType, direction, reducedMotion),
    [currentSlide.transitionType, direction, reducedMotion]
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    onUserActivity?.();
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  return (
    <div
      ref={wrapperRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F1F0EC]"
    >
      {/* Scaled 16:9 Stage */}
      <div
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
        className="relative shrink-0 overflow-hidden bg-[#FAF9F6] shadow-[0_24px_80px_rgba(25,25,25,0.12)] ring-1 ring-[#E7E4DE]"
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={currentSlide.id}
            initial={variant.initial}
            animate={variant.animate}
            exit={variant.exit}
            transition={{
              duration: variant.duration,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 h-full w-full"
          >
            <SlideCanvas
              slide={currentSlide}
              section={currentSection}
              team={team}
              speakerName={getSpeakerNameForSection(currentSection)}
              reducedMotion={reducedMotion}
            />
          </motion.div>
        </AnimatePresence>

        {/* Speaker Section Handoff Cue */}
        <AnimatePresence>
          {sectionBanner && (
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none absolute top-6 left-1/2 z-30 -translate-x-1/2 border border-[#C5A15B] bg-[#FFFFFF]/95 px-6 py-2.5 shadow-sm backdrop-blur-xs"
            >
              <p className="font-display text-sm font-semibold text-[#191919]">
                انتقال المحور · {sectionBanner}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
