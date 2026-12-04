import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { usePresentation } from '../context/PresentationContext';
import { getSlideMotionSpec } from '../lib/motionChoreography';
import { getSlideSurfaceMode } from '../styles/themeTokens';
import { SlideCanvas } from './SlideCanvas';

const STAGE_WIDTH = 1600;
const STAGE_HEIGHT = 900;

export const SlideStage: React.FC<{ onUserActivity?: () => void }> = ({
  onUserActivity,
}) => {
  const {
    slides,
    sections,
    team,
    previousStudies,
    assets,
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

  const surfaceMode = useMemo(
    () => getSlideSurfaceMode(currentSlide.id),
    [currentSlide.id]
  );
  const isRoyalHero = surfaceMode === 'royal-hero';

  // Responsive 16:9 fit via ResizeObserver (strictly 2D scale — zero 3D mousemove layer jitter)
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      const s = Math.min(rect.width / STAGE_WIDTH, rect.height / STAGE_HEIGHT);
      setScale(Math.max(0.18, s));
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    window.addEventListener('resize', updateScale, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  // Subtle handoff banner when switching presenters
  useEffect(() => {
    if (
      prevSectionIdRef.current &&
      prevSectionIdRef.current !== currentSection.id
    ) {
      const speaker = getSpeakerNameForSection(currentSection);
      setSectionBanner(
        `${currentSection.defaultStudentLabel} · ${speaker} — ${currentSection.title}`
      );
      const timer = window.setTimeout(() => setSectionBanner(null), 2400);
      prevSectionIdRef.current = currentSection.id;
      return () => window.clearTimeout(timer);
    }
    prevSectionIdRef.current = currentSection.id;
  }, [currentSection, getSpeakerNameForSection]);

  const motionSpec = useMemo(
    () => getSlideMotionSpec(currentSlide.id),
    [currentSlide.id]
  );

  const stageVariants = useMemo(() => {
    if (reducedMotion) {
      return {
        initial: { opacity: 0, zIndex: 2 },
        animate: { opacity: 1, zIndex: 2 },
        exit: { opacity: 1, zIndex: 1 },
      };
    }
    const dirSign = direction === 'next' ? 1 : -1;
    return motionSpec.stage.getVariants(dirSign);
  }, [motionSpec, direction, reducedMotion]);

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
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  const goldBeam = !reducedMotion ? motionSpec.stage.goldBeam : undefined;

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div
        ref={wrapperRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative flex h-full w-full items-center justify-center overflow-hidden transition-colors duration-300 ${
          isRoyalHero ? 'bg-royal' : 'bg-ivory'
        }`}
      >
        {/* Fixed 16:9 Stage Canvas — pure 2D GPU scaling, zero 3D jitter & zero backdrop flashes */}
        <div
          style={{
            width: STAGE_WIDTH,
            height: STAGE_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
          className={`relative shrink-0 overflow-hidden shadow-[0_24px_70px_rgba(7,59,50,0.16)] ring-1 ${
            isRoyalHero ? 'bg-royal ring-emerald/60' : 'bg-pearl ring-hairline'
          }`}
        >
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={currentSlide.id}
              initial={stageVariants.initial}
              animate={stageVariants.animate}
              exit={stageVariants.exit}
              transition={{
                duration: reducedMotion ? 0.14 : motionSpec.stage.duration,
                ease: motionSpec.stage.ease,
                zIndex: { duration: 0 },
              }}
              className="gpu-layer absolute inset-0 h-full w-full"
            >
              <SlideCanvas
                slide={currentSlide}
                section={currentSection}
                team={team}
                speakerName={getSpeakerNameForSection(currentSection)}
                reducedMotion={reducedMotion}
                previousStudies={previousStudies}
                assets={assets}
              />
            </motion.div>
          </AnimatePresence>

          {/* Architectural Champagne Gold Transition Beam */}
          {goldBeam && (
            <motion.div
              key={`beam-${currentSlide.id}`}
              aria-hidden="true"
              initial={
                goldBeam === 'vertical'
                  ? { scaleX: 1, scaleY: 0, y: -450, opacity: 0.75 }
                  : goldBeam === 'center'
                  ? { scaleX: 0, opacity: 0.75 }
                  : { x: goldBeam === 'rtl' ? 900 : -900, opacity: 0.72 }
              }
              animate={
                goldBeam === 'vertical'
                  ? { scaleY: 1, y: 900, opacity: 0 }
                  : goldBeam === 'center'
                  ? { scaleX: 1.15, opacity: 0 }
                  : { x: goldBeam === 'rtl' ? -900 : 900, opacity: 0 }
              }
              transition={{ duration: 0.68, ease: [0.19, 1, 0.22, 1] }}
              className={
                goldBeam === 'vertical'
                  ? 'pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent'
                  : 'pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-gold to-transparent'
              }
            />
          )}

          {/* Speaker Section Handoff Cue */}
          <AnimatePresence>
            {sectionBanner && (
              <motion.div
                initial={{ opacity: 0, y: -14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-6 left-1/2 z-30 -translate-x-1/2 border border-gold bg-royal px-6 py-2.5 shadow-md"
              >
                <p className="font-display text-sm font-semibold text-pearl">
                  انتقال المحور · <span className="text-gold-soft">{sectionBanner}</span>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
};
