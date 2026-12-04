export type TransitionType =
  | 'cinematic-zoom'
  | 'smooth-morph'
  | 'directional-slide'
  | 'mask-reveal'
  | 'split-screen'
  | 'image-expansion'
  | 'layered-parallax'
  | 'circular-reveal'
  | 'horizontal-scene'
  | 'vertical-scene'
  | 'shared-element'
  | 'svg-morph';

export type AssetCategory = 'identity' | 'academic' | 'studies';

export interface AssetSlotDefinition {
  id: string;
  category: AssetCategory;
  name: string;
  description: string;
  placeholderPrompt: string;
  slideNumbers: number[];
  aspectHint: 'square' | 'landscape' | 'portrait' | 'wide';
}

export interface StoredAsset {
  slotId: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  updatedAt: number;
}

export interface TeamMetadata {
  projectTitle: string;
  projectSubtitle: string;
  university: string;
  college: string;
  department: string;
  academicYear: string;
  supervisorName: string;
  student1Name: string;
  student2Name: string;
  student3Name: string;
  student4Name: string;
  student5Name: string;
}

export interface PreviousStudyItem {
  id: string;
  slotId: string;
  title: string;
  idea: string;
  benefit: string;
}

export interface StudentSection {
  id: string;
  speakerNumber: 1 | 2 | 3 | 4 | 5;
  defaultStudentLabel: string;
  title: string;
  subtitle: string;
  slideRange: [number, number];
  durationMinutes: number;
  transitionSignature: string;
}

export interface SlideHighlightItem {
  label: string;
  value: string;
  detail?: string;
}

export type DiagramKind =
  | 'scattered-to-unified'
  | 'digital-waqf-hub'
  | 'waqf-parties'
  | 'waterfall-path'
  | 'feasibility-triad'
  | 'analysis-funnel'
  | 'user-platform-interaction'
  | 'conceptual-platform-map'
  | 'core-processes-map'
  | 'general-dfd'
  | 'hypothetical-dfd'
  | 'three-chapters-link'
  | 'closing-convergence';

export interface SlideContent {
  id: number;
  sectionId: string;
  kicker: string;
  title: string;
  subtitle: string;
  summary: string;
  points: string[];
  secondaryPoints?: string[];
  highlights?: SlideHighlightItem[];
  quoteOrCallout?: string;
  isHypotheticalCase?: boolean;
  hypotheticalNote?: string;
  storyStageIndex?: number;
  transitionType: TransitionType;
  layoutVariant: number;
  primaryAssetSlotId?: string;
  secondaryAssetSlotIds?: string[];
  diagramKind?: DiagramKind;
  speakerNotes: string;
}

export interface SlideOverride {
  title?: string;
  subtitle?: string;
  kicker?: string;
  summary?: string;
  points?: string[];
  secondaryPoints?: string[];
  quoteOrCallout?: string;
  speakerNotes?: string;
}

export interface SectionOverride {
  title?: string;
  subtitle?: string;
}

export interface PresentationOverrides {
  team: Partial<TeamMetadata>;
  sections: Record<string, SectionOverride>;
  slides: Record<number, SlideOverride>;
  studies?: Record<string, Partial<PreviousStudyItem>>;
}
