import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'motion/react';
import {
  ClipboardList,
  Compass,
  FileSearch,
  MapPinned,
  MessageSquare,
} from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { STORY_THREAD_STAGES } from '../data/defaultPresentation';
import { getSlideMotionSpec } from '../lib/motionChoreography';
import { EMERALD_TOKENS, getSlideSurfaceMode } from '../styles/themeTokens';
import {
  PreviousStudyItem,
  SlideContent,
  StoredAsset,
  StudentSection,
  TeamMetadata,
} from '../types/presentation';
import { ConceptualDiagram } from './diagrams/ConceptualDiagrams';
import { PlaceholderFrame } from './PlaceholderFrame';

interface SlideCanvasProps {
  slide: SlideContent;
  section: StudentSection;
  team: TeamMetadata;
  speakerName: string;
  reducedMotion: boolean;
}

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slide,
  section,
  team,
  speakerName,
  reducedMotion,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { previousStudies, assets } = usePresentation();

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const animTargets = root.querySelectorAll(
      '.anim-identity, .anim-mask, .anim-item, .anim-line, .anim-card, .anim-parallax, .anim-icon'
    );

    if (reducedMotion) {
      gsap.set(animTargets, {
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        scaleX: 1,
        rotateX: 0,
        rotateY: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
      });
      root.querySelectorAll<SVGGeometryElement>('.anim-icon-path').forEach((p) => {
        p.style.strokeDasharray = 'none';
        p.style.strokeDashoffset = '0';
      });
      return;
    }

    const { internal } = getSlideMotionSpec(slide.id);
    const dScale = internal.durationScale;

    const ctx = gsap.context(() => {
      const identity = root.querySelectorAll('.anim-identity');
      const lines = root.querySelectorAll('.anim-line');
      const masks = root.querySelectorAll('.anim-mask');
      const items = root.querySelectorAll('.anim-item');
      const cards = root.querySelectorAll('.anim-card');
      const parallax = root.querySelectorAll('.anim-parallax');
      const icons = root.querySelectorAll('.anim-icon');
      const iconPaths = root.querySelectorAll<SVGGeometryElement>('.anim-icon-path');

      iconPaths.forEach((path) => {
        try {
          const len = path.getTotalLength();
          path.style.strokeDasharray = `${len}`;
          path.style.strokeDashoffset = `${len}`;
        } catch {
          // non-geometry SVG element
        }
      });

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out', force3D: true },
      });

      // 1. Visual Priority Anchor (Identity on Slide 1 / Header cue)
      if (identity.length > 0) {
        tl.fromTo(
          identity,
          { y: -12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5 * dScale, stagger: 0.08 },
          0.02
        );
      }

      // 2. Typography Reveal tailored per slide narrative
      const maskStart = slide.id === 1 ? 0.28 : 0.06;
      if (masks.length > 0) {
        switch (internal.headlineStyle) {
          case 'mask-right':
            tl.fromTo(
              masks,
              { x: 34, opacity: 0, clipPath: 'inset(0% 0% 0% 100%)' },
              {
                x: 0,
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.68 * dScale,
                stagger: 0.08,
              },
              maskStart
            );
            break;
          case 'split-horizon':
            tl.fromTo(
              masks,
              { scale: 0.96, opacity: 0, clipPath: 'inset(0% 50% 0% 50%)' },
              {
                scale: 1,
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.66 * dScale,
                stagger: 0.08,
              },
              maskStart
            );
            break;
          case 'type-lift':
            tl.fromTo(
              masks,
              { y: 20, rotateX: -12, opacity: 0 },
              {
                y: 0,
                rotateX: 0,
                opacity: 1,
                duration: 0.62 * dScale,
                stagger: 0.08,
                transformOrigin: 'center bottom',
              },
              maskStart
            );
            break;
          case 'scale-settle':
            tl.fromTo(
              masks,
              { scale: 1.05, opacity: 0 },
              {
                scale: 1,
                opacity: 1,
                duration: 0.68 * dScale,
                stagger: 0.08,
              },
              maskStart
            );
            break;
          case 'mask-up':
          default:
            tl.fromTo(
              masks,
              { y: 26, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' },
              {
                y: 0,
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.66 * dScale,
                stagger: 0.08,
              },
              maskStart
            );
            break;
        }
      }

      // 3. Progressive Gold Horizon Drawing
      if (lines.length > 0) {
        tl.fromTo(
          lines,
          { scaleX: 0, transformOrigin: internal.lineOrigin },
          {
            scaleX: 1,
            duration: 0.72 * dScale,
            stagger: 0.08,
            ease: 'power2.inOut',
          },
          maskStart + 0.14
        );
      }

      // 4. Sequential Narrative Text Timing (never competing with headlines)
      if (items.length > 0) {
        tl.fromTo(
          items,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48 * dScale,
            stagger: 0.065 * dScale,
          },
          maskStart + 0.22
        );
      }

      // 5. Geometric Mask Media Reveal (Images & Frames)
      if (parallax.length > 0) {
        const mediaStart = slide.id === 1 ? 0.34 : 0.16;
        switch (internal.mediaReveal) {
          case 'curtain-right':
            tl.fromTo(
              parallax,
              { scale: 1.06, opacity: 0.2, clipPath: 'inset(0% 0% 0% 100%)' },
              {
                scale: 1,
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.85 * dScale,
                stagger: 0.1,
                ease: 'power2.out',
              },
              mediaStart
            );
            break;
          case 'curtain-left':
            tl.fromTo(
              parallax,
              { scale: 1.06, opacity: 0.2, clipPath: 'inset(0% 100% 0% 0%)' },
              {
                scale: 1,
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.85 * dScale,
                stagger: 0.1,
                ease: 'power2.out',
              },
              mediaStart
            );
            break;
          case 'curtain-up':
            tl.fromTo(
              parallax,
              { scale: 1.05, opacity: 0.2, clipPath: 'inset(100% 0% 0% 0%)' },
              {
                scale: 1,
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.84 * dScale,
                stagger: 0.1,
                ease: 'power2.out',
              },
              mediaStart
            );
            break;
          case 'iris-center':
            tl.fromTo(
              parallax,
              { scale: 1.05, opacity: 0.3, clipPath: 'circle(10% at 50% 50%)' },
              {
                scale: 1,
                opacity: 1,
                clipPath: 'circle(100% at 50% 50%)',
                duration: 0.9 * dScale,
                stagger: 0.1,
                ease: 'power2.out',
              },
              mediaStart
            );
            break;
          case 'zoom-settle':
          default:
            tl.fromTo(
              parallax,
              { scale: 1.07, opacity: 0 },
              {
                scale: 1,
                opacity: 1,
                duration: 0.86 * dScale,
                stagger: 0.1,
                ease: 'power2.out',
              },
              mediaStart
            );
            break;
        }
      }

      // 6. Staggered Card Choreography tailored to section & story
      if (cards.length > 0) {
        const cardStart = slide.id === 1 ? 0.56 : 0.26;
        const staggerCfg = {
          each: internal.staggerStep * dScale,
          from: internal.cardStaggerFrom,
        };

        if (internal.cardDirection === 'alternating-shear') {
          cards.forEach((cardEl, idx) => {
            tl.fromTo(
              cardEl,
              { x: idx % 2 === 0 ? 36 : -36, opacity: 0 },
              { x: 0, opacity: 1, duration: 0.54 * dScale },
              cardStart + idx * (internal.staggerStep * dScale)
            );
          });
        } else {
          const fromProps =
            internal.cardDirection === 'from-right'
              ? { x: 32, opacity: 0 }
              : internal.cardDirection === 'from-left'
              ? { x: -32, opacity: 0 }
              : internal.cardDirection === 'scale-pop'
              ? { scale: 0.91, y: 12, opacity: 0 }
              : internal.cardDirection === 'tilt-in'
              ? { rotateX: 9, y: 18, opacity: 0, transformOrigin: 'center top' }
              : { y: 20, opacity: 0, scale: 0.98 };

          tl.fromTo(
            cards,
            fromProps,
            {
              x: 0,
              y: 0,
              scale: 1,
              rotateX: 0,
              opacity: 1,
              duration: 0.54 * dScale,
              stagger: staggerCfg,
            },
            cardStart
          );
        }
      }

      // 7. Precision Micro-Icon Choreography
      if (icons.length > 0) {
        tl.fromTo(
          icons,
          { scale: 0.72, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.42 * dScale,
            stagger: 0.06,
            ease: 'back.out(1.6)',
            transformOrigin: 'center center',
          },
          0.38
        );
      }

      if (iconPaths.length > 0) {
        tl.to(
          iconPaths,
          {
            strokeDashoffset: 0,
            duration: 0.55 * dScale,
            stagger: 0.04,
            ease: 'power2.inOut',
          },
          0.46
        );
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [slide.id, reducedMotion]);

  const surfaceMode = getSlideSurfaceMode(slide.id);
  const isHeroEmerald = surfaceMode === 'emerald-hero';

  const HeaderChrome = () => (
    <div
      className={`flex items-center justify-between border-b pb-4 ${
        isHeroEmerald ? 'border-ivory/15' : 'border-hairline'
      }`}
    >
      <div
        className={`flex items-center gap-3 text-xs tracking-wide ${
          isHeroEmerald ? 'text-ivory/75' : 'text-muted'
        }`}
      >
        <span
          className={`font-display font-semibold tabular-nums ${
            isHeroEmerald ? 'text-bronze-soft' : 'text-bronze'
          }`}
        >
          {String(slide.id).padStart(2, '0')} / 30
        </span>
        <span aria-hidden="true">·</span>
        <span className={`font-medium ${isHeroEmerald ? 'text-ivory' : 'text-emerald'}`}>
          {section.defaultStudentLabel}: {speakerName}
        </span>
        <span aria-hidden="true">·</span>
        <span>{section.title}</span>
      </div>
      <div
        className={`flex items-center gap-3 text-xs ${
          isHeroEmerald ? 'text-ivory/75' : 'text-muted'
        }`}
      >
        {slide.isHypotheticalCase && (
          <span
            className={`border px-3 py-1 font-medium ${
              isHeroEmerald
                ? 'border-bronze/60 bg-emerald-deep text-bronze-soft'
                : 'border-bronze/50 bg-white text-emerald'
            }`}
          >
            {slide.hypotheticalNote ?? 'مثال توضيحي افتراضي لأغراض الشرح'}
          </span>
        )}
        <span>{slide.kicker}</span>
      </div>
    </div>
  );

  const StoryRibbon = ({ activeIdx }: { activeIdx?: number }) => {
    if (activeIdx === undefined) return null;
    return (
      <div
        className={`anim-item flex items-center justify-between border-t pt-3 text-[11.5px] ${
          isHeroEmerald ? 'border-ivory/15' : 'border-hairline'
        }`}
      >
        {STORY_THREAD_STAGES.map((stage, idx) => {
          const active = idx === activeIdx;
          const passed = idx < activeIdx;
          return (
            <React.Fragment key={stage}>
              <div className="relative flex items-center gap-1.5 pb-1">
                <span
                  className={`tabular-nums font-semibold ${
                    active
                      ? isHeroEmerald
                        ? 'text-bronze-soft'
                        : 'text-bronze'
                      : passed
                      ? isHeroEmerald
                        ? 'text-ivory'
                        : 'text-teal'
                      : isHeroEmerald
                      ? 'text-ivory/40'
                      : 'text-muted/55'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span
                  className={
                    active
                      ? `font-display font-bold ${isHeroEmerald ? 'text-ivory' : 'text-emerald'}`
                      : passed
                      ? isHeroEmerald
                        ? 'text-ivory/80'
                        : 'text-charcoal'
                      : isHeroEmerald
                      ? 'text-ivory/40'
                      : 'text-muted/55'
                  }
                >
                  {stage}
                </span>
                {active && !reducedMotion && (
                  <motion.span
                    layoutId="story-ribbon-underline"
                    transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-bronze"
                  />
                )}
                {active && reducedMotion && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-bronze" />
                )}
              </div>
              {idx < STORY_THREAD_STAGES.length - 1 && (
                <span
                  className={isHeroEmerald ? 'text-bronze-soft/65' : 'text-bronze/75'}
                  aria-hidden="true"
                >
                  ←
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden px-16 py-11 ${
        isHeroEmerald
          ? 'emerald-luxury-paper text-ivory'
          : 'ivory-luxury-paper text-charcoal'
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 h-28 w-28 border-b border-r ${
          isHeroEmerald ? 'border-ivory/15' : 'border-hairline/75'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 h-24 w-24 border-t border-l ${
          isHeroEmerald ? 'border-bronze/35' : 'border-bronze/30'
        }`}
      />

      {slide.id !== 1 && slide.id !== 30 && <HeaderChrome />}

      <div className="relative flex-1 overflow-hidden py-5">
        {renderSlideBody({
          slide,
          team,
          reducedMotion,
          previousStudies,
          assets,
          isHeroEmerald,
        })}
      </div>

      {slide.id !== 1 && slide.id !== 30 && (
        <div className="flex flex-col gap-2">
          <StoryRibbon activeIdx={slide.storyStageIndex} />
          <div
            className={`flex items-center justify-between text-[11px] ${
              isHeroEmerald ? 'text-ivory/65' : 'text-muted'
            }`}
          >
            <span>{team.projectTitle}</span>
            <span className="tabular-nums">
              {section.defaultStudentLabel} · {section.durationMinutes} دقائق
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

interface BodyProps {
  slide: SlideContent;
  team: TeamMetadata;
  reducedMotion: boolean;
  previousStudies: PreviousStudyItem[];
  assets: Record<string, StoredAsset>;
  isHeroEmerald: boolean;
}

function renderSlideBody({
  slide,
  team,
  reducedMotion,
  previousStudies,
  assets,
  isHeroEmerald,
}: BodyProps): React.ReactNode {
  const coverBackdropAsset =
    assets['photo-ibb-governorate'] ?? assets['doc-waqf-historical'];

  switch (slide.id) {
    // 01 — EMERALD HERO COVER
    case 1:
      return (
        <div className="relative flex h-full flex-col justify-between">
          {/* Partial Visual Background Layer */}
          <div className="pointer-events-none absolute inset-y-4 left-0 w-[46%] overflow-hidden border border-teal/55">
            {coverBackdropAsset ? (
              <img
                src={coverBackdropAsset.dataUrl}
                alt="خلفية بصرية للمشروع"
                className={`h-full w-full object-cover opacity-35 ${
                  !reducedMotion ? 'cinematic-ken-burns' : ''
                }`}
              />
            ) : (
              <PlaceholderFrame
                slotId="doc-waqf-historical"
                sharedLayoutId="shared-waqf-doc"
                reducedMotion={reducedMotion}
                variant="emerald"
                className="h-full w-full opacity-55"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-l from-emerald via-emerald/80 to-emerald/30" />
          </div>

          {/* 1. Identity First */}
          <div className="anim-identity relative z-10 flex items-center justify-between border-b border-ivory/15 pb-5">
            <div className="flex items-center gap-4">
              <PlaceholderFrame
                slotId="logo-university"
                compact
                objectFit="contain"
                sharedLayoutId="shared-logo-university"
                reducedMotion={reducedMotion}
                variant="emerald"
                className="h-16 w-16"
              />
              <PlaceholderFrame
                slotId="logo-college"
                compact
                objectFit="contain"
                reducedMotion={reducedMotion}
                variant="emerald"
                className="h-16 w-16"
              />
              <PlaceholderFrame
                slotId="logo-department"
                compact
                objectFit="contain"
                reducedMotion={reducedMotion}
                variant="emerald"
                className="h-16 w-16"
              />
            </div>
            <div className="border border-teal bg-emerald-elevated/90 px-5 py-2.5 text-left text-xs leading-relaxed text-ivory/80 backdrop-blur-xs">
              <p className="font-display font-semibold text-ivory">{team.university}</p>
              <p>
                {team.college} · {team.department}
              </p>
              <p className="tabular-nums font-medium text-bronze-soft">{team.academicYear}</p>
            </div>
          </div>

          {/* 2. Project Title & Subtitle */}
          <div className="relative z-10 grid grid-cols-12 items-center gap-8 py-6">
            <div className="col-span-8 space-y-5 border border-bronze/45 bg-emerald-deep/75 p-7 backdrop-blur-xs">
              <p className="anim-mask text-sm font-semibold tracking-wide text-bronze-soft">
                {team.projectSubtitle}
              </p>
              <h1 className="anim-mask font-display text-[44px] font-bold leading-[1.24] text-ivory">
                {team.projectTitle}
              </h1>
              <div className="anim-line bronze-line-sweep h-[2px] w-36 bg-bronze" />
              <p className="anim-item max-w-2xl text-base leading-relaxed text-ivory/85">
                {slide.summary}
              </p>
            </div>
            <div className="col-span-4 flex justify-center">
              <PlaceholderFrame
                slotId="logo-project"
                objectFit="contain"
                sharedLayoutId="shared-logo-project"
                reducedMotion={reducedMotion}
                variant="emerald"
                className="anim-parallax h-[250px] w-[250px]"
              />
            </div>
          </div>

          {/* 3. Details (Supervisor + 5 Students) */}
          <div className="anim-card relative z-10 grid grid-cols-12 items-center gap-5 border-t border-ivory/15 pt-5">
            <div className="col-span-3 border-l border-ivory/15 pl-4">
              <p className="text-xs text-ivory/70">المشرف الأكاديمي</p>
              <p className="mt-1 font-display text-sm font-bold text-ivory">
                {team.supervisorName}
              </p>
            </div>
            <div className="col-span-9 grid grid-cols-5 gap-3">
              {[
                { num: '01', name: team.student1Name },
                { num: '02', name: team.student2Name },
                { num: '03', name: team.student3Name },
                { num: '04', name: team.student4Name },
                { num: '05', name: team.student5Name },
              ].map((st) => (
                <div
                  key={st.num}
                  className="border border-teal bg-emerald-elevated/90 px-3 py-2.5"
                >
                  <span className="tabular-nums text-[11px] font-semibold text-bronze-soft">
                    {st.num}
                  </span>
                  <p className="mt-0.5 truncate font-display text-xs font-semibold text-ivory">
                    {st.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    // 02 — WHERE DID THE IDEA START? (Emerald Split Focus Quote + Document-to-Property Bridge)
    case 2:
      return (
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="grid grid-cols-12 items-end gap-8">
            <div className="col-span-7 space-y-2">
              <h2 className="anim-mask font-display text-[34px] font-bold leading-snug text-emerald">
                {slide.title}
              </h2>
              <div className="anim-line h-[2px] w-28 bg-bronze" />
            </div>
            <div className="col-span-5 border border-bronze bg-emerald p-4 text-ivory shadow-xs">
              <p className="anim-item font-display text-sm font-semibold leading-relaxed text-ivory">
                {slide.subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-6 flex-1 min-h-0">
            <div className="col-span-5 h-full">
              <PlaceholderFrame
                slotId="doc-waqf-historical"
                cinematicPan
                sharedLayoutId="shared-waqf-doc"
                reducedMotion={reducedMotion}
                className="anim-parallax h-full w-full"
                caption="1. وثيقة وقفية قديمة — الأصل التاريخي المحفوظ ورقياً"
              />
            </div>

            <div className="col-span-2 flex flex-col items-center justify-center gap-3 text-center">
              <div className="anim-line bronze-line-sweep h-[2px] w-full bg-bronze" />
              <div className="anim-card border border-bronze bg-emerald px-3.5 py-2 text-xs font-semibold text-bronze-soft">
                جسر الترابط
              </div>
              <div className="anim-line bronze-line-sweep h-[2px] w-full bg-bronze" />
              <p className="anim-item text-[11px] leading-relaxed text-muted">
                {slide.summary}
              </p>
            </div>

            <div className="col-span-5 h-full">
              <PlaceholderFrame
                slotId="photo-waqf-property"
                cinematicPan
                sharedLayoutId="shared-waqf-property"
                reducedMotion={reducedMotion}
                className="anim-parallax h-full w-full"
                caption="2. العقار الوقفي — الواقع المكاني والتعاقدي والمالي"
              />
            </div>
          </div>
        </div>
      );

    // 03 — REALITY OF WAQF MANAGEMENT (Fragmented visual composition of the 5 challenges)
    case 3:
      return (
        <div className="grid h-full grid-cols-12 gap-8 items-stretch">
          <div className="col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h2 className="anim-mask font-display text-[34px] font-bold leading-snug text-emerald">
                {slide.title}
              </h2>
              <div className="anim-line bronze-line-sweep h-[2px] w-24 bg-bronze" />
              <p className="anim-item text-sm leading-relaxed text-muted">{slide.summary}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
              <PlaceholderFrame
                slotId="doc-paper-registers"
                reducedMotion={reducedMotion}
                className="anim-parallax h-full w-full"
                caption="السجلات والدفاتر الورقية"
              />
              <PlaceholderFrame
                slotId="doc-basira"
                sharedLayoutId="shared-basira-doc"
                reducedMotion={reducedMotion}
                className="anim-parallax h-full w-full"
                caption="الوثائق والبصائر القديمة"
              />
            </div>
          </div>

          <div className="col-span-7 relative flex flex-col justify-center gap-3.5">
            {slide.points.map((pt, i) => {
              const offsetClass = i % 2 === 0 ? 'mr-0 ml-10' : 'mr-10 ml-0';
              return (
                <div
                  key={i}
                  className={`anim-card flex items-center justify-between border border-softgray bg-white px-6 py-4 shadow-xs ${offsetClass}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="font-display text-xl font-bold text-bronze tabular-nums">
                      0{i + 1}
                    </span>
                    <p className="text-base font-medium text-charcoal">{pt}</p>
                  </div>
                  <span className="text-xs text-teal font-medium">مسار منفصل</span>
                </div>
              );
            })}
          </div>
        </div>
      );

    // 04 — RESEARCH PROBLEM (Emerald Hero Banner + 4 Ivory Sub-Problem Pillars)
    case 4:
      return (
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="anim-card border border-bronze bg-emerald p-7 text-ivory shadow-sm">
            <p className="text-xs font-semibold text-bronze-soft">المشكلة البحثية الرئيسية</p>
            <h2 className="anim-mask mt-2 font-display text-[32px] font-bold leading-snug text-ivory">
              {slide.title}
            </h2>
            <p className="anim-item mt-2 text-sm text-ivory/80">{slide.summary}</p>
          </div>

          <div className="grid grid-cols-4 gap-5 flex-1">
            {slide.points.map((pt, i) => (
              <div
                key={i}
                className="anim-card flex flex-col justify-between border border-hairline bg-white p-6"
              >
                <div className="flex items-baseline justify-between border-b border-softgray pb-4">
                  <span className="font-display text-4xl font-bold text-teal/25 tabular-nums">
                    0{i + 1}
                  </span>
                  <span className="text-xs font-semibold text-bronze">مشكلة فرعية</span>
                </div>
                <p className="my-auto py-4 font-display text-lg font-bold leading-relaxed text-emerald">
                  {pt}
                </p>
                <div className="h-[2px] w-12 bg-bronze" />
              </div>
            ))}
          </div>
        </div>
      );

    // 05 — OUR VISION FOR THE SOLUTION (Scattered-to-Unified Convergence Diagram)
    case 5:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item mt-1 text-sm text-muted">{slide.subtitle}</p>
            </div>
            <p className="anim-item max-w-md text-xs leading-relaxed text-muted">
              {slide.summary}
            </p>
          </div>
          <div className="flex-1 border border-hairline bg-white p-6">
            <ConceptualDiagram kind="scattered-to-unified" reducedMotion={reducedMotion} />
          </div>
        </div>
      );

    // 06 — DIGITAL WAQF ASSET (Emerald Hero Centerpiece Slide of Section 1)
    case 6:
      return (
        <div className="grid h-full grid-cols-12 gap-6 items-stretch">
          <div className="col-span-4 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="anim-mask font-display text-[28px] font-bold leading-snug text-ivory">
                {slide.title}
              </h2>
              <p className="anim-item text-xs leading-relaxed text-ivory/80">{slide.summary}</p>
            </div>
            <PlaceholderFrame
              slotId="photo-waqf-property"
              cinematicPan
              sharedLayoutId="shared-waqf-property"
              reducedMotion={reducedMotion}
              variant={isHeroEmerald ? 'emerald' : 'light'}
              className="anim-parallax flex-1 w-full"
              caption="العقار الوقفي الافتراضي في المركز"
            />
            <div className="anim-card border border-bronze bg-emerald-deep p-4">
              <p className="font-display text-sm font-bold leading-relaxed text-bronze-soft">
                {slide.quoteOrCallout}
              </p>
            </div>
          </div>

          <div className="col-span-8 border border-teal bg-emerald-elevated p-5 flex items-center">
            <ConceptualDiagram
              kind="digital-waqf-hub"
              reducedMotion={reducedMotion}
              darkSurface={isHeroEmerald}
            />
          </div>
        </div>
      );

    // 07 — WHAT IS WAQF & PROPERTY CLASSIFICATIONS
    case 7:
      return (
        <div className="grid h-full grid-cols-12 gap-8 items-stretch">
          <div className="col-span-5 flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="anim-mask font-display text-[34px] font-bold leading-snug text-emerald">
                {slide.title}
              </h2>
              <div className="anim-line h-[2px] w-24 bg-bronze" />
              <p className="anim-item text-sm leading-relaxed text-muted">{slide.summary}</p>
            </div>
            <div className="space-y-3 my-auto">
              {slide.points.map((pt, i) => {
                const [head, body] = pt.split(':');
                return (
                  <div key={i} className="anim-card border border-hairline bg-white p-4">
                    <h3 className="font-display text-sm font-bold text-teal">{head}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-charcoal">{body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="col-span-7 flex flex-col justify-between border border-hairline bg-white p-7">
            <div>
              <span className="text-xs font-semibold text-bronze">تصنيف الممتلكات الوقفية</span>
              <h3 className="mt-1 font-display text-2xl font-bold text-emerald">
                الأنواع الخمسة الواردة في الفصل الأول
              </h3>
              <div className="my-4 h-[1px] w-20 bg-hairline" />
            </div>
            <div className="grid grid-cols-1 gap-3 flex-1 content-center">
              {(slide.secondaryPoints ?? []).map((kind, i) => (
                <div
                  key={kind}
                  className="anim-card flex items-center justify-between border border-softgray bg-ivory px-5 py-4"
                >
                  <div className="flex items-center gap-4">
                    <span className="tabular-nums font-display text-lg font-bold text-bronze">
                      0{i + 1}
                    </span>
                    <span className="font-display text-base font-bold text-charcoal">{kind}</span>
                  </div>
                  <span className="text-xs text-teal font-medium">تصنيف وقفي معتمد</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    // 08 — 6 PARTIES OF THE WAQF SYSTEM
    case 8:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="anim-mask font-display text-[32px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item text-sm text-muted">{slide.subtitle}</p>
            </div>
          </div>
          <div className="flex-1 border border-hairline bg-white p-6">
            <ConceptualDiagram kind="waqf-parties" reducedMotion={reducedMotion} />
          </div>
        </div>
      );

    // 09 — SUPPORTING CONCEPTS & TECHNOLOGIES
    case 9:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="anim-mask font-display text-[32px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item text-sm text-muted">{slide.subtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 flex-1">
            {slide.points.map((pt, idx) => {
              const [techAndName, desc] = pt.split('—');
              const [code, arName] = (techAndName ?? '').split(':');
              return (
                <div
                  key={idx}
                  className="anim-card flex flex-col justify-between border border-hairline bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-display text-base font-bold text-bronze">
                        {code?.trim()}
                      </span>
                      <h3 className="mt-0.5 font-display text-sm font-bold text-emerald">
                        {arName?.trim()}
                      </h3>
                    </div>
                    <TechMiniDiagram index={idx} />
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-muted">{desc?.trim()}</p>
                </div>
              );
            })}
          </div>

          <div className="anim-item border border-teal/40 bg-emerald px-5 py-2.5 text-xs font-semibold text-ivory">
            {slide.quoteOrCallout}
          </div>
        </div>
      );

    // 10 — PREVIOUS STUDIES
    case 10:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div className="flex items-end justify-between gap-6">
            <div>
              <h2 className="anim-mask font-display text-[32px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item text-sm text-muted">{slide.subtitle}</p>
            </div>
            <p className="anim-item max-w-md border border-hairline bg-white px-4 py-2 text-[11px] text-muted">
              {slide.quoteOrCallout}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 flex-1 min-h-0">
            {previousStudies.map((study, idx) => (
              <div
                key={study.id}
                className="anim-card flex flex-col justify-between border border-hairline bg-white p-5"
              >
                <div className="h-[195px] w-full">
                  <PlaceholderFrame
                    slotId={study.slotId}
                    objectFit="contain"
                    reducedMotion={reducedMotion}
                    className="h-full w-full"
                  />
                </div>
                <div className="mt-3 flex-1 space-y-2 border-t border-softgray pt-3">
                  <span className="tabular-nums text-[11px] font-bold text-bronze">
                    الدراسة 0{idx + 1}
                  </span>
                  <h3 className="font-display text-sm font-bold leading-snug text-emerald">
                    {study.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted">
                    <strong className="text-charcoal">الفكرة:</strong> {study.idea}
                  </p>
                  <p className="text-xs leading-relaxed text-muted">
                    <strong className="text-teal">الاستفادة:</strong> {study.benefit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    // 11 — THEORETICAL LINK & TARGETED INTEGRATION
    case 11:
      return (
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="max-w-4xl space-y-2">
            <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
              {slide.title}
            </h2>
            <p className="anim-item text-sm leading-relaxed text-muted">{slide.summary}</p>
          </div>
          <div className="grid grid-cols-3 gap-5 flex-1">
            {slide.points.map((pt, i) => {
              const [title, detail] = pt.split(':');
              return (
                <div
                  key={i}
                  className="anim-card flex flex-col justify-between border border-hairline bg-white p-6"
                >
                  <div>
                    <span className="tabular-nums font-display text-xs font-bold text-bronze">
                      محور 0{i + 1}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-emerald">
                      {title}
                    </h3>
                    <div className="my-3 h-[1px] w-12 bg-bronze/55" />
                    <p className="text-sm leading-relaxed text-muted">{detail}</p>
                  </div>
                  <span className="text-[11px] text-teal font-medium">تكامل مستهدف في التصور</span>
                </div>
              );
            })}
          </div>
        </div>
      );

    // 12 — WHY A PRELIMINARY STUDY? (Emerald Split Decision Step)
    case 12:
      return (
        <div className="grid h-full grid-cols-12 gap-8 items-stretch">
          <div className="col-span-5 h-full">
            <PlaceholderFrame
              slotId="photo-ibb-governorate"
              cinematicPan
              sharedLayoutId="shared-ibb-context"
              reducedMotion={reducedMotion}
              className="anim-parallax h-full w-full"
              caption="الواقع الميداني والمؤسسي كنقطة انطلاق للدراسة التمهيدية"
            />
          </div>
          <div className="col-span-7 flex flex-col justify-between py-2">
            <div className="space-y-3">
              <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item text-sm leading-relaxed text-muted">{slide.summary}</p>
            </div>
            <div className="space-y-3 my-4">
              {slide.points.map((pt, i) => {
                const isLast = i === slide.points.length - 1;
                return (
                  <div
                    key={i}
                    className={`anim-card flex items-center justify-between border px-6 py-4 ${
                      isLast
                        ? 'border-bronze bg-emerald text-ivory'
                        : 'border-hairline bg-white text-charcoal'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`tabular-nums font-display text-xl font-bold ${
                          isLast ? 'text-bronze-soft' : 'text-bronze'
                        }`}
                      >
                        0{i + 1}
                      </span>
                      <span
                        className={`font-display text-base font-bold ${
                          isLast ? 'text-ivory' : 'text-charcoal'
                        }`}
                      >
                        {pt}
                      </span>
                    </div>
                    {!isLast ? (
                      <span className="text-xs text-teal font-medium">يمهّد إلى ↓</span>
                    ) : (
                      <span className="text-xs font-semibold text-bronze-soft">قرار المشروع</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );

    // 13 — METHODOLOGY: WATERFALL MODEL
    case 13:
      return (
        <div className="grid h-full grid-cols-12 gap-8 items-center">
          <div className="col-span-4 space-y-5">
            <h2 className="anim-mask font-display text-[32px] font-bold leading-snug text-emerald">
              {slide.title}
            </h2>
            <div className="anim-line h-[2px] w-24 bg-bronze" />
            <p className="anim-item text-sm leading-relaxed text-muted">{slide.summary}</p>
            <div className="space-y-2.5">
              {slide.points.map((pt, i) => (
                <div
                  key={i}
                  className="anim-card border border-hairline bg-white p-4 text-xs leading-relaxed text-charcoal"
                >
                  {pt}
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-8 h-full border border-hairline bg-white p-6 flex items-center">
            <ConceptualDiagram kind="waterfall-path" reducedMotion={reducedMotion} />
          </div>
        </div>
      );

    // 14 — FIVE WATERFALL STAGES JOURNEY
    case 14:
      return (
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item mt-1 text-sm text-muted">{slide.summary}</p>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-4 flex-1 items-stretch">
            {slide.points.map((pt, i) => (
              <div
                key={i}
                className={`anim-card flex flex-col justify-between border p-6 ${
                  i === 0
                    ? 'border-bronze bg-emerald text-ivory shadow-sm'
                    : 'border-hairline bg-white text-charcoal'
                }`}
              >
                <div>
                  <span
                    className={`tabular-nums font-display text-3xl font-bold ${
                      i === 0 ? 'text-bronze-soft' : 'text-bronze'
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <div
                    className={`my-4 h-[1px] w-full ${
                      i === 0 ? 'bg-ivory/20' : 'bg-softgray'
                    }`}
                  />
                  <h3
                    className={`font-display text-lg font-bold leading-snug ${
                      i === 0 ? 'text-ivory' : 'text-emerald'
                    }`}
                  >
                    {pt}
                  </h3>
                </div>
                <span className={`text-xs ${i === 0 ? 'text-bronze-soft' : 'text-muted'}`}>
                  {i === 0 ? 'المرحلة قيد المناقشة الأولية' : 'مرحلة منهجية لاحقة'}
                </span>
              </div>
            ))}
          </div>
          <div className="anim-item border border-teal/40 bg-white px-5 py-3 text-sm font-semibold text-emerald">
            {slide.quoteOrCallout}
          </div>
        </div>
      );

    // 15 — PROJECT SIGNIFICANCE (Emerald Split: White Theoretical vs Deep Emerald Applied)
    case 15:
      return (
        <div className="flex h-full flex-col justify-between gap-5">
          <div>
            <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
              {slide.title}
            </h2>
            <p className="anim-item mt-1 text-sm text-muted">{slide.summary}</p>
          </div>
          <div className="grid grid-cols-12 gap-8 flex-1 items-stretch">
            <div className="col-span-5 flex flex-col justify-between border border-hairline bg-white p-7">
              <div>
                <span className="text-xs font-semibold text-bronze">الشق الأول</span>
                <h3 className="mt-1 font-display text-2xl font-bold text-emerald">
                  الأهمية النظرية
                </h3>
                <div className="my-4 h-[1.5px] w-16 bg-bronze" />
              </div>
              <div className="space-y-4 my-auto">
                {slide.points.map((pt, i) => (
                  <div key={i} className="anim-card border border-softgray bg-ivory p-4">
                    <span className="tabular-nums text-xs font-bold text-bronze">0{i + 1}</span>
                    <p className="mt-1 font-display text-base font-semibold text-charcoal">{pt}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-7 flex flex-col justify-between border border-bronze bg-emerald p-7 text-ivory shadow-sm">
              <div>
                <span className="text-xs font-semibold text-bronze-soft">الشق الثاني</span>
                <h3 className="mt-1 font-display text-2xl font-bold text-ivory">
                  الأهمية التطبيقية
                </h3>
                <div className="my-4 h-[1.5px] w-16 bg-bronze" />
              </div>
              <div className="grid grid-cols-2 gap-4 my-auto">
                {(slide.secondaryPoints ?? []).map((pt, i) => (
                  <div
                    key={i}
                    className="anim-card border border-teal bg-emerald-elevated p-5"
                  >
                    <span className="tabular-nums text-xs font-bold text-bronze-soft">
                      0{i + 1}
                    </span>
                    <p className="mt-2 font-display text-base font-semibold text-ivory">{pt}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    // 16 — PLATFORM OBJECTIVES (Emerald Split Goal Card + 4 Axes + GIS Photo)
    case 16:
      return (
        <div className="grid h-full grid-cols-12 gap-8 items-stretch">
          <div className="col-span-7 flex flex-col justify-between gap-4">
            <div className="border border-bronze bg-emerald p-5 text-ivory">
              <span className="text-xs font-semibold text-bronze-soft">الهدف الرئيسي</span>
              <h2 className="anim-mask mt-1 font-display text-[28px] font-bold text-ivory">
                {slide.title}
              </h2>
              <p className="anim-item mt-2 text-sm leading-relaxed text-ivory/85">
                {slide.summary}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {slide.points.map((pt, i) => (
                <div
                  key={i}
                  className="anim-card flex flex-col justify-between border border-hairline bg-white p-5"
                >
                  <span className="tabular-nums font-display text-xl font-bold text-bronze">
                    0{i + 1}
                  </span>
                  <p className="mt-3 font-display text-base font-semibold leading-relaxed text-emerald">
                    {pt}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-5 h-full">
            <PlaceholderFrame
              slotId="photo-gis-location"
              cinematicPan
              sharedLayoutId="shared-gis-map"
              reducedMotion={reducedMotion}
              className="anim-parallax h-full w-full"
              caption="ترابط الحصر المكاني GIS مع الأهداف الاستراتيجية"
            />
          </div>
        </div>
      );

    // 17 — FEASIBILITY STUDY
    case 17:
      return (
        <div className="grid h-full grid-cols-12 gap-8 items-center">
          <div className="col-span-5 h-full border border-hairline bg-white p-6 flex flex-col justify-between">
            <div>
              <h2 className="anim-mask font-display text-[28px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item mt-1 text-xs text-muted">{slide.subtitle}</p>
            </div>
            <div className="flex-1">
              <ConceptualDiagram kind="feasibility-triad" reducedMotion={reducedMotion} />
            </div>
          </div>
          <div className="col-span-7 space-y-4">
            {slide.points.map((pt, i) => {
              const [heading, desc] = pt.split(':');
              return (
                <div key={i} className="anim-card border border-hairline bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-emerald">{heading}</h3>
                    <span className="tabular-nums text-xs font-bold text-bronze">0{i + 1}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      );

    // 18 — INTRO TO SYSTEM ANALYSIS (Emerald Hero Pivot into Chapter 3)
    case 18:
      return (
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="max-w-4xl space-y-2">
            <h2 className="anim-mask font-display text-[36px] font-bold text-ivory">
              {slide.title}
            </h2>
            <p className="anim-item text-base leading-relaxed text-ivory/85">{slide.summary}</p>
          </div>
          <div className="flex-1 border border-teal bg-emerald-elevated p-8 flex items-center">
            <ConceptualDiagram
              kind="analysis-funnel"
              reducedMotion={reducedMotion}
              darkSurface={isHeroEmerald}
            />
          </div>
          <p className="anim-item text-xs text-bronze-soft">{slide.subtitle}</p>
        </div>
      );

    // 19 — 4 INFORMATION GATHERING METHODS
    case 19: {
      const icons = [MessageSquare, ClipboardList, MapPinned, FileSearch];
      return (
        <div className="flex h-full flex-col justify-between gap-5">
          <div>
            <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
              {slide.title}
            </h2>
            <p className="anim-item mt-1 text-sm text-muted">{slide.subtitle}</p>
          </div>
          <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
            <div className="col-span-7 grid grid-cols-2 gap-4">
              {slide.points.map((pt, i) => {
                const [method, detail] = pt.split(':');
                const Icon = icons[i] ?? FileSearch;
                return (
                  <div
                    key={i}
                    className="anim-card flex flex-col justify-between border border-hairline bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="anim-icon flex h-10 w-10 items-center justify-center border border-teal/35 bg-ivory text-emerald">
                        <Icon className="h-5 w-5" strokeWidth={1.6} />
                      </div>
                      <span className="tabular-nums text-xs font-bold text-bronze">0{i + 1}</span>
                    </div>
                    <div className="mt-3">
                      <h3 className="font-display text-lg font-bold text-emerald">{method}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">{detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="col-span-5 grid grid-rows-2 gap-4 h-full">
              <PlaceholderFrame
                slotId="photo-field-survey"
                cinematicPan
                reducedMotion={reducedMotion}
                className="anim-parallax h-full w-full"
                caption="النزول الميداني والمعاينة"
              />
              <PlaceholderFrame
                slotId="doc-basira"
                sharedLayoutId="shared-basira-doc"
                reducedMotion={reducedMotion}
                className="anim-parallax h-full w-full"
                caption="التحليل المستندي والوثائقي"
              />
            </div>
          </div>
        </div>
      );
    }

    // 20 — WHAT DID WE INVESTIGATE?
    case 20:
      return (
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item mt-1 text-sm text-muted">{slide.summary}</p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-5 flex-1">
            {slide.points.map((pt, i) => (
              <div
                key={i}
                className="anim-card flex flex-col justify-between border border-hairline bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="tabular-nums font-display text-2xl font-bold text-bronze">
                    0{i + 1}
                  </span>
                  <span className="h-[1px] w-10 bg-softgray" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold leading-snug text-emerald">
                  {pt}
                </h3>
                <span className="mt-4 text-[11px] text-teal font-medium">
                  محور جمع وتحليل المعلومات
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    // 21 — FUNCTIONAL REQUIREMENTS
    case 21:
      return (
        <div className="grid h-full grid-cols-12 gap-7 items-stretch">
          <div className="col-span-8 flex flex-col justify-between gap-4">
            <div>
              <h2 className="anim-mask font-display text-[32px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item text-sm text-muted">{slide.summary}</p>
            </div>
            <div className="grid grid-cols-2 gap-3.5 flex-1">
              {slide.points.map((pt, i) => {
                const isSummarySpan = i === slide.points.length - 1;
                return (
                  <div
                    key={i}
                    className={`anim-card flex items-center gap-4 border px-5 py-4 ${
                      isSummarySpan
                        ? 'col-span-2 border-bronze bg-emerald text-ivory'
                        : 'border-hairline bg-white text-charcoal'
                    }`}
                  >
                    <span
                      className={`tabular-nums font-display text-sm font-bold ${
                        isSummarySpan ? 'text-bronze-soft' : 'text-bronze'
                      }`}
                    >
                      FR-0{i + 1}
                    </span>
                    <p
                      className={`font-display text-base font-semibold ${
                        isSummarySpan ? 'text-ivory' : 'text-charcoal'
                      }`}
                    >
                      {pt}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="col-span-4 h-full">
            <PlaceholderFrame
              slotId="doc-contract-sample"
              sharedLayoutId="shared-contract-doc"
              reducedMotion={reducedMotion}
              className="anim-parallax h-full w-full"
              caption="ربط الوظائف بواقع العقود والمعاملات"
            />
          </div>
        </div>
      );

    // 22 — NON-FUNCTIONAL REQUIREMENTS
    case 22:
      return (
        <div className="flex h-full flex-col justify-between gap-6">
          <div>
            <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
              {slide.title}
            </h2>
            <p className="anim-item mt-1 text-sm text-muted">{slide.summary}</p>
          </div>
          <div className="grid grid-cols-4 gap-5 flex-1">
            {slide.points.map((pt, i) => (
              <div
                key={i}
                className="anim-card flex flex-col justify-between border border-hairline bg-white p-6"
              >
                <div className="flex items-baseline justify-between border-b border-softgray pb-3">
                  <span className="tabular-nums font-display text-2xl font-bold text-bronze">
                    0{i + 1}
                  </span>
                  <span className="text-[11px] font-semibold text-teal">NFR</span>
                </div>
                <h3 className="my-auto py-3 font-display text-xl font-bold text-emerald">{pt}</h3>
                <div className="h-[2px] w-10 bg-bronze/60" />
              </div>
            ))}
          </div>
        </div>
      );

    // 23 — SYSTEM USERS & GENERAL ROLES
    case 23:
      return (
        <div className="flex h-full flex-col justify-between gap-5">
          <div>
            <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
              {slide.title}
            </h2>
            <p className="anim-item mt-1 text-sm text-muted">{slide.summary}</p>
          </div>
          <div className="grid grid-cols-1 gap-3.5 flex-1 content-center">
            {slide.points.map((pt, i) => {
              const [role, resp] = pt.split(':');
              return (
                <div
                  key={i}
                  className="anim-card grid grid-cols-12 items-center gap-6 border border-hairline bg-white px-6 py-4"
                >
                  <div className="col-span-4 flex items-center gap-4 border-l border-softgray pl-4">
                    <span className="tabular-nums font-display text-lg font-bold text-bronze">
                      0{i + 1}
                    </span>
                    <h3 className="font-display text-base font-bold text-emerald">{role}</h3>
                  </div>
                  <p className="col-span-8 text-sm leading-relaxed text-muted">{resp}</p>
                </div>
              );
            })}
          </div>
        </div>
      );

    // 24 — USER-PLATFORM RELATIONSHIP (Emerald Split Callout + Analytical Diagram)
    case 24:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div className="flex items-end justify-between gap-6">
            <div>
              <h2 className="anim-mask font-display text-[32px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item text-sm text-muted">{slide.subtitle}</p>
            </div>
            <p className="anim-item border border-bronze bg-emerald px-4 py-2 text-xs font-medium text-ivory">
              {slide.quoteOrCallout}
            </p>
          </div>
          <div className="flex-1 border border-hairline bg-white p-5">
            <ConceptualDiagram kind="user-platform-interaction" reducedMotion={reducedMotion} />
          </div>
        </div>
      );

    // 25 — GENERAL CONCEPTUAL ARCHITECTURE (Emerald Hero Centerpiece of Section 5)
    case 25:
      return (
        <div className="grid h-full grid-cols-12 gap-7 items-stretch">
          <div className="col-span-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="anim-mask font-display text-[32px] font-bold leading-snug text-ivory">
                {slide.title}
              </h2>
              <p className="anim-item text-sm leading-relaxed text-ivory/80">{slide.summary}</p>
            </div>
            <PlaceholderFrame
              slotId="photo-gis-location"
              cinematicPan
              sharedLayoutId="shared-gis-map"
              reducedMotion={reducedMotion}
              variant={isHeroEmerald ? 'emerald' : 'light'}
              className="anim-parallax h-[220px] w-full"
              caption="المكون المكاني ضمن البنية المفاهيمية"
            />
            <p className="anim-item border border-bronze/70 bg-emerald-deep p-3.5 text-xs leading-relaxed text-bronze-soft">
              {slide.quoteOrCallout}
            </p>
          </div>
          <div className="col-span-8 border border-teal bg-emerald-elevated p-6 flex items-center">
            <ConceptualDiagram
              kind="conceptual-platform-map"
              reducedMotion={reducedMotion}
              darkSurface={isHeroEmerald}
            />
          </div>
        </div>
      );

    // 26 — CORE PROCESSES OF THE PLATFORM
    case 26:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <h2 className="anim-mask font-display text-[32px] font-bold text-emerald">
              {slide.title}
            </h2>
            <p className="anim-item text-sm text-muted">{slide.summary}</p>
          </div>
          <div className="flex-1 border border-hairline bg-white p-6">
            <ConceptualDiagram kind="core-processes-map" reducedMotion={reducedMotion} />
          </div>
        </div>
      );

    // 27 — GENERAL DATA FLOW DIAGRAM
    case 27:
      return (
        <div className="flex h-full flex-col justify-between gap-5">
          <div className="flex items-end justify-between gap-6">
            <div>
              <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item mt-1 text-sm text-muted">{slide.summary}</p>
            </div>
            <p className="anim-item border border-bronze/55 bg-white px-4 py-2 text-xs text-teal font-medium">
              {slide.quoteOrCallout}
            </p>
          </div>
          <div className="h-[250px] border border-hairline bg-white p-5">
            <ConceptualDiagram kind="general-dfd" reducedMotion={reducedMotion} />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {slide.points.map((pt, i) => {
              const [head, desc] = pt.split(':');
              return (
                <div key={i} className="anim-card border border-hairline bg-white p-4">
                  <span className="font-display text-sm font-bold text-emerald">{head}</span>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      );

    // 28 — ANALYTICAL DATA FLOW EXAMPLE (Emerald Split Banner + Hypothetical Property DFD)
    case 28:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div className="flex items-end justify-between gap-6">
            <div>
              <h2 className="anim-mask font-display text-[30px] font-bold text-emerald">
                {slide.title}
              </h2>
              <p className="anim-item text-sm text-muted">{slide.summary}</p>
            </div>
            <p className="anim-item border border-bronze bg-emerald px-4 py-2 text-xs font-semibold text-ivory">
              {slide.quoteOrCallout}
            </p>
          </div>

          <div className="h-[325px] border border-hairline bg-white p-4">
            <ConceptualDiagram kind="hypothetical-dfd" reducedMotion={reducedMotion} />
          </div>

          <div className="grid grid-cols-4 gap-4 h-[125px]">
            <PlaceholderFrame
              slotId="photo-waqf-property"
              compact
              sharedLayoutId="shared-waqf-property"
              reducedMotion={reducedMotion}
              className="anim-parallax h-full w-full"
            />
            <PlaceholderFrame
              slotId="doc-waqf-historical"
              compact
              sharedLayoutId="shared-waqf-doc"
              reducedMotion={reducedMotion}
              className="anim-parallax h-full w-full"
            />
            <PlaceholderFrame
              slotId="doc-contract-sample"
              compact
              sharedLayoutId="shared-contract-doc"
              reducedMotion={reducedMotion}
              className="anim-parallax h-full w-full"
            />
            <PlaceholderFrame
              slotId="doc-receipt-voucher"
              compact
              reducedMotion={reducedMotion}
              className="anim-parallax h-full w-full"
            />
          </div>
        </div>
      );

    // 29 — HOW THE THREE CHAPTERS CONNECT
    case 29:
      return (
        <div className="flex h-full flex-col justify-between gap-5">
          <div>
            <h2 className="anim-mask font-display text-[34px] font-bold text-emerald">
              {slide.title}
            </h2>
            <p className="anim-item mt-1 text-sm text-muted">{slide.summary}</p>
          </div>
          <div className="h-[235px] border border-hairline bg-white p-5">
            <ConceptualDiagram kind="three-chapters-link" reducedMotion={reducedMotion} />
          </div>
          <div className="grid grid-cols-3 gap-5 flex-1">
            {slide.points.map((pt, i) => {
              const [ch, desc] = pt.split('—');
              return (
                <div
                  key={i}
                  className="anim-card flex flex-col justify-between border border-hairline bg-white p-5"
                >
                  <span className="font-display text-sm font-bold text-bronze">
                    {ch?.trim()}
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal">{desc?.trim()}</p>
                </div>
              );
            })}
          </div>
        </div>
      );

    // 30 — GRAND EMERALD CONCLUSION & Q&A
    case 30:
    default:
      return (
        <div className="flex h-full flex-col justify-between">
          <div className="anim-item flex items-center justify-between border-b border-ivory/15 pb-4">
            <div className="flex items-center gap-4">
              <PlaceholderFrame
                slotId="logo-university"
                compact
                objectFit="contain"
                sharedLayoutId="shared-logo-university"
                reducedMotion={reducedMotion}
                variant="emerald"
                className="h-14 w-14"
              />
              <PlaceholderFrame
                slotId="logo-project"
                compact
                objectFit="contain"
                sharedLayoutId="shared-logo-project"
                reducedMotion={reducedMotion}
                variant="emerald"
                className="h-14 w-14"
              />
            </div>
            <div className="text-left text-xs text-ivory/75">
              <p className="font-display font-semibold text-ivory">{team.university}</p>
              <p className="text-bronze-soft tabular-nums">{team.academicYear}</p>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-8 py-4 flex-1">
            <div className="col-span-6 space-y-5">
              <p className="anim-item text-sm font-semibold text-bronze-soft">{slide.kicker}</p>
              <h2 className="anim-mask font-display text-[38px] font-bold leading-snug text-ivory">
                {slide.title}
              </h2>
              <div className="anim-line bronze-line-sweep h-[2px] w-28 bg-bronze" />
              <p className="anim-item text-base leading-relaxed text-ivory/85">{slide.summary}</p>
              <div className="anim-card border border-bronze bg-emerald-deep p-5 space-y-3">
                <p className="font-display text-xl font-bold text-ivory">
                  {slide.quoteOrCallout}
                </p>
                <div className="h-[1px] w-16 bg-bronze/45" />
                <p className="font-display text-base font-semibold text-bronze-soft">
                  شكراً لحسن استماعكم · المناقشة والأسئلة
                </p>
              </div>
            </div>

            <div className="col-span-6 h-[390px] border border-teal bg-emerald-elevated p-4 flex items-center justify-center">
              <ConceptualDiagram
                kind="closing-convergence"
                reducedMotion={reducedMotion}
                darkSurface={isHeroEmerald}
              />
            </div>
          </div>

          <div className="anim-item flex items-center justify-between border-t border-ivory/15 pt-3 text-xs text-ivory/70">
            <span>إشراف: {team.supervisorName}</span>
            <span>نهاية العرض التقديمي (30 / 30) · المناقشة الأولية</span>
          </div>
        </div>
      );
  }
}

const TechMiniDiagram: React.FC<{ index: number }> = ({ index }) => {
  return (
    <svg viewBox="0 0 48 48" className="anim-icon h-11 w-11 shrink-0 text-emerald">
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="4"
        fill={EMERALD_TOKENS.ivory}
        stroke={EMERALD_TOKENS.borderSubtle}
        strokeWidth="1.2"
      />
      {index === 0 && (
        <g stroke="currentColor" strokeWidth="1.6" fill="none">
          <rect
            x="13"
            y="10"
            width="22"
            height="28"
            rx="2"
            stroke={EMERALD_TOKENS.teal}
            strokeOpacity="0.6"
          />
          <line x1="10" y1="22" x2="38" y2="22" stroke={EMERALD_TOKENS.bronze} className="anim-icon-path" />
          <line x1="17" y1="16" x2="31" y2="16" strokeOpacity="0.65" className="anim-icon-path" />
          <line x1="17" y1="28" x2="29" y2="28" strokeOpacity="0.65" className="anim-icon-path" />
        </g>
      )}
      {index === 1 && (
        <g stroke="currentColor" strokeWidth="1.6" fill="none">
          <polygon
            points="10,34 18,16 36,20 30,36"
            stroke={EMERALD_TOKENS.teal}
            strokeOpacity="0.7"
            className="anim-icon-path"
          />
          <circle cx="24" cy="24" r="4" fill={EMERALD_TOKENS.bronze} stroke="none" />
        </g>
      )}
      {index === 2 && (
        <g stroke="currentColor" strokeWidth="1.5" fill="none">
          <ellipse cx="24" cy="14" rx="12" ry="4.5" stroke={EMERALD_TOKENS.bronze} className="anim-icon-path" />
          <path
            d="M12 14 v18 c0 2.5 5.4 4.5 12 4.5 s12-2 12-4.5 V14"
            stroke={EMERALD_TOKENS.teal}
            strokeOpacity="0.75"
            className="anim-icon-path"
          />
          <circle cx="24" cy="25" r="3" stroke={EMERALD_TOKENS.bronze} />
        </g>
      )}
      {index === 3 && (
        <g stroke="currentColor" strokeWidth="1.4" fill="none">
          <circle
            cx="24"
            cy="24"
            r="14"
            stroke={EMERALD_TOKENS.teal}
            strokeOpacity="0.55"
            className="anim-icon-path"
          />
          <circle cx="24" cy="24" r="9" className="anim-icon-path" />
          <circle cx="24" cy="24" r="3.5" fill={EMERALD_TOKENS.bronze} stroke="none" />
        </g>
      )}
      {index === 4 && (
        <g stroke="currentColor" strokeWidth="1.6" fill="none">
          <line x1="12" y1="18" x2="34" y2="18" stroke={EMERALD_TOKENS.bronze} className="anim-icon-path" />
          <polyline points="29,14 34,18 29,22" stroke={EMERALD_TOKENS.bronze} className="anim-icon-path" />
          <line
            x1="36"
            y1="30"
            x2="14"
            y2="30"
            stroke={EMERALD_TOKENS.teal}
            strokeOpacity="0.8"
            className="anim-icon-path"
          />
          <polyline
            points="19,26 14,30 19,34"
            stroke={EMERALD_TOKENS.teal}
            strokeOpacity="0.8"
            className="anim-icon-path"
          />
        </g>
      )}
      {index === 5 && (
        <g stroke="currentColor" strokeWidth="1.5" fill="none">
          <path
            d="M24 10 L35 15 V25 C35 31 29.5 35.5 24 38 C18.5 35.5 13 31 13 25 V15 Z"
            className="anim-icon-path"
          />
          <polyline
            points="19,24 23,28 30,20"
            stroke={EMERALD_TOKENS.bronze}
            className="anim-icon-path"
          />
        </g>
      )}
    </svg>
  );
};
