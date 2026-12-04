import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Mic,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { PWAInstallButton } from './PWAInstallButton';

interface PresentationHUDProps {
  visible: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const PresentationHUD: React.FC<PresentationHUDProps> = ({
  visible,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const {
    slides,
    sections,
    currentSlideIndex,
    nextSlide,
    prevSlide,
    goToSlide,
    setOverviewOpen,
    speakerMode,
    setSpeakerMode,
    setMode,
    soundEnabled,
    toggleSound,
    getSpeakerNameForSection,
  } = usePresentation();

  const currentSlide = slides[currentSlideIndex];
  const currentSection =
    sections.find((s) => s.id === currentSlide.sectionId) ?? sections[0];
  const speakerName = getSpeakerNameForSection(currentSection);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-40 flex flex-col justify-between transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Top Minimal Control Bar (zero backdrop-blur for 60fps smoothness) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          className={`pointer-events-auto flex items-center gap-2.5 border border-hairline bg-white px-3.5 py-2 shadow-sm ${
            visible ? '' : 'pointer-events-none'
          }`}
        >
          <span className="font-display text-xs font-bold text-gold tabular-nums">
            {currentSection.defaultStudentLabel}
          </span>
          <span className="text-hairline">·</span>
          <span className="text-xs font-semibold text-emerald">{speakerName}</span>
          <span className="hidden md:inline text-hairline">·</span>
          <span className="hidden md:inline text-xs text-muted">
            {currentSection.title}
          </span>
        </div>

        <div
          className={`pointer-events-auto flex items-center gap-1 border border-hairline bg-white p-1 shadow-sm ${
            visible ? '' : 'pointer-events-none'
          }`}
        >
          <PWAInstallButton compact />

          <button
            type="button"
            onClick={() => setOverviewOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-pearl hover:text-emerald"
            title="معاينة كافة الشرائح (Grid)"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>الشرائح</span>
          </button>

          <a
            href="?presenter=1"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-pearl hover:text-emerald"
            title="فتح شاشة المتحدث في نافذة منفصلة"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>نافذة المتحدث</span>
          </a>

          <button
            type="button"
            onClick={() => setSpeakerMode((v) => !v)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors ${
              speakerMode
                ? 'border border-gold bg-royal text-pearl'
                : 'text-charcoal hover:bg-pearl hover:text-emerald'
            }`}
            title="وضع المتحدث الجانبي للمراجعة (N)"
          >
            <Mic className="h-3.5 w-3.5" />
            <span className="hidden xs:inline sm:inline">المتحدث</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('studio')}
            className="inline-flex min-h-[36px] items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-pearl hover:text-emerald"
            title="استوديو إدارة المحتوى والصور"
          >
            <FolderKanban className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">استوديو العرض</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex min-h-[36px] items-center justify-center px-2.5 py-1.5 text-xs text-muted transition-colors hover:text-emerald"
            title={soundEnabled ? 'كتم صوت الانتقالات' : 'تفعيل صوت الانتقالات الخفيف'}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-gold" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex min-h-[36px] items-center gap-1.5 border-r border-hairline pr-2.5 pl-2 py-1.5 text-xs font-medium text-charcoal transition-colors hover:text-emerald"
            title="ملء الشاشة (F)"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom Progress & Navigation Bar */}
      <div className="px-3 pb-3 sm:px-6 sm:pb-4">
        <div
          className={`pointer-events-auto mx-auto max-w-5xl border border-hairline bg-white px-4 py-2.5 sm:px-5 sm:py-3 shadow-md ${
            visible ? '' : 'pointer-events-none'
          }`}
        >
          <div className="mb-2.5 grid grid-cols-[repeat(30,minmax(0,1fr))] gap-1">
            {slides.map((s, idx) => {
              const isActive = idx === currentSlideIndex;
              const isPassed = idx < currentSlideIndex;
              const isSectionStart = sections.some(
                (sec) => sec.slideRange[0] === s.id && s.id !== 1
              );
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  title={`الشريحة ${s.id}: ${s.title}`}
                  className={`group relative h-2 transition-colors duration-150 ${
                    isSectionStart ? 'mr-1' : ''
                  } ${
                    isActive
                      ? 'bg-gold ring-1 ring-gold'
                      : isPassed
                      ? 'bg-emerald'
                      : 'bg-sage/45 hover:bg-sage'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
              {sections.map((sec) => {
                const active = sec.id === currentSection.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => goToSlide(sec.slideRange[0] - 1)}
                    className={`whitespace-nowrap px-2.5 py-1 text-[11px] transition-colors ${
                      active
                        ? 'border border-gold bg-royal font-semibold text-pearl'
                        : 'text-muted hover:text-emerald'
                    }`}
                  >
                    <span>{sec.defaultStudentLabel}</span>
                    <span
                      className={`mx-1 tabular-nums ${
                        active ? 'text-gold-soft' : 'text-gold'
                      }`}
                    >
                      ({sec.slideRange[0]}–{sec.slideRange[1]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="ml-1 sm:ml-2 font-display text-xs font-bold text-emerald tabular-nums">
                {String(currentSlideIndex + 1).padStart(2, '0')} / {slides.length}
              </span>
              <button
                type="button"
                onClick={prevSlide}
                disabled={currentSlideIndex === 0}
                className="inline-flex min-h-[36px] items-center gap-1 border border-hairline bg-pearl px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:border-emerald disabled:opacity-40"
                title="الشريحة السابقة (السهم الأيسر)"
              >
                <ChevronRight className="h-3.5 w-3.5" />
                <span>السابق</span>
              </button>
              <button
                type="button"
                onClick={nextSlide}
                disabled={currentSlideIndex === slides.length - 1}
                className="inline-flex min-h-[36px] items-center gap-1 bg-royal px-3.5 py-1.5 text-xs font-medium text-pearl transition-colors hover:bg-emerald disabled:opacity-40"
                title="الشريحة التالية (السهم الأيمن / Space)"
              >
                <span>التالي</span>
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
