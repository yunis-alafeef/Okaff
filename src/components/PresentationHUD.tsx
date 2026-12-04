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
      className={`pointer-events-none fixed inset-0 z-40 flex flex-col justify-between transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Top Minimal Control Bar */}
      <div className="flex items-center justify-between px-6 pt-4">
        <div
          className={`pointer-events-auto flex items-center gap-3 border border-hairline bg-white/95 px-4 py-2 shadow-sm backdrop-blur-md ${
            visible ? '' : 'pointer-events-none'
          }`}
        >
          <span className="font-display text-xs font-bold text-bronze tabular-nums">
            {currentSection.defaultStudentLabel}
          </span>
          <span className="text-hairline">·</span>
          <span className="text-xs font-medium text-emerald">{speakerName}</span>
          <span className="hidden md:inline text-hairline">·</span>
          <span className="hidden md:inline text-xs text-muted">
            {currentSection.title}
          </span>
        </div>

        <div
          className={`pointer-events-auto flex items-center gap-1.5 border border-hairline bg-white/95 p-1.5 shadow-sm backdrop-blur-md ${
            visible ? '' : 'pointer-events-none'
          }`}
        >
          <PWAInstallButton compact />

          <button
            type="button"
            onClick={() => setOverviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-ivory hover:text-emerald"
            title="معاينة كافة الشرائح (Grid)"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>الشرائح</span>
          </button>

          <a
            href="?presenter=1"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-ivory hover:text-emerald"
            title="فتح شاشة المتحدث في نافذة منفصلة"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>نافذة المتحدث</span>
          </a>

          <button
            type="button"
            onClick={() => setSpeakerMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
              speakerMode
                ? 'border border-bronze bg-emerald text-ivory'
                : 'text-charcoal hover:bg-ivory hover:text-emerald'
            }`}
            title="وضع المتحدث الجانبي للمراجعة (N)"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>المتحدث</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('studio')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-ivory hover:text-emerald"
            title="استوديو إدارة المحتوى والصور"
          >
            <FolderKanban className="h-3.5 w-3.5" />
            <span>استوديو العرض</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex items-center justify-center px-2.5 py-1.5 text-xs text-muted transition-colors hover:text-emerald"
            title={soundEnabled ? 'كتم صوت الانتقالات' : 'تفعيل صوت الانتقالات الخفيف'}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-bronze" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex items-center gap-1.5 border-r border-hairline pr-3 pl-2 py-1.5 text-xs font-medium text-charcoal transition-colors hover:text-emerald"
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

      {/* Bottom Sleek Progress & Navigation Bar */}
      <div className="px-6 pb-4">
        <div
          className={`pointer-events-auto mx-auto max-w-5xl border border-hairline bg-white/95 px-5 py-3 shadow-md backdrop-blur-md ${
            visible ? '' : 'pointer-events-none'
          }`}
        >
          <div className="mb-3 grid grid-cols-[repeat(30,minmax(0,1fr))] gap-1">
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
                  className={`group relative h-2 transition-all duration-200 ${
                    isSectionStart ? 'mr-1' : ''
                  } ${
                    isActive
                      ? 'scale-y-125 bg-bronze'
                      : isPassed
                      ? 'bg-teal'
                      : 'bg-softgray hover:bg-hairline'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto">
              {sections.map((sec) => {
                const active = sec.id === currentSection.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => goToSlide(sec.slideRange[0] - 1)}
                    className={`whitespace-nowrap px-2.5 py-1 text-[11px] transition-colors ${
                      active
                        ? 'border border-bronze bg-emerald font-semibold text-ivory'
                        : 'text-muted hover:text-emerald'
                    }`}
                  >
                    <span>{sec.defaultStudentLabel}</span>
                    <span
                      className={`mx-1 tabular-nums ${
                        active ? 'text-bronze-soft' : 'text-bronze'
                      }`}
                    >
                      ({sec.slideRange[0]}–{sec.slideRange[1]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="ml-2 font-display text-xs font-bold text-emerald tabular-nums">
                {String(currentSlideIndex + 1).padStart(2, '0')} / {slides.length}
              </span>
              <button
                type="button"
                onClick={prevSlide}
                disabled={currentSlideIndex === 0}
                className="inline-flex items-center gap-1 border border-hairline bg-ivory px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:border-teal disabled:opacity-40"
                title="الشريحة السابقة (السهم الأيسر)"
              >
                <ChevronRight className="h-3.5 w-3.5" />
                <span>السابق</span>
              </button>
              <button
                type="button"
                onClick={nextSlide}
                disabled={currentSlideIndex === slides.length - 1}
                className="inline-flex items-center gap-1 bg-emerald px-3.5 py-1.5 text-xs font-medium text-ivory transition-colors hover:bg-teal disabled:opacity-40"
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
