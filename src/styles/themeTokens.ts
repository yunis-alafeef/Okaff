export type SlideSurfaceMode = 'emerald-hero' | 'emerald-split' | 'ivory-editorial';

/**
 * Centralized Emerald Luxury Design Tokens
 * Strict alignment with:
 * - Emerald Green: #123C35
 * - Deep Teal:     #286457
 * - Warm Ivory:    #F7F5EF
 * - Premium Bronze:#B58B55
 * - Charcoal:      #252B29
 * - Pure White:    #FFFFFF
 * - Soft Gray:     #EAEAE5
 */
export const EMERALD_TOKENS = {
  emerald: '#123C35',
  emeraldDeep: '#0D2C27',
  emeraldElevated: '#174840',
  teal: '#286457',
  ivory: '#F7F5EF',
  bronze: '#B58B55',
  bronzeSoft: '#D5BA95',
  charcoal: '#252B29',
  mutedText: '#555E5B',
  mutedLight: '#C8D6D2',
  white: '#FFFFFF',
  softGray: '#EAEAE5',
  borderSubtle: '#DCDAD3',
  emeraldHairline: 'rgba(247, 245, 239, 0.16)',
  bronzeHairline: 'rgba(181, 139, 85, 0.45)',
} as const;

/**
 * Visual surface orchestration across all 30 slides:
 * - Pivotal keynote moments & chapter anchors -> Dark Emerald ('emerald-hero')
 * - Contrast & comparative shifts -> Split Emerald + Ivory ('emerald-split')
 * - Core academic & analytical content -> Warm Ivory + Pure White ('ivory-editorial')
 */
const EMERALD_HERO_SLIDES = new Set<number>([1, 6, 18, 25, 30]);
const EMERALD_SPLIT_SLIDES = new Set<number>([2, 4, 12, 15, 16, 24, 28]);

export function getSlideSurfaceMode(slideId: number): SlideSurfaceMode {
  if (EMERALD_HERO_SLIDES.has(slideId)) return 'emerald-hero';
  if (EMERALD_SPLIT_SLIDES.has(slideId)) return 'emerald-split';
  return 'ivory-editorial';
}

export interface DiagramThemePalette {
  nodeFill: string;
  coreFill: string;
  nodeStroke: string;
  coreStroke: string;
  titleColor: string;
  subColor: string;
  accentColor: string;
  lineMuted: string;
  lineActive: string;
}

export function getDiagramPalette(dark: boolean): DiagramThemePalette {
  if (dark) {
    return {
      nodeFill: EMERALD_TOKENS.emeraldElevated,
      coreFill: EMERALD_TOKENS.emeraldDeep,
      nodeStroke: EMERALD_TOKENS.teal,
      coreStroke: EMERALD_TOKENS.bronze,
      titleColor: EMERALD_TOKENS.ivory,
      subColor: EMERALD_TOKENS.mutedLight,
      accentColor: EMERALD_TOKENS.bronze,
      lineMuted: EMERALD_TOKENS.teal,
      lineActive: EMERALD_TOKENS.bronze,
    };
  }
  return {
    nodeFill: EMERALD_TOKENS.white,
    coreFill: EMERALD_TOKENS.ivory,
    nodeStroke: EMERALD_TOKENS.softGray,
    coreStroke: EMERALD_TOKENS.emerald,
    titleColor: EMERALD_TOKENS.charcoal,
    subColor: EMERALD_TOKENS.mutedText,
    accentColor: EMERALD_TOKENS.bronze,
    lineMuted: EMERALD_TOKENS.teal,
    lineActive: EMERALD_TOKENS.bronze,
  };
}
