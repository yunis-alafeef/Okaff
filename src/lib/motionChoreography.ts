export type SectionMotionTheme =
  | 'genesis'      // Section 1 (1-6): Heritage document -> Property -> Digital Waqf Asset
  | 'editorial'    // Section 2 (7-11): Museum editorial typography & curated concepts
  | 'methodology'  // Section 3 (12-17): Problem -> Waterfall -> Feasibility progression
  | 'technical'    // Section 4 (18-24): Precision system analysis & modular architecture
  | 'dataflow';    // Section 5 (25-30): Architectural strata, live data streams & finale

export interface StageTransitionProfile {
  name: string;
  duration: number;
  ease: [number, number, number, number];
  goldBeam?: 'rtl' | 'ltr' | 'center' | 'vertical';
  emeraldReveal?: 'curtain-rtl' | 'curtain-vertical' | 'iris';
  getVariants: (dirSign: number) => {
    initial: Record<string, string | number>;
    animate: Record<string, string | number>;
    exit: Record<string, string | number>;
  };
}

export interface InternalChoreographyProfile {
  sectionTheme: SectionMotionTheme;
  headlineStyle: 'mask-up' | 'mask-right' | 'split-horizon' | 'type-lift' | 'scale-settle';
  lineOrigin: 'right center' | 'left center' | 'center center';
  cardDirection:
    | 'up'
    | 'from-right'
    | 'from-left'
    | 'alternating-shear'
    | 'scale-pop'
    | 'tilt-in';
  cardStaggerFrom: 'start' | 'center' | 'edges';
  staggerStep: number;
  mediaReveal: 'curtain-right' | 'curtain-left' | 'iris-center' | 'zoom-settle' | 'curtain-up';
  durationScale: number;
}

export interface SlideMotionSpec {
  stage: StageTransitionProfile;
  internal: InternalChoreographyProfile;
}

const KEYNOTE_EASE: [number, number, number, number] = [0.19, 1, 0.22, 1];
const CINEMA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EDITORIAL_EASE: [number, number, number, number] = [0.25, 1, 0.3, 1];

export function getSlideMotionSpec(slideId: number): SlideMotionSpec {
  switch (slideId) {
    // =========================================================================
    // SECTION 1: مقدمة المشروع والرؤية (Slides 1–6)
    // Narrative Arc: Historical Waqf Document -> Physical Property -> Digital Asset
    // =========================================================================
    case 1:
      return {
        stage: {
          name: 'camera-zoom-pull',
          duration: 0.95,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.09, y: 12 },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: { opacity: 0, scale: 0.94, y: -14 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'zoom-settle',
          durationScale: 1.12,
        },
      };

    case 2:
      return {
        stage: {
          name: 'iris-aperture-expand',
          duration: 0.85,
          ease: CINEMA_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: {
              opacity: 0.25,
              scale: 0.94,
              rotateY: d * -5,
              clipPath: 'inset(6% 6% 6% 6%)',
            },
            animate: {
              opacity: 1,
              scale: 1,
              rotateY: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
            },
            exit: { opacity: 0, scale: 1.04, rotateY: d * 4 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'mask-right',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.08,
          mediaReveal: 'curtain-right',
          durationScale: 1.05,
        },
      };

    case 3:
      return {
        stage: {
          name: 'split-vertical-blades',
          duration: 0.8,
          ease: KEYNOTE_EASE,
          getVariants: () => ({
            initial: { opacity: 0, clipPath: 'inset(0% 48% 0% 48%)', scale: 0.98 },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
            exit: { opacity: 0, scale: 0.96, y: 14 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'alternating-shear',
          cardStaggerFrom: 'start',
          staggerStep: 0.085,
          mediaReveal: 'curtain-up',
          durationScale: 1,
        },
      };

    case 4:
      return {
        stage: {
          name: 'guillotine-mask-slam',
          duration: 0.78,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: () => ({
            initial: { opacity: 0.4, clipPath: 'inset(0% 0% 100% 0%)', y: -24 },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', y: 0 },
            exit: { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)', y: 18 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.075,
          mediaReveal: 'zoom-settle',
          durationScale: 0.96,
        },
      };

    case 5:
      return {
        stage: {
          name: 'circular-convergence',
          duration: 0.9,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0.45, clipPath: 'circle(0% at 50% 54%)', scale: 1.03 },
            animate: { opacity: 1, clipPath: 'circle(125% at 50% 54%)', scale: 1 },
            exit: { opacity: 0, scale: 0.94 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.07,
          mediaReveal: 'iris-center',
          durationScale: 1,
        },
      };

    case 6:
      return {
        stage: {
          name: 'depth-parallax-shift',
          duration: 0.88,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * 110, scale: 0.95, rotateY: d * 6 },
            animate: { opacity: 1, x: 0, scale: 1, rotateY: 0 },
            exit: { opacity: 0, x: d * -70, scale: 1.03, rotateY: d * -4 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.08,
          mediaReveal: 'iris-center',
          durationScale: 1.08,
        },
      };

    // =========================================================================
    // SECTION 2: الخلفية النظرية والدراسات السابقة (Slides 7–11)
    // Narrative Arc: Curated Museum Editorial Cadence
    // =========================================================================
    case 7:
      return {
        stage: {
          name: 'editorial-page-turn',
          duration: 0.82,
          ease: EDITORIAL_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, rotateY: d * 12, x: d * 80, scale: 0.97 },
            animate: { opacity: 1, rotateY: 0, x: 0, scale: 1 },
            exit: { opacity: 0, rotateY: d * -8, x: d * -60, scale: 0.98 },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.07,
          mediaReveal: 'curtain-right',
          durationScale: 1,
        },
      };

    case 8:
      return {
        stage: {
          name: 'constellation-morph',
          duration: 0.8,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.91, rotateX: 6 },
            animate: { opacity: 1, scale: 1, rotateX: 0 },
            exit: { opacity: 0, scale: 1.05, rotateX: -4 },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.06,
          mediaReveal: 'iris-center',
          durationScale: 1,
        },
      };

    case 9:
      return {
        stage: {
          name: 'diagonal-matrix-wipe',
          duration: 0.84,
          ease: KEYNOTE_EASE,
          getVariants: () => ({
            initial: {
              opacity: 0.35,
              clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)',
            },
            animate: {
              opacity: 1,
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            },
            exit: { opacity: 0, scale: 0.96, y: -12 },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'tilt-in',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'zoom-settle',
          durationScale: 0.95,
        },
      };

    case 10:
      return {
        stage: {
          name: 'triptych-curtain',
          duration: 0.82,
          ease: EDITORIAL_EASE,
          getVariants: () => ({
            initial: { opacity: 0.3, clipPath: 'inset(12% 0% 12% 0%)', scale: 0.96 },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
            exit: { opacity: 0, clipPath: 'inset(0% 16% 0% 16%)' },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'split-horizon',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'center',
          staggerStep: 0.1,
          mediaReveal: 'curtain-up',
          durationScale: 1.04,
        },
      };

    case 11:
      return {
        stage: {
          name: 'lens-synthesis',
          duration: 0.86,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0.3, clipPath: 'circle(8% at 85% 20%)' },
            animate: { opacity: 1, clipPath: 'circle(145% at 85% 20%)' },
            exit: { opacity: 0, scale: 0.96, y: -16 },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.09,
          mediaReveal: 'curtain-right',
          durationScale: 1,
        },
      };

    // =========================================================================
    // SECTION 3: الدراسة التمهيدية والجدوى (Slides 12–17)
    // Narrative Arc: Reality -> Waterfall Methodology -> Objectives -> Feasibility
    // =========================================================================
    case 12:
      return {
        stage: {
          name: 'vertical-descent',
          duration: 0.84,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: (d) => ({
            initial: { opacity: 0, y: d * 105, scale: 0.97 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: d * -85, scale: 0.98 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.08,
          mediaReveal: 'curtain-up',
          durationScale: 1,
        },
      };

    case 13:
      return {
        stage: {
          name: 'waterfall-step-tilt',
          duration: 0.82,
          ease: CINEMA_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * 70, y: -50, rotateZ: d * -1.2 },
            animate: { opacity: 1, x: 0, y: 0, rotateZ: 0 },
            exit: { opacity: 0, x: d * -55, y: 40 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.075,
          mediaReveal: 'zoom-settle',
          durationScale: 1.05,
        },
      };

    case 14:
      return {
        stage: {
          name: 'panoramic-horizon',
          duration: 0.78,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * 150, rotateY: d * -7 },
            animate: { opacity: 1, x: 0, rotateY: 0 },
            exit: { opacity: 0, x: d * -120, rotateY: d * 5 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'type-lift',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.09,
          mediaReveal: 'curtain-right',
          durationScale: 1,
        },
      };

    case 15:
      return {
        stage: {
          name: 'dual-wing-split',
          duration: 0.82,
          ease: KEYNOTE_EASE,
          getVariants: () => ({
            initial: { opacity: 0.25, clipPath: 'inset(0% 50% 0% 50%)' },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' },
            exit: { opacity: 0, scale: 0.96 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'split-horizon',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.07,
          mediaReveal: 'curtain-left',
          durationScale: 1,
        },
      };

    case 16:
      return {
        stage: {
          name: 'geospatial-wipe',
          duration: 0.84,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: {
              opacity: 0.3,
              clipPath: 'inset(0% 0% 0% 100%)',
              scale: 1.03,
            },
            animate: {
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
            },
            exit: { opacity: 0, x: -60, scale: 0.97 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'start',
          staggerStep: 0.08,
          mediaReveal: 'iris-center',
          durationScale: 1,
        },
      };

    case 17:
      return {
        stage: {
          name: 'triad-equilibrium',
          duration: 0.86,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.9, rotateX: -8 },
            animate: { opacity: 1, scale: 1, rotateX: 0 },
            exit: { opacity: 0, scale: 1.04, y: -16 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.09,
          mediaReveal: 'zoom-settle',
          durationScale: 1.06,
        },
      };

    // =========================================================================
    // SECTION 4: الدراسة التفصيلية وتحليل النظام (Slides 18–24)
    // Narrative Arc: Precision Technical Architecture & Modular Assembly
    // =========================================================================
    case 18:
      return {
        stage: {
          name: 'blueprint-unroll',
          duration: 0.84,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: () => ({
            initial: { opacity: 0.35, clipPath: 'inset(0% 100% 0% 0%)', scale: 0.98 },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
            exit: { opacity: 0, clipPath: 'inset(0% 0% 0% 100%)' },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.08,
          mediaReveal: 'curtain-right',
          durationScale: 1,
        },
      };

    case 19:
      return {
        stage: {
          name: 'perspective-plane-tilt',
          duration: 0.82,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, rotateX: 10, y: 36, scale: 0.95 },
            animate: { opacity: 1, rotateX: 0, y: 0, scale: 1 },
            exit: { opacity: 0, rotateX: -8, y: -28, scale: 0.97 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'tilt-in',
          cardStaggerFrom: 'start',
          staggerStep: 0.07,
          mediaReveal: 'curtain-up',
          durationScale: 1,
        },
      };

    case 20:
      return {
        stage: {
          name: 'matrix-diagonal-wave',
          duration: 0.78,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * 95, y: 30, scale: 0.96 },
            animate: { opacity: 1, x: 0, y: 0, scale: 1 },
            exit: { opacity: 0, x: d * -75, y: -24 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'type-lift',
          lineOrigin: 'right center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'start',
          staggerStep: 0.048,
          mediaReveal: 'zoom-settle',
          durationScale: 0.92,
        },
      };

    case 21:
      return {
        stage: {
          name: 'shutter-spine-reveal',
          duration: 0.8,
          ease: KEYNOTE_EASE,
          getVariants: () => ({
            initial: { opacity: 0.35, clipPath: 'inset(100% 0% 0% 0%)' },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' },
            exit: { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.055,
          mediaReveal: 'curtain-left',
          durationScale: 0.95,
        },
      };

    case 22:
      return {
        stage: {
          name: 'lattice-depth-settle',
          duration: 0.82,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.07, rotateY: -5 },
            animate: { opacity: 1, scale: 1, rotateY: 0 },
            exit: { opacity: 0, scale: 0.93, rotateY: 5 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.05,
          mediaReveal: 'zoom-settle',
          durationScale: 0.94,
        },
      };

    case 23:
      return {
        stage: {
          name: 'shelf-elevator-stack',
          duration: 0.78,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, y: d * -95, scale: 0.98 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: d * 85, scale: 0.98 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.07,
          mediaReveal: 'curtain-right',
          durationScale: 1,
        },
      };

    case 24:
      return {
        stage: {
          name: 'radial-signal-iris',
          duration: 0.88,
          ease: CINEMA_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0.35, clipPath: 'circle(4% at 50% 50%)', scale: 0.97 },
            animate: { opacity: 1, clipPath: 'circle(125% at 50% 50%)', scale: 1 },
            exit: { opacity: 0, scale: 1.04 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'split-horizon',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.075,
          mediaReveal: 'iris-center',
          durationScale: 1.04,
        },
      };

    // =========================================================================
    // SECTION 5: العمليات وتدفق البيانات والخاتمة (Slides 25–30)
    // Narrative Arc: Architectural Strata -> Core Processes -> Data Flow -> Finale
    // =========================================================================
    case 25:
      return {
        stage: {
          name: 'strata-3d-lift',
          duration: 0.88,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: () => ({
            initial: { opacity: 0, y: 120, rotateX: -9, scale: 0.94 },
            animate: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
            exit: { opacity: 0, y: -70, rotateX: 6, scale: 0.97 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.08,
          mediaReveal: 'curtain-up',
          durationScale: 1.05,
        },
      };

    case 26:
      return {
        stage: {
          name: 'center-out-octagon',
          duration: 0.82,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: {
              opacity: 0.35,
              clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
              scale: 0.96,
            },
            animate: {
              opacity: 1,
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
              scale: 1,
            },
            exit: { opacity: 0, scale: 0.95 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.06,
          mediaReveal: 'iris-center',
          durationScale: 1,
        },
      };

    case 27:
      return {
        stage: {
          name: 'stream-flow-pan',
          duration: 0.82,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * 170, skewX: d * -2 },
            animate: { opacity: 1, x: 0, skewX: 0 },
            exit: { opacity: 0, x: d * -140, skewX: d * 1.5 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.09,
          mediaReveal: 'curtain-right',
          durationScale: 1.04,
        },
      };

    case 28:
      return {
        stage: {
          name: 'packet-trace-morph',
          duration: 0.88,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.92, y: 22, rotateY: 5 },
            animate: { opacity: 1, scale: 1, y: 0, rotateY: 0 },
            exit: { opacity: 0, scale: 1.05, rotateY: -4 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.075,
          mediaReveal: 'zoom-settle',
          durationScale: 1.1,
        },
      };

    case 29:
      return {
        stage: {
          name: 'monumental-depth-zoom',
          duration: 0.88,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.08, rotateX: 5 },
            animate: { opacity: 1, scale: 1, rotateX: 0 },
            exit: { opacity: 0, scale: 0.93, rotateX: -4 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'split-horizon',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.11,
          mediaReveal: 'curtain-up',
          durationScale: 1.08,
        },
      };

    case 30:
    default:
      return {
        stage: {
          name: 'grand-finale-pullback',
          duration: 1.05,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.09, y: 14 },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: { opacity: 0, scale: 0.95 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'mask-up',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.1,
          mediaReveal: 'iris-center',
          durationScale: 1.18,
        },
      };
  }
}
