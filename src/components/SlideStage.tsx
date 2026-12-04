import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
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
    currentSlideIndex,
    direction,
    reducedMotion,
    nextSlide,
    prevSlide,
    getSpeakerNameForSection,
  } = usePresentation();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageTiltRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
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
  const isHeroEmerald = surfaceMode === 'emerald-hero';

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

  // Subtle GPU-accelerated architectural micro-parallax on pointer movement
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !wrapperRef.current || !stageTiltRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      if (!stageTiltRef.current) return;
      const rx = (-ny * 1.1).toFixed(3);
      const ry = (nx * 1.3).toFixed(3);
      stageTiltRef.current.style.transform = `scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (stageTiltRef.current) {
      stageTiltRef.current.style.transform = `scale(${scale}) rotateX(0deg) rotateY(0deg)`;
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (stageTiltRef.current) {
      stageTiltRef.current.style.transform = `scale(${scale})`;
    }
  }, [scale]);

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

  const motionSpec = useMemo(
    () => getSlideMotionSpec(currentSlide.id),
    [currentSlide.id]
  );

  const stageVariants = useMemo(() => {
    if (reducedMotion) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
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
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  const bronzeBeam = !reducedMotion ? motionSpec.stage.goldBeam : undefined;
  const emeraldTransitionSweep = !reducedMotion && isHeroEmerald;

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div
        ref={wrapperRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`perspective-stage relative flex h-full w-full items-center justify-center overflow-hidden transition-colors duration-700 ${
          isHeroEmerald ? 'bg-emerald-deep' : 'bg-softgray'
        }`}
      >
        {/* Scaled 16:9 Stage */}
        <div
          ref={stageTiltRef}
          style={{
            width: STAGE_WIDTH,
            height: STAGE_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            transition: reducedMotion
              ? 'none'
              : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`gpu-layer relative shrink-0 overflow-hidden shadow-[0_28px_84px_rgba(18,60,53,0.18)] ring-1 ${
            isHeroEmerald ? 'bg-emerald ring-teal/50' : 'bg-ivory ring-hairline'
          }`}
        >
          <LayoutGroup id="waqf-keynote-stage">
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={currentSlide.id}
                initial={stageVariants.initial}
                animate={stageVariants.animate}
                exit={stageVariants.exit}
                transition={{
                  duration: reducedMotion ? 0.15 : motionSpec.stage.duration,
                  ease: motionSpec.stage.ease,
                }}
                className="gpu-layer absolute inset-0 h-full w-full"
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
          </LayoutGroup>

          {/* Emerald Reveal Curtain on Dark Hero Pivots */}
          {emeraldTransitionSweep && (
            <motion.div
              key={`emerald-reveal-${currentSlide.id}`}
              aria-hidden="true"
              initial={{ scaleX: 1, opacity: 0.42, transformOrigin: 'left center' }}
              animate={{ scaleX: 0, opacity: 0, transformOrigin: 'left center' }}
              transition={{ duration: 0.72, ease: [0.19, 1, 0.22, 1] }}
              className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-l from-emerald-deep via-emerald to-teal/70"
            />
          )}

          {/* Architectural Bronze Transition Beam */}
          {bronzeBeam && (
            <motion.div
              key={`beam-${currentSlide.id}`}
              aria-hidden="true"
              initial={
                bronzeBeam === 'vertical'
                  ? { scaleX: 1, scaleY: 0, y: -450, opacity: 0.85 }
                  : bronzeBeam === 'center'
                  ? { scaleX: 0, opacity: 0.85 }
                  : { x: bronzeBeam === 'rtl' ? 900 : -900, opacity: 0.8 }
              }
              animate={
                bronzeBeam === 'vertical'
                  ? { scaleY: 1, y: 900, opacity: 0 }
                  : bronzeBeam === 'center'
                  ? { scaleX: 1.15, opacity: 0 }
                  : { x: bronzeBeam === 'rtl' ? -900 : 900, opacity: 0 }
              }
              transition={{ duration: 0.85, ease: [0.19, 1, 0.22, 1] }}
              className={
                bronzeBeam === 'vertical'
                  ? 'pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-bronze to-transparent'
                  : 'pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-bronze to-transparent'
              }
            />
          )}

          {/* Speaker Section Handoff Cue */}
          <AnimatePresence>
            {sectionBanner && (
              <motion.div
                initial={{ opacity: 0, y: -16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.98 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-6 left-1/2 z-30 -translate-x-1/2 border border-bronze bg-emerald px-6 py-2.5 shadow-md"
              >
                <p className="font-display text-sm font-semibold text-ivory">
                  انتقال المحور · <span className="text-bronze-soft">{sectionBanner}</span>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
};
