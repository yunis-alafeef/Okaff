export type SlideSurfaceMode = 'royal-hero' | 'sage-feature' | 'pearl-editorial';

/**
 * Centralized Emerald Luxury Design System Tokens
 * - Royal Emerald:  #073B32 (Hero scenes, cover, section dividers, grand closing)
 * - Emerald Green:  #14594B (Headings, primary structural accents, active CTAs)
 * - Sage Green:     #A7B9A8 (Secondary accents, highlighted cards, diagram strokes/fills)
 * - Champagne Gold: #C6A66B (Large numbers, hairline dividers, fine geometric accents)
 * - Pearl White:    #FAFAF6 (Primary light canvas)
 * - Soft Ivory:     #F0F0E7 (Secondary neutral track/panel fill)
 * - Charcoal Green: #1E2925 (Primary dark ink)
 */
export const EMERALD_TOKENS = {
  royalEmerald: '#073B32',
  royalElevated: '#0C483D',
  emeraldGreen: '#14594B',
  sageGreen: '#A7B9A8',
  sageTint: '#EBF0EB',
  champagneGold: '#C6A66B',
  champagneSoft: '#E5D4B3',
  pearlWhite: '#FAFAF6',
  softIvory: '#F0F0E7',
  charcoalGreen: '#1E2925',
  mutedGreen: '#42534D',
  mutedLight: '#C9D7CF',
  white: '#FFFFFF',
  hairline: '#D4DFD5',
  sageHairline: 'rgba(167, 185, 168, 0.45)',
  goldHairline: 'rgba(198, 166, 107, 0.48)',
} as const;

const ROYAL_HERO_SLIDES = new Set<number>([1, 6, 18, 25, 30]);
const SAGE_FEATURE_SLIDES = new Set<number>([2, 4, 8, 10, 12, 15, 16, 20, 24, 28]);

export function getSlideSurfaceMode(slideId: number): SlideSurfaceMode {
  if (ROYAL_HERO_SLIDES.has(slideId)) return 'royal-hero';
  if (SAGE_FEATURE_SLIDES.has(slideId)) return 'sage-feature';
  return 'pearl-editorial';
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
  sageFill: string;
}

export function getDiagramPalette(dark: boolean): DiagramThemePalette {
  if (dark) {
    return {
      nodeFill: EMERALD_TOKENS.royalElevated,
      coreFill: EMERALD_TOKENS.royalEmerald,
      nodeStroke: EMERALD_TOKENS.sageGreen,
      coreStroke: EMERALD_TOKENS.champagneGold,
      titleColor: EMERALD_TOKENS.pearlWhite,
      subColor: EMERALD_TOKENS.mutedLight,
      accentColor: EMERALD_TOKENS.champagneGold,
      lineMuted: EMERALD_TOKENS.sageGreen,
      lineActive: EMERALD_TOKENS.champagneGold,
      sageFill: EMERALD_TOKENS.emeraldGreen,
    };
  }
  return {
    nodeFill: EMERALD_TOKENS.white,
    coreFill: EMERALD_TOKENS.emeraldGreen,
    nodeStroke: EMERALD_TOKENS.hairline,
    coreStroke: EMERALD_TOKENS.champagneGold,
    titleColor: EMERALD_TOKENS.charcoalGreen,
    subColor: EMERALD_TOKENS.mutedGreen,
    accentColor: EMERALD_TOKENS.champagneGold,
    lineMuted: EMERALD_TOKENS.sageGreen,
    lineActive: EMERALD_TOKENS.champagneGold,
    sageFill: EMERALD_TOKENS.sageTint,
  };
}
