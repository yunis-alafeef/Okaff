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
  ensureSlideReady,
  preloadSlideAssets,
  scheduleIdlePreload,
} from '../lib/assetPreloader';
import {
  clearAllStoredAssets,
  clearPresentationOverrides,
  clearPresentationSettings,
  deleteStoredAsset,
  getAllStoredAssets,
  loadPresentationOverrides,
  loadPresentationSettings,
  optimizeAndReadImageFile,
  savePresentationOverrides,
  savePresentationSettings,
  saveStoredAsset,
} from '../lib/assetStorage';
import { playSubtleTransitionChime } from '../lib/soundEffects';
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

type SyncMessage =
  | { type: 'SLIDE_CHANGE'; index: number }
  | { type: 'OVERRIDES_UPDATED'; overrides: PresentationOverrides }
  | { type: 'ASSETS_UPDATED' };

const SYNC_CHANNEL_NAME = 'waqf_ibb_presenter_sync_v1';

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
  soundEnabled: boolean;
  reducedMotion: boolean;
  toast: ToastState | null;
  setMode: (mode: 'presentation' | 'studio', focusSlotId?: string | null) => void;
  setSpeakerMode: React.Dispatch<React.SetStateAction<boolean>>;
  setOverviewOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSound: () => void;
  goToSlide: (index: number) => void;
  nextSlide: () => void;
  prevSlide: () => void;
  goToNextSection: () => void;
  uploadAsset: (slotId: string, file: File) => Promise<void>;
  removeAsset: (slotId: string) => Promise<void>;
  resetAllAssets: () => Promise<void>;
  updateTeamMetadata: (patch: Partial<TeamMetadata>) => void;
  updateSectionOverride: (sectionId: string, patch: SectionOverride) => void;
  updateSlideOverride: (slideId: number, patch: SlideOverride) => void;
  updatePreviousStudy: (studyId: string, patch: Partial<PreviousStudyItem>) => void;
  resetSlideOverride: (slideId: number) => void;
  resetAllOverrides: () => void;
  resetEntirePresentation: () => Promise<void>;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
  getSpeakerNameForSection: (section: StudentSection) => string;
}

const PresentationContext = createContext<PresentationContextValue | null>(null);

export const PresentationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initialSettings = useMemo(() => loadPresentationSettings(), []);

  const [assets, setAssets] = useState<Record<string, StoredAsset>>({});
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [overrides, setOverrides] = useState<PresentationOverrides>(() =>
    loadPresentationOverrides()
  );
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(
    initialSettings.lastSlideIndex
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(
    initialSettings.soundEnabled
  );
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mode, setModeState] = useState<'presentation' | 'studio'>('presentation');
  const [studioFocusSlotId, setStudioFocusSlotId] = useState<string | null>(null);
  const [speakerMode, setSpeakerMode] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const transitionTimerRef = useRef<number | null>(null);
  const transitionSeqRef = useRef<number>(0);
  const currentIndexRef = useRef<number>(currentSlideIndex);
  const toastTimerRef = useRef<number | null>(null);
  const persistTimerRef = useRef<number | null>(null);
  const syncChannelRef = useRef<BroadcastChannel | null>(null);

  currentIndexRef.current = currentSlideIndex;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Load stored assets from IndexedDB without blocking first paint
  useEffect(() => {
    let mounted = true;
    getAllStoredAssets().then((loaded) => {
      if (!mounted) return;
      setAssets(loaded);
      setAssetsLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Eagerly preload & decode current + adjacent slides, then idle-load distant assets
  useEffect(() => {
    if (!assetsLoaded) return;
    const currentNum = currentSlideIndex + 1;
    void preloadSlideAssets(currentNum, assets, ASSET_SLOTS);
    if (currentNum + 1 <= DEFAULT_SLIDES.length) {
      void preloadSlideAssets(currentNum + 1, assets, ASSET_SLOTS);
    }
    if (currentNum - 1 >= 1) {
      void preloadSlideAssets(currentNum - 1, assets, ASSET_SLOTS);
    }
    const cancelIdle = scheduleIdlePreload(
      currentNum,
      DEFAULT_SLIDES.length,
      assets,
      ASSET_SLOTS
    );
    return cancelIdle;
  }, [assets, assetsLoaded, currentSlideIndex]);

  // Cross-window BroadcastChannel sync (for standalone Presenter Mode window)
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    syncChannelRef.current = channel;

    channel.onmessage = (event: MessageEvent<SyncMessage>) => {
      const msg = event.data;
      if (!msg) return;
      if (msg.type === 'SLIDE_CHANGE') {
        setCurrentSlideIndex((prev) => {
          if (prev === msg.index) return prev;
          setDirection(msg.index > prev ? 'next' : 'prev');
          return msg.index;
        });
      } else if (msg.type === 'OVERRIDES_UPDATED') {
        setOverrides(msg.overrides);
      } else if (msg.type === 'ASSETS_UPDATED') {
        getAllStoredAssets().then((loaded) => setAssets(loaded));
      }
    };

    return () => {
      channel.close();
      syncChannelRef.current = null;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (persistTimerRef.current) {
        window.clearTimeout(persistTimerRef.current);
      }
    };
  }, []);

  // Persist last slide and sound preference after transition settles (zero frame-1 I/O)
  useEffect(() => {
    if (persistTimerRef.current) {
      window.clearTimeout(persistTimerRef.current);
    }
    persistTimerRef.current = window.setTimeout(() => {
      savePresentationSettings({
        lastSlideIndex: currentSlideIndex,
        soundEnabled,
      });
    }, 240);
  }, [currentSlideIndex, soundEnabled]);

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

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      showToast(
        'info',
        next ? 'تم تفعيل الصوت الخفيف للانتقالات.' : 'تم كتم صوت الانتقالات (الوضع الصامت).'
      );
      return next;
    });
  }, [showToast]);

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

  /**
   * Cancellation-safe, interruptible slide navigation:
   * - Never drops rapid consecutive clicks
   * - Ensures target slide decoded images/fonts are ready before firing
   * - Supersedes previous transition cleanly via transitionSeqRef
   */
  const goToSlide = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, targetIndex));
      if (clamped === currentIndexRef.current) {
        return;
      }

      const seq = ++transitionSeqRef.current;
      const prevIdx = currentIndexRef.current;
      const nextDir: 'next' | 'prev' = clamped > prevIdx ? 'next' : 'prev';

      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }

      const commitNavigation = () => {
        if (transitionSeqRef.current !== seq) return;
        currentIndexRef.current = clamped;
        setDirection(nextDir);
        setIsTransitioning(true);
        setCurrentSlideIndex(clamped);

        if (soundEnabled) {
          playSubtleTransitionChime();
        }

        syncChannelRef.current?.postMessage({
          type: 'SLIDE_CHANGE',
          index: clamped,
        } satisfies SyncMessage);

        const settleMs = reducedMotion ? 80 : 420;
        transitionTimerRef.current = window.setTimeout(() => {
          if (transitionSeqRef.current === seq) {
            setIsTransitioning(false);
          }
        }, settleMs);
      };

      const targetAssets = slides[clamped]
        ? Object.keys(assets).length > 0
        : false;

      if (!targetAssets) {
        commitNavigation();
      } else {
        void ensureSlideReady(clamped + 1, assets, ASSET_SLOTS).then(commitNavigation);
      }
    },
    [assets, reducedMotion, slides, soundEnabled]
  );

  const nextSlide = useCallback(() => {
    goToSlide(currentIndexRef.current + 1);
  }, [goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(currentIndexRef.current - 1);
  }, [goToSlide]);

  const goToNextSection = useCallback(() => {
    const currentSlide = slides[currentIndexRef.current];
    const secIdx = sections.findIndex((s) => s.id === currentSlide.sectionId);
    if (secIdx >= 0 && secIdx < sections.length - 1) {
      goToSlide(sections[secIdx + 1].slideRange[0] - 1);
    }
  }, [goToSlide, sections, slides]);

  const uploadAsset = useCallback(
    async (slotId: string, file: File) => {
      try {
        const asset = await optimizeAndReadImageFile(file, slotId);
        await saveStoredAsset(asset);
        setAssets((prev) => ({ ...prev, [slotId]: asset }));
        syncChannelRef.current?.postMessage({ type: 'ASSETS_UPDATED' } satisfies SyncMessage);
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
        syncChannelRef.current?.postMessage({ type: 'ASSETS_UPDATED' } satisfies SyncMessage);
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
      syncChannelRef.current?.postMessage({ type: 'ASSETS_UPDATED' } satisfies SyncMessage);
      showToast('info', 'تمت إعادة تعيين جميع الصور إلى الإطارات الافتراضية.');
    } catch {
      showToast('error', 'تعذر مسح الصور المحفوظة.');
    }
  }, [showToast]);

  const persistOverrides = useCallback((next: PresentationOverrides) => {
    setOverrides(next);
    savePresentationOverrides(next);
    syncChannelRef.current?.postMessage({
      type: 'OVERRIDES_UPDATED',
      overrides: next,
    } satisfies SyncMessage);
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
    const empty: PresentationOverrides = { team: {}, sections: {}, slides: {}, studies: {} };
    setOverrides(empty);
    syncChannelRef.current?.postMessage({
      type: 'OVERRIDES_UPDATED',
      overrides: empty,
    } satisfies SyncMessage);
    showToast('info', 'تمت استعادة كافة النصوص والبيانات الافتراضية للعرض.');
  }, [showToast]);

  const resetEntirePresentation = useCallback(async () => {
    await clearAllStoredAssets();
    clearPresentationOverrides();
    clearPresentationSettings();
    const empty: PresentationOverrides = { team: {}, sections: {}, slides: {}, studies: {} };
    setAssets({});
    setOverrides(empty);
    setSoundEnabled(false);
    currentIndexRef.current = 0;
    setCurrentSlideIndex(0);
    syncChannelRef.current?.postMessage({ type: 'ASSETS_UPDATED' } satisfies SyncMessage);
    syncChannelRef.current?.postMessage({
      type: 'OVERRIDES_UPDATED',
      overrides: empty,
    } satisfies SyncMessage);
    syncChannelRef.current?.postMessage({
      type: 'SLIDE_CHANGE',
      index: 0,
    } satisfies SyncMessage);
    showToast('success', 'تمت إعادة ضبط العرض بالكامل إلى الإعدادات الافتراضية.');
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
    soundEnabled,
    reducedMotion,
    toast,
    setMode,
    setSpeakerMode,
    setOverviewOpen,
    toggleSound,
    goToSlide,
    nextSlide,
    prevSlide,
    goToNextSection,
    uploadAsset,
    removeAsset,
    resetAllAssets,
    updateTeamMetadata,
    updateSectionOverride,
    updateSlideOverride,
    updatePreviousStudy,
    resetSlideOverride,
    resetAllOverrides,
    resetEntirePresentation,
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
