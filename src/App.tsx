/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { PresentationHUD } from './components/PresentationHUD';
import { PresenterMode } from './components/PresenterMode';
import { SlideStage } from './components/SlideStage';
import { PresentationProvider, usePresentation } from './context/PresentationContext';

// Lazy-load non-critical authoring, overview, and on-demand print views so live presentation uses minimal DOM & memory
const AssetStudio = lazy(() =>
  import('./components/AssetStudio').then((m) => ({ default: m.AssetStudio }))
);
const SlideOverviewDrawer = lazy(() =>
  import('./components/SlideOverviewDrawer').then((m) => ({
    default: m.SlideOverviewDrawer,
  }))
);
const PrintDeckView = lazy(() =>
  import('./components/PrintDeckView').then((m) => ({
    default: m.PrintDeckView,
  }))
);

const PresentationEngine: React.FC = () => {
  const {
    mode,
    slides,
    overviewOpen,
    setOverviewOpen,
    setSpeakerMode,
    goToSlide,
    nextSlide,
    prevSlide,
    toast,
  } = usePresentation();

  const isStandalonePresenter = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('presenter') === '1';
  }, []);

  // Controls hidden by default during presentation; appear on mouse move, touch, or Escape
  const [hudVisible, setHudVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [printDeckMounted, setPrintDeckMounted] = useState(false);
  const hideTimerRef = useRef<number | null>(null);

  const revealHud = useCallback(() => {
    setHudVisible(true);
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setHudVisible(false);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  // Mount the 30-slide PrintDeckView strictly on demand when printing, never during active playback
  useEffect(() => {
    const onBeforePrint = () => setPrintDeckMounted(true);
    const onAfterPrint = () => setPrintDeckMounted(false);
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, []);

  const handlePreparePrint = useCallback(() => {
    setPrintDeckMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (mode !== 'presentation') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isInput) return;

      if (e.key === 'Escape') {
        if (overviewOpen) {
          setOverviewOpen(false);
        } else if (!isStandalonePresenter) {
          setHudVisible((v) => !v);
        }
        return;
      }

      if (overviewOpen) return;

      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          nextSlide();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          prevSlide();
          break;
        case ' ':
          e.preventDefault();
          nextSlide();
          break;
        case 'Enter':
          if (!target || target.tagName !== 'BUTTON') {
            e.preventDefault();
            nextSlide();
          }
          break;
        case 'Home':
          e.preventDefault();
          goToSlide(0);
          break;
        case 'End':
          e.preventDefault();
          goToSlide(slides.length - 1);
          break;
        case 'f':
        case 'F':
          if (!isStandalonePresenter) {
            e.preventDefault();
            toggleFullscreen();
          }
          break;
        case 'n':
        case 'N':
          if (!isStandalonePresenter) {
            e.preventDefault();
            setSpeakerMode((v) => !v);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    mode,
    overviewOpen,
    isStandalonePresenter,
    setOverviewOpen,
    nextSlide,
    prevSlide,
    goToSlide,
    slides.length,
    toggleFullscreen,
    setSpeakerMode,
  ]);

  if (isStandalonePresenter) {
    return <PresenterMode standalone />;
  }

  return (
    <div className="relative h-full w-full select-none bg-pearl">
      {mode === 'studio' ? (
        <Suspense
          fallback={
            <div className="flex h-screen items-center justify-center bg-pearl text-sm text-muted">
              جاري فتح استوديو العرض...
            </div>
          }
        >
          <AssetStudio />
        </Suspense>
      ) : (
        <>
          <div
            onMouseMove={revealHud}
            onTouchStart={revealHud}
            className="no-print relative flex h-screen w-screen overflow-hidden bg-ivory"
          >
            <div className="relative h-full flex-1 overflow-hidden">
              <SlideStage onUserActivity={revealHud} />
              <PresentationHUD
                visible={hudVisible || overviewOpen}
                isFullscreen={isFullscreen}
                onToggleFullscreen={toggleFullscreen}
              />
            </div>
            <PresenterMode />
            <Suspense fallback={null}>
              <SlideOverviewDrawer onPreparePrint={handlePreparePrint} />
            </Suspense>
          </div>
          {printDeckMounted && (
            <Suspense fallback={null}>
              <PrintDeckView />
            </Suspense>
          )}
        </>
      )}

      {/* Global Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-6 left-6 z-[60] flex items-center gap-2.5 border border-gold bg-white px-4 py-3 text-xs font-medium text-charcoal shadow-lg"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="h-4 w-4 text-emerald" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          {toast.type === 'info' && <Info className="h-4 w-4 text-gold" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <PresentationProvider>
      <PresentationEngine />
    </PresentationProvider>
  );
}
