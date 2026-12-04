export type SectionMotionTheme =
  | 'genesis'      // Section 1 (1-6)
  | 'editorial'    // Section 2 (7-11)
  | 'methodology'  // Section 3 (12-17)
  | 'technical'    // Section 4 (18-24)
  | 'dataflow';    // Section 5 (25-30)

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
  headlineStyle: 'lift-up' | 'glide-right' | 'center-expand' | 'type-lift' | 'scale-settle';
  lineOrigin: 'right center' | 'left center' | 'center center';
  cardDirection:
    | 'up'
    | 'from-right'
    | 'from-left'
    | 'alternating-shear'
    | 'scale-pop';
  cardStaggerFrom: 'start' | 'center' | 'edges';
  staggerStep: number;
  mediaReveal: 'glide-right' | 'glide-left' | 'scale-center' | 'zoom-settle' | 'rise-up';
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
 * 30 flicker-free, 100% GPU-composited slide transitions (transform + opacity only).
 * Key invariants:
 * 1. Outgoing ("exit") slides remain 100% opaque, stationary, and full-bleed underneath (zIndex: 1),
 *    so the stage background never bleeds through edges or between dark & light slides.
 * 2. Zero clipPath animations on the scaled 1600x900 stage container, eliminating Chromium
 *    tile re-rasterization flashes over force3D child layers.
 */
const STATIONARY_EXIT = { opacity: 1, x: 0, y: 0, scale: 1, zIndex: 1 } as const;

export function getSlideMotionSpec(slideId: number): SlideMotionSpec {
  switch (slideId) {
    // =========================================================================
    // SECTION 1 (Slides 1–6)
    // =========================================================================
    case 1:
      return {
        stage: {
          name: 'camera-zoom-pull',
          duration: 0.62,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.035, y: 8, zIndex: 2 },
            animate: { opacity: 1, scale: 1, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.05,
          mediaReveal: 'zoom-settle',
          durationScale: 0.96,
        },
      };

    case 2:
      return {
        stage: {
          name: 'iris-aperture-expand',
          duration: 0.58,
          ease: CINEMA_EASE,
          goldBeam: 'rtl',
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.965, x: 0, y: 0, zIndex: 2 },
            animate: { opacity: 1, scale: 1, x: 0, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'glide-right',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.06,
          mediaReveal: 'glide-right',
          durationScale: 0.94,
        },
      };

    case 3:
      return {
        stage: {
          name: 'split-vertical-blades',
          duration: 0.56,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -64, scale: 0.985, zIndex: 2 },
            animate: { opacity: 1, x: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'alternating-shear',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'rise-up',
          durationScale: 0.92,
        },
      };

    case 4:
      return {
        stage: {
          name: 'guillotine-mask-slam',
          duration: 0.56,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: (d) => ({
            initial: { opacity: 0, y: d * -48, scale: 0.99, zIndex: 2 },
            animate: { opacity: 1, y: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.06,
          mediaReveal: 'zoom-settle',
          durationScale: 0.9,
        },
      };

    case 5:
      return {
        stage: {
          name: 'circular-convergence',
          duration: 0.6,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.955, y: 12, zIndex: 2 },
            animate: { opacity: 1, scale: 1, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.055,
          mediaReveal: 'scale-center',
          durationScale: 0.92,
        },
      };

    case 6:
      return {
        stage: {
          name: 'depth-parallax-shift',
          duration: 0.62,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -84, scale: 0.985, zIndex: 2 },
            animate: { opacity: 1, x: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'genesis',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'scale-center',
          durationScale: 0.95,
        },
      };

    // =========================================================================
    // SECTION 2 (Slides 7–11)
    // =========================================================================
    case 7:
      return {
        stage: {
          name: 'editorial-page-turn',
          duration: 0.58,
          ease: EDITORIAL_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -68, scale: 0.988, zIndex: 2 },
            animate: { opacity: 1, x: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'glide-right',
          lineOrigin: 'right center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.055,
          mediaReveal: 'glide-right',
          durationScale: 0.92,
        },
      };

    case 8:
      return {
        stage: {
          name: 'constellation-morph',
          duration: 0.58,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.965, zIndex: 2 },
            animate: { opacity: 1, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.05,
          mediaReveal: 'scale-center',
          durationScale: 0.92,
        },
      };

    case 9:
      return {
        stage: {
          name: 'diagonal-matrix-wipe',
          duration: 0.58,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -56, y: 18, scale: 0.99, zIndex: 2 },
            animate: { opacity: 1, x: 0, y: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.05,
          mediaReveal: 'zoom-settle',
          durationScale: 0.88,
        },
      };

    case 10:
      return {
        stage: {
          name: 'triptych-curtain',
          duration: 0.58,
          ease: EDITORIAL_EASE,
          getVariants: () => ({
            initial: { opacity: 0, y: 28, scale: 0.98, zIndex: 2 },
            animate: { opacity: 1, y: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'center-expand',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'center',
          staggerStep: 0.07,
          mediaReveal: 'rise-up',
          durationScale: 0.94,
        },
      };

    case 11:
      return {
        stage: {
          name: 'lens-synthesis',
          duration: 0.58,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.03, zIndex: 2 },
            animate: { opacity: 1, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'editorial',
          headlineStyle: 'glide-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.07,
          mediaReveal: 'glide-right',
          durationScale: 0.92,
        },
      };

    // =========================================================================
    // SECTION 3 (Slides 12–17)
    // =========================================================================
    case 12:
      return {
        stage: {
          name: 'vertical-descent',
          duration: 0.6,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: (d) => ({
            initial: { opacity: 0, y: d * 64, zIndex: 2 },
            animate: { opacity: 1, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'rise-up',
          durationScale: 0.92,
        },
      };

    case 13:
      return {
        stage: {
          name: 'waterfall-step-tilt',
          duration: 0.58,
          ease: CINEMA_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -52, y: -24, zIndex: 2 },
            animate: { opacity: 1, x: 0, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'glide-right',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'zoom-settle',
          durationScale: 0.94,
        },
      };

    case 14:
      return {
        stage: {
          name: 'panoramic-horizon',
          duration: 0.58,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -88, zIndex: 2 },
            animate: { opacity: 1, x: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'type-lift',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.07,
          mediaReveal: 'glide-right',
          durationScale: 0.92,
        },
      };

    case 15:
      return {
        stage: {
          name: 'dual-wing-split',
          duration: 0.58,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * 60, scale: 0.985, zIndex: 2 },
            animate: { opacity: 1, x: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'center-expand',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.055,
          mediaReveal: 'glide-left',
          durationScale: 0.92,
        },
      };

    case 16:
      return {
        stage: {
          name: 'geospatial-wipe',
          duration: 0.58,
          ease: CINEMA_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -72, scale: 0.985, zIndex: 2 },
            animate: { opacity: 1, x: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'glide-right',
          lineOrigin: 'right center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'scale-center',
          durationScale: 0.92,
        },
      };

    case 17:
      return {
        stage: {
          name: 'triad-equilibrium',
          duration: 0.6,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.96, zIndex: 2 },
            animate: { opacity: 1, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'methodology',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'from-left',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'zoom-settle',
          durationScale: 0.94,
        },
      };

    // =========================================================================
    // SECTION 4 (Slides 18–24)
    // =========================================================================
    case 18:
      return {
        stage: {
          name: 'blueprint-unroll',
          duration: 0.6,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -82, scale: 0.985, zIndex: 2 },
            animate: { opacity: 1, x: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'glide-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'glide-right',
          durationScale: 0.92,
        },
      };

    case 19:
      return {
        stage: {
          name: 'perspective-plane-tilt',
          duration: 0.58,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, y: 24, scale: 0.98, zIndex: 2 },
            animate: { opacity: 1, y: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.055,
          mediaReveal: 'rise-up',
          durationScale: 0.92,
        },
      };

    case 20:
      return {
        stage: {
          name: 'matrix-diagonal-wave',
          duration: 0.56,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -68, y: 16, zIndex: 2 },
            animate: { opacity: 1, x: 0, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'type-lift',
          lineOrigin: 'right center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'start',
          staggerStep: 0.042,
          mediaReveal: 'zoom-settle',
          durationScale: 0.88,
        },
      };

    case 21:
      return {
        stage: {
          name: 'shutter-spine-reveal',
          duration: 0.58,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, y: d * 48, scale: 0.99, zIndex: 2 },
            animate: { opacity: 1, y: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.048,
          mediaReveal: 'glide-left',
          durationScale: 0.9,
        },
      };

    case 22:
      return {
        stage: {
          name: 'lattice-depth-settle',
          duration: 0.58,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.035, zIndex: 2 },
            animate: { opacity: 1, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'scale-settle',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'edges',
          staggerStep: 0.045,
          mediaReveal: 'zoom-settle',
          durationScale: 0.9,
        },
      };

    case 23:
      return {
        stage: {
          name: 'shelf-elevator-stack',
          duration: 0.56,
          ease: KEYNOTE_EASE,
          getVariants: (d) => ({
            initial: { opacity: 0, y: d * -58, zIndex: 2 },
            animate: { opacity: 1, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'glide-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.055,
          mediaReveal: 'glide-right',
          durationScale: 0.92,
        },
      };

    case 24:
      return {
        stage: {
          name: 'radial-signal-iris',
          duration: 0.6,
          ease: CINEMA_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.96, zIndex: 2 },
            animate: { opacity: 1, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'technical',
          headlineStyle: 'center-expand',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.06,
          mediaReveal: 'scale-center',
          durationScale: 0.94,
        },
      };

    // =========================================================================
    // SECTION 5 (Slides 25–30)
    // =========================================================================
    case 25:
      return {
        stage: {
          name: 'strata-3d-lift',
          duration: 0.62,
          ease: KEYNOTE_EASE,
          goldBeam: 'vertical',
          getVariants: () => ({
            initial: { opacity: 0, y: 64, scale: 0.98, zIndex: 2 },
            animate: { opacity: 1, y: 0, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'rise-up',
          durationScale: 0.95,
        },
      };

    case 26:
      return {
        stage: {
          name: 'center-out-octagon',
          duration: 0.58,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.96, y: 12, zIndex: 2 },
            animate: { opacity: 1, scale: 1, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'type-lift',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.05,
          mediaReveal: 'scale-center',
          durationScale: 0.92,
        },
      };

    case 27:
      return {
        stage: {
          name: 'stream-flow-pan',
          duration: 0.58,
          ease: KEYNOTE_EASE,
          goldBeam: 'rtl',
          getVariants: (d) => ({
            initial: { opacity: 0, x: d * -88, zIndex: 2 },
            animate: { opacity: 1, x: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'glide-right',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.065,
          mediaReveal: 'glide-right',
          durationScale: 0.94,
        },
      };

    case 28:
      return {
        stage: {
          name: 'packet-trace-morph',
          duration: 0.6,
          ease: CINEMA_EASE,
          getVariants: () => ({
            initial: { opacity: 0, scale: 0.965, y: 14, zIndex: 2 },
            animate: { opacity: 1, scale: 1, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'lift-up',
          lineOrigin: 'right center',
          cardDirection: 'from-right',
          cardStaggerFrom: 'start',
          staggerStep: 0.06,
          mediaReveal: 'zoom-settle',
          durationScale: 0.96,
        },
      };

    case 29:
      return {
        stage: {
          name: 'monumental-depth-zoom',
          duration: 0.62,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.04, zIndex: 2 },
            animate: { opacity: 1, scale: 1, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'center-expand',
          lineOrigin: 'center center',
          cardDirection: 'up',
          cardStaggerFrom: 'start',
          staggerStep: 0.075,
          mediaReveal: 'rise-up',
          durationScale: 0.95,
        },
      };

    case 30:
    default:
      return {
        stage: {
          name: 'grand-finale-pullback',
          duration: 0.66,
          ease: KEYNOTE_EASE,
          goldBeam: 'center',
          getVariants: () => ({
            initial: { opacity: 0, scale: 1.04, y: 10, zIndex: 2 },
            animate: { opacity: 1, scale: 1, y: 0, zIndex: 2 },
            exit: { ...STATIONARY_EXIT },
          }),
        },
        internal: {
          sectionTheme: 'dataflow',
          headlineStyle: 'lift-up',
          lineOrigin: 'center center',
          cardDirection: 'scale-pop',
          cardStaggerFrom: 'center',
          staggerStep: 0.07,
          mediaReveal: 'scale-center',
          durationScale: 1.0,
        },
      };
  }
}
