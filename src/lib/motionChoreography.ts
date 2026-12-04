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

/**
 * 30 content-matched GPU-accelerated transitions.
 * Note on RTL semantics: in Arabic RTL presentation order, progressing forward ("next", dirSign = 1)
 * draws the incoming scene smoothly from the natural reading direction or depth plane, while
 * reversing ("prev", dirSign = -1) mirrors cleanly without blank frames or jitter.
 */
export function getSlideMotionSpec(slideId: number): SlideMotionSpec {
  switch (slideId) {
    // =========================================================================
    // SECTION 1: مقدمة المشروع والرؤية (Slides 1–6)
    // =========================================================================
    case 1:
      return {
        stage: {
          name: 'camera-zoom-pull',
          duration: 0.72,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.07, y: 10 },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: { opacity: 0, scale: 0.95, y: -12 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.055,
          mediaReveal: 'zoom-settle',
          durationScale: 1.0,
        },
      };

    case 2:
      return {
        stage: {
          name: 'iris-aperture-expand',
          duration: 0.68,
          ease: CINEMA_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: {
              opacity: 0.15,
              scale: 0.94,
              rotateY: d * -4,
              clipPath: 'inset(5% 5% 5% 5%)',
            },
            animate: {
              opacity: 1,
              scale: 1,
              rotateY: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
            },
            exit: { opacity: 0, scale: 1.03, rotateY: d * 3 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'mask-right',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.065,
          mediaReveal: 'curtain-right',
          durationScale: 0.96,
        },
      };

    case 3:
      return {
        stage: {
          name: 'split-vertical-blades',
          duration: 0.65,
          ease: KEYNOTE_EASE,
          getVariants: () => ({
            initial: { opacity: 0, clipPath: 'inset(0% 44% 0% 44%)', scale: 0.985 },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
            exit: { opacity: 0, scale: 0.97, y: 12 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'alternating-shear',
          cardStaggerFrom: 'start',
          staggerStep: 0.07,
          mediaReveal: 'curtain-up',
          durationScale: 0.94,
        },
      };

    case 4:
      return {
        stage: {
          name: 'guillotine-mask-slam',
          duration: 0.64,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: () => ({
            initial: { opacity: 0.2, clipPath: 'inset(0% 0% 100% 0%)', y: -20 },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', y: 0 },
            exit: { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)', y: 16 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.065,
          mediaReveal: 'zoom-settle',
          durationScale: 0.92,
        },
      };

    case 5:
      return {
        stage: {
          name: 'circular-convergence',
          duration: 0.72,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0.25, clipPath: 'circle(4% at 50% 54%)', scale: 1.025 },
            animate: { opacity: 1, clipPath: 'circle(125% at 50% 54%)', scale: 1 },
            exit: { opacity: 0, scale: 0.95 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.06,
          mediaReveal: 'iris-center',
          durationScale: 0.95,
        },
      };

    case 6:
      return {
        stage: {
          name: 'depth-parallax-shift',
          duration: 0.7,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -110, scale: 0.96, rotateY: d * -5 },
            animate: { opacity: 1, x: 0, scale: 1, rotateY: 0 },
            exit: { opacity: 0, x: d * 70, scale: 1.02, rotateY: d * 4 },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'iris-center',
          durationScale: 0.98,
        },
      };

    // =========================================================================
    // SECTION 2: الخلفية النظرية والدراسات السابقة (Slides 7–11)
    // =========================================================================
    case 7:
      return {
        stage: {
          name: 'editorial-page-turn',
          duration: 0.66,
          ease: EDITORIAL_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, rotateY: d * -9, x: d * -75, scale: 0.975 },
            animate: { opacity: 1, rotateY: 0, x: 0, scale: 1 },
            exit: { opacity: 0, rotateY: d * 6, x: d * 55, scale: 0.98 },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'curtain-right',
          durationScale: 0.94,
        },
      };

    case 8:
      return {
        stage: {
          name: 'constellation-morph',
          duration: 0.66,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.92, rotateX: 5 },
            animate: { opacity: 1, scale: 1, rotateX: 0 },
            exit: { opacity: 0, scale: 1.04, rotateX: -4 },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.055,
          mediaReveal: 'iris-center',
          durationScale: 0.94,
        },
      };

    case 9:
      return {
        stage: {
          name: 'diagonal-matrix-wipe',
          duration: 0.66,
          ease: KEYNOTE_EASE,
          getVariants: () => ({
            initial: {
              opacity: 0.2,
              clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)',
            },
            animate: {
              opacity: 1,
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            },
            exit: { opacity: 0, scale: 0.97, y: -10 },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'tilt-in',
          cardStaggerFrom: 'start',
          staggerStep: 0.055,
          mediaReveal: 'zoom-settle',
          durationScale: 0.9,
        },
      };

    case 10:
      return {
        stage: {
          name: 'triptych-curtain',
          duration: 0.66,
          ease: EDITORIAL_EASE,
          getVariants: () => ({
            initial: { opacity: 0.2, clipPath: 'inset(10% 0% 10% 0%)', scale: 0.97 },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
            exit: { opacity: 0, clipPath: 'inset(0% 14% 0% 14%)' },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'split-horizon',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'center',
          staggerStep: 0.075,
          mediaReveal: 'curtain-up',
          durationScale: 0.96,
        },
      };

    case 11:
      return {
        stage: {
          name: 'lens-synthesis',
          duration: 0.68,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0.2, clipPath: 'circle(8% at 85% 20%)' },
            animate: { opacity: 1, clipPath: 'circle(145% at 85% 20%)' },
            exit: { opacity: 0, scale: 0.97, y: -14 },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.075,
          mediaReveal: 'curtain-right',
          durationScale: 0.95,
        },
      };

    // =========================================================================
    // SECTION 3: الدراسة التمهيدية والجدوى (Slides 12–17)
    // =========================================================================
    case 12:
      return {
        stage: {
          name: 'vertical-descent',
          duration: 0.68,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: (d) => ({
            initial: { opacity: 0, y: d * 90, scale: 0.975 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: d * -70, scale: 0.985 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'curtain-up',
          durationScale: 0.95,
        },
      };

    case 13:
      return {
        stage: {
          name: 'waterfall-step-tilt',
          duration: 0.66,
          ease: CINEMA_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -65, y: -40, rotateZ: d * 1.1 },
            animate: { opacity: 1, x: 0, y: 0, rotateZ: 0 },
            exit: { opacity: 0, x: d * 50, y: 34 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'zoom-settle',
          durationScale: 0.96,
        },
      };

    case 14:
      return {
        stage: {
          name: 'panoramic-horizon',
          duration: 0.64,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -125, rotateY: d * 6 },
            animate: { opacity: 1, x: 0, rotateY: 0 },
            exit: { opacity: 0, x: d * 100, rotateY: d * -5 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'type-lift',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.075,
          mediaReveal: 'curtain-right',
          durationScale: 0.95,
        },
      };

    case 15:
      return {
        stage: {
          name: 'dual-wing-split',
          duration: 0.66,
          ease: KEYNOTE_EASE,
          getVariants: () => ({
            initial: { opacity: 0.2, clipPath: 'inset(0% 48% 0% 48%)' },
            animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' },
            exit: { opacity: 0, scale: 0.97 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'split-horizon',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.06,
          mediaReveal: 'curtain-left',
          durationScale: 0.94,
        },
      };

    case 16:
      return {
        stage: {
          name: 'geospatial-wipe',
          duration: 0.68,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: {
              opacity: 0.2,
              clipPath: 'inset(0% 0% 0% 100%)',
              scale: 1.025,
            },
            animate: {
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
            },
            exit: { opacity: 0, x: 55, scale: 0.975 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'iris-center',
          durationScale: 0.94,
        },
      };

    case 17:
      return {
        stage: {
          name: 'triad-equilibrium',
          duration: 0.68,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.91, rotateX: -7 },
            animate: { opacity: 1, scale: 1, rotateX: 0 },
            exit: { opacity: 0, scale: 1.035, y: -14 },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.075,
          mediaReveal: 'zoom-settle',
          durationScale: 0.98,
        },
      };

    // =========================================================================
    // SECTION 4: الدراسة التفصيلية وتحليل النظام (Slides 18–24)
    // =========================================================================
    case 18:
      return {
        stage: {
          name: 'blueprint-unroll',
          duration: 0.68,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: () => ({
            initial: { opacity: 0.2, clipPath: 'inset(0% 100% 0% 0%)', scale: 0.985 },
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
          staggerStep: 0.065,
          mediaReveal: 'curtain-right',
          durationScale: 0.94,
        },
      };

    case 19:
      return {
        stage: {
          name: 'perspective-plane-tilt',
          duration: 0.66,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, rotateX: 8, y: 30, scale: 0.96 },
            animate: { opacity: 1, rotateX: 0, y: 0, scale: 1 },
            exit: { opacity: 0, rotateX: -6, y: -24, scale: 0.975 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'tilt-in',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'curtain-up',
          durationScale: 0.94,
        },
      };

    case 20:
      return {
        stage: {
          name: 'matrix-diagonal-wave',
          duration: 0.64,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -85, y: 24, scale: 0.965 },
            animate: { opacity: 1, x: 0, y: 0, scale: 1 },
            exit: { opacity: 0, x: d * 65, y: -20 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'type-lift',
          lineOrigin: 'right center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'start',
          staggerStep: 0.045,
          mediaReveal: 'zoom-settle',
          durationScale: 0.9,
        },
      };

    case 21:
      return {
        stage: {
          name: 'shutter-spine-reveal',
          duration: 0.64,
          ease: KEYNOTE_EASE,
          getVariants: () => ({
            initial: { opacity: 0.2, clipPath: 'inset(100% 0% 0% 0%)' },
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
          staggerStep: 0.05,
          mediaReveal: 'curtain-left',
          durationScale: 0.92,
        },
      };

    case 22:
      return {
        stage: {
          name: 'lattice-depth-settle',
          duration: 0.66,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.06, rotateY: -4 },
            animate: { opacity: 1, scale: 1, rotateY: 0 },
            exit: { opacity: 0, scale: 0.94, rotateY: 4 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.048,
          mediaReveal: 'zoom-settle',
          durationScale: 0.92,
        },
      };

    case 23:
      return {
        stage: {
          name: 'shelf-elevator-stack',
          duration: 0.64,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, y: d * -82, scale: 0.985 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: d * 72, scale: 0.985 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'curtain-right',
          durationScale: 0.94,
        },
      };

    case 24:
      return {
        stage: {
          name: 'radial-signal-iris',
          duration: 0.7,
          ease: CINEMA_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0.25, clipPath: 'circle(4% at 50% 50%)', scale: 0.975 },
            animate: { opacity: 1, clipPath: 'circle(125% at 50% 50%)', scale: 1 },
            exit: { opacity: 0, scale: 1.03 },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'split-horizon',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.065,
          mediaReveal: 'iris-center',
          durationScale: 0.96,
        },
      };

    // =========================================================================
    // SECTION 5: العمليات وتدفق البيانات والخاتمة (Slides 25–30)
    // =========================================================================
    case 25:
      return {
        stage: {
          name: 'strata-3d-lift',
          duration: 0.7,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: () => ({
            initial: { opacity: 0, y: 100, rotateX: -7, scale: 0.95 },
            animate: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
            exit: { opacity: 0, y: -60, rotateX: 5, scale: 0.975 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'curtain-up',
          durationScale: 0.98,
        },
      };

    case 26:
      return {
        stage: {
          name: 'center-out-octagon',
          duration: 0.68,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: {
              opacity: 0.25,
              clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
              scale: 0.965,
            },
            animate: {
              opacity: 1,
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
              scale: 1,
            },
            exit: { opacity: 0, scale: 0.96 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.055,
          mediaReveal: 'iris-center',
          durationScale: 0.94,
        },
      };

    case 27:
      return {
        stage: {
          name: 'stream-flow-pan',
          duration: 0.66,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -140, skewX: d * 1.6 },
            animate: { opacity: 1, x: 0, skewX: 0 },
            exit: { opacity: 0, x: d * 110, skewX: d * -1.2 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'mask-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.075,
          mediaReveal: 'curtain-right',
          durationScale: 0.96,
        },
      };

    case 28:
      return {
        stage: {
          name: 'packet-trace-morph',
          duration: 0.7,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.93, y: 18, rotateY: 4 },
            animate: { opacity: 1, scale: 1, y: 0, rotateY: 0 },
            exit: { opacity: 0, scale: 1.04, rotateY: -3.5 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'mask-up',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'zoom-settle',
          durationScale: 1.0,
        },
      };

    case 29:
      return {
        stage: {
          name: 'monumental-depth-zoom',
          duration: 0.7,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.065, rotateX: 4.5 },
            animate: { opacity: 1, scale: 1, rotateX: 0 },
            exit: { opacity: 0, scale: 0.94, rotateX: -3.5 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'split-horizon',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.085,
          mediaReveal: 'curtain-up',
          durationScale: 0.98,
        },
      };

    case 30:
    default:
      return {
        stage: {
          name: 'grand-finale-pullback',
          duration: 0.78,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.07, y: 12 },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: { opacity: 0, scale: 0.96 },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'mask-up',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.08,
          mediaReveal: 'iris-center',
          durationScale: 1.05,
        },
      };
  }
}
