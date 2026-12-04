import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ASSET_SLOTS,
  DEFAULT_PREVIOUS_STUDIES,
  DEFAULT_SECTIONS,
  DEFAULT_SLIDES,
  DEFAULT_TEAM_METADATA,
} from '../data/defaultPresentation';
import {
  clearAllStoredAssets,
  clearPresentationOverrides,
  deleteStoredAsset,
  getAllStoredAssets,
  loadPresentationOverrides,
  optimizeAndReadImageFile,
  savePresentationOverrides,
  saveStoredAsset,
} from '../lib/assetStorage';
import {
  AssetSlotDefinition,
  PresentationOverrides,
  PreviousStudyItem,
  SectionOverride,
  SlideContent,
  SlideOverride,
  StoredAsset,
  StudentSection,
  TeamMetadata,
} from '../types/presentation';

interface ToastState {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface PresentationContextValue {
  team: TeamMetadata;
  sections: StudentSection[];
  slides: SlideContent[];
  previousStudies: PreviousStudyItem[];
  assetSlots: AssetSlotDefinition[];
  assets: Record<string, StoredAsset>;
  assetsLoaded: boolean;
  currentSlideIndex: number;
  direction: 'next' | 'prev';
  isTransitioning: boolean;
  mode: 'presentation' | 'studio';
  studioFocusSlotId: string | null;
  speakerMode: boolean;
  overviewOpen: boolean;
  reducedMotion: boolean;
  toast: ToastState | null;
  setMode: (mode: 'presentation' | 'studio', focusSlotId?: string | null) => void;
  setSpeakerMode: React.Dispatch<React.SetStateAction<boolean>>;
  setOverviewOpen: React.Dispatch<React.SetStateAction<boolean>>;
  goToSlide: (index: number) => void;
  nextSlide: () => void;
  prevSlide: () => void;
  uploadAsset: (slotId: string, file: File) => Promise<void>;
  removeAsset: (slotId: string) => Promise<void>;
  resetAllAssets: () => Promise<void>;
  updateTeamMetadata: (patch: Partial<TeamMetadata>) => void;
  updateSectionOverride: (sectionId: string, patch: SectionOverride) => void;
  updateSlideOverride: (slideId: number, patch: SlideOverride) => void;
  updatePreviousStudy: (studyId: string, patch: Partial<PreviousStudyItem>) => void;
  resetSlideOverride: (slideId: number) => void;
  resetAllOverrides: () => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
  getSpeakerNameForSection: (section: StudentSection) => string;
}

const PresentationContext = createContext<PresentationContextValue | null>(null);

export const PresentationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [assets, setAssets] = useState<Record<string, StoredAsset>>({});
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [overrides, setOverrides] = useState<PresentationOverrides>(() =>
    loadPresentationOverrides()
  );
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mode, setModeState] = useState<'presentation' | 'studio'>('presentation');
  const [studioFocusSlotId, setStudioFocusSlotId] = useState<string | null>(null);
  const [speakerMode, setSpeakerMode] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const transitionLockTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    let mounted = true;
    getAllStoredAssets().then((loaded) => {
      if (mounted) {
        setAssets(loaded);
        setAssetsLoaded(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (transitionLockTimerRef.current) {
        window.clearTimeout(transitionLockTimerRef.current);
      }
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback(
    (type: 'success' | 'error' | 'info', message: string) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), type, message });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    []
  );

  const setMode = useCallback(
    (nextMode: 'presentation' | 'studio', focusSlotId: string | null = null) => {
      setModeState(nextMode);
      setStudioFocusSlotId(focusSlotId);
      if (nextMode === 'studio') {
        setOverviewOpen(false);
      }
    },
    []
  );

  const team = useMemo<TeamMetadata>(
    () => ({
      ...DEFAULT_TEAM_METADATA,
      ...overrides.team,
    }),
    [overrides.team]
  );

  const sections = useMemo<StudentSection[]>(
    () =>
      DEFAULT_SECTIONS.map((sec) => ({
        ...sec,
        ...(overrides.sections[sec.id] ?? {}),
      })),
    [overrides.sections]
  );

  const slides = useMemo<SlideContent[]>(
    () =>
      DEFAULT_SLIDES.map((slide) => {
        const patch = overrides.slides[slide.id];
        if (!patch) return slide;
        return {
          ...slide,
          ...patch,
          points: patch.points ?? slide.points,
          secondaryPoints: patch.secondaryPoints ?? slide.secondaryPoints,
        };
      }),
    [overrides.slides]
  );

  const previousStudies = useMemo<PreviousStudyItem[]>(
    () =>
      DEFAULT_PREVIOUS_STUDIES.map((st) => ({
        ...st,
        ...(overrides.studies?.[st.id] ?? {}),
      })),
    [overrides.studies]
  );

  const goToSlide = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, targetIndex));
      if (clamped === currentSlideIndex || isTransitioning) {
        return;
      }
      setDirection(clamped > currentSlideIndex ? 'next' : 'prev');
      setIsTransitioning(true);
      setCurrentSlideIndex(clamped);

      if (transitionLockTimerRef.current) {
        window.clearTimeout(transitionLockTimerRef.current);
      }
      const lockMs = reducedMotion ? 80 : 520;
      transitionLockTimerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, lockMs);
    },
    [currentSlideIndex, isTransitioning, reducedMotion, slides.length]
  );

  const nextSlide = useCallback(() => {
    goToSlide(currentSlideIndex + 1);
  }, [currentSlideIndex, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(currentSlideIndex - 1);
  }, [currentSlideIndex, goToSlide]);

  const uploadAsset = useCallback(
    async (slotId: string, file: File) => {
      try {
        const asset = await optimizeAndReadImageFile(file, slotId);
        await saveStoredAsset(asset);
        setAssets((prev) => ({ ...prev, [slotId]: asset }));
        showToast('success', 'تم رفع الصورة وحفظها بنجاح في الذاكرة المحلية.');
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'حدث خطأ أثناء معالجة الصورة.';
        showToast('error', message);
        throw err;
      }
    },
    [showToast]
  );

  const removeAsset = useCallback(
    async (slotId: string) => {
      try {
        await deleteStoredAsset(slotId);
        setAssets((prev) => {
          const copy = { ...prev };
          delete copy[slotId];
          return copy;
        });
        showToast('info', 'تمت إعادة العنصر إلى الإطار الافتراضي بنجاح.');
      } catch {
        showToast('error', 'تعذر حذف الصورة من التخزين المحلي.');
      }
    },
    [showToast]
  );

  const resetAllAssets = useCallback(async () => {
    try {
      await clearAllStoredAssets();
      setAssets({});
      showToast('info', 'تمت إعادة تعيين جميع الصور إلى الإطارات الافتراضية.');
    } catch {
      showToast('error', 'تعذر مسح الصور المحفوظة.');
    }
  }, [showToast]);

  const persistOverrides = useCallback((next: PresentationOverrides) => {
    setOverrides(next);
    savePresentationOverrides(next);
  }, []);

  const updateTeamMetadata = useCallback(
    (patch: Partial<TeamMetadata>) => {
      const next: PresentationOverrides = {
        ...overrides,
        team: { ...overrides.team, ...patch },
      };
      persistOverrides(next);
    },
    [overrides, persistOverrides]
  );

  const updateSectionOverride = useCallback(
    (sectionId: string, patch: SectionOverride) => {
      const next: PresentationOverrides = {
        ...overrides,
        sections: {
          ...overrides.sections,
          [sectionId]: {
            ...(overrides.sections[sectionId] ?? {}),
            ...patch,
          },
        },
      };
      persistOverrides(next);
    },
    [overrides, persistOverrides]
  );

  const updateSlideOverride = useCallback(
    (slideId: number, patch: SlideOverride) => {
      const next: PresentationOverrides = {
        ...overrides,
        slides: {
          ...overrides.slides,
          [slideId]: {
            ...(overrides.slides[slideId] ?? {}),
            ...patch,
          },
        },
      };
      persistOverrides(next);
    },
    [overrides, persistOverrides]
  );

  const updatePreviousStudy = useCallback(
    (studyId: string, patch: Partial<PreviousStudyItem>) => {
      const next: PresentationOverrides = {
        ...overrides,
        studies: {
          ...(overrides.studies ?? {}),
          [studyId]: {
            ...(overrides.studies?.[studyId] ?? {}),
            ...patch,
          },
        },
      };
      persistOverrides(next);
    },
    [overrides, persistOverrides]
  );

  const resetSlideOverride = useCallback(
    (slideId: number) => {
      const slidesCopy = { ...overrides.slides };
      delete slidesCopy[slideId];
      persistOverrides({ ...overrides, slides: slidesCopy });
      showToast('info', `تمت استعادة النص الافتراضي للشريحة ${slideId}.`);
    },
    [overrides, persistOverrides, showToast]
  );

  const resetAllOverrides = useCallback(() => {
    clearPresentationOverrides();
    setOverrides({ team: {}, sections: {}, slides: {}, studies: {} });
    showToast('info', 'تمت استعادة كافة النصوص والبيانات الافتراضية للعرض.');
  }, [showToast]);

  const getSpeakerNameForSection = useCallback(
    (section: StudentSection) => {
      switch (section.speakerNumber) {
        case 1:
          return team.student1Name;
        case 2:
          return team.student2Name;
        case 3:
          return team.student3Name;
        case 4:
          return team.student4Name;
        case 5:
          return team.student5Name;
      }
    },
    [team]
  );

  const value: PresentationContextValue = {
    team,
    sections,
    slides,
    previousStudies,
    assetSlots: ASSET_SLOTS,
    assets,
    assetsLoaded,
    currentSlideIndex,
    direction,
    isTransitioning,
    mode,
    studioFocusSlotId,
    speakerMode,
    overviewOpen,
    reducedMotion,
    toast,
    setMode,
    setSpeakerMode,
    setOverviewOpen,
    goToSlide,
    nextSlide,
    prevSlide,
    uploadAsset,
    removeAsset,
    resetAllAssets,
    updateTeamMetadata,
    updateSectionOverride,
    updateSlideOverride,
    updatePreviousStudy,
    resetSlideOverride,
    resetAllOverrides,
    showToast,
    getSpeakerNameForSection,
  };

  return (
    <PresentationContext.Provider value={value}>
      {children}
    </PresentationContext.Provider>
  );
};

export function usePresentation(): PresentationContextValue {
  const ctx = useContext(PresentationContext);
  if (!ctx) {
    throw new Error('usePresentation must be used inside PresentationProvider');
  }
  return ctx;
}
