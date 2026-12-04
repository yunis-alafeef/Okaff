import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  SkipForward,
  X,
} from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { SlideNotes } from './SlideNotes';
import { TimerController } from './TimerController';

interface PresenterModeProps {
  standalone?: boolean;
}

export const PresenterMode: React.FC<PresenterModeProps> = ({
  standalone = false,
}) => {
  const {
    slides,
    sections,
    currentSlideIndex,
    speakerMode,
    setSpeakerMode,
    nextSlide,
    prevSlide,
    goToNextSection,
    updateTeamMetadata,
    getSpeakerNameForSection,
  } = usePresentation();

  if (!standalone && !speakerMode) return null;

  const currentSlide = slides[currentSlideIndex];
  const nextSlideItem = slides[currentSlideIndex + 1] ?? null;
  const currentSectionIdx = sections.findIndex(
    (s) => s.id === currentSlide.sectionId
  );
  const currentSection = sections[currentSectionIdx] ?? sections[0];
  const nextSection =
    currentSectionIdx >= 0 && currentSectionIdx < sections.length - 1
      ? sections[currentSectionIdx + 1]
      : null;

  const speakerName = getSpeakerNameForSection(currentSection);
  const remainingSlidesInSection = Math.max(
    0,
    currentSection.slideRange[1] - currentSlide.id
  );

  const handleRenameCurrentSpeaker = (newName: string) => {
    switch (currentSection.speakerNumber) {
      case 1:
        updateTeamMetadata({ student1Name: newName });
        break;
      case 2:
        updateTeamMetadata({ student2Name: newName });
        break;
      case 3:
        updateTeamMetadata({ student3Name: newName });
        break;
      case 4:
        updateTeamMetadata({ student4Name: newName });
        break;
      case 5:
        updateTeamMetadata({ student5Name: newName });
        break;
    }
  };

  if (standalone) {
    return (
      <div className="min-h-screen bg-pearl text-charcoal p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-4 border border-emerald bg-royal px-6 py-4 text-pearl shadow-sm">
            <div>
              <p className="text-xs font-semibold text-gold-soft">
                وضع المتحدث المنفصل · متزامن مع شاشة الجمهور
              </p>
              <h1 className="mt-1 font-display text-xl font-bold text-pearl">
                {currentSection.defaultStudentLabel}: {speakerName} — {currentSection.title}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="border border-emerald bg-royal-elevated px-3 py-1.5 text-xs font-bold text-pearl tabular-nums">
                الشريحة {String(currentSlide.id).padStart(2, '0')} / {slides.length}
              </span>
              <span className="border border-gold bg-royal px-3 py-1.5 text-xs font-semibold text-gold-soft tabular-nums">
                المتبقي في القسم: {remainingSlidesInSection} شريحة
              </span>
            </div>
          </header>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <TimerController
                sectionId={currentSection.id}
                allocatedMinutes={currentSection.durationMinutes}
              />

              <div className="border border-hairline bg-white p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-hairline pb-3">
                  <span className="text-xs font-semibold text-gold">
                    {currentSlide.kicker}
                  </span>
                  <span className="text-xs text-muted tabular-nums">
                    شرائح القسم: {currentSection.slideRange[0]}–{currentSection.slideRange[1]}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-emerald">
                  {currentSlide.title}
                </h2>
                <p className="text-sm text-muted">{currentSlide.subtitle}</p>
                <SlideNotes
                  slideNumber={currentSlide.id}
                  notes={currentSlide.speakerNotes}
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="border border-hairline bg-white p-5 space-y-4">
                <p className="text-xs font-semibold text-muted">التحكم بالعرض</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={prevSlide}
                    disabled={currentSlideIndex === 0}
                    className="inline-flex items-center justify-center gap-1.5 border border-hairline bg-pearl py-3 text-sm font-medium text-charcoal transition-colors hover:border-emerald disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                    <span>الشريحة السابقة</span>
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    disabled={currentSlideIndex === slides.length - 1}
                    className="inline-flex items-center justify-center gap-1.5 bg-royal py-3 text-sm font-medium text-pearl transition-colors hover:bg-emerald disabled:opacity-40"
                  >
                    <span>الشريحة التالية</span>
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>

                {nextSection && (
                  <button
                    type="button"
                    onClick={goToNextSection}
                    className="flex w-full items-center justify-between border border-gold bg-pearl px-4 py-3 text-xs font-semibold text-emerald transition-colors hover:bg-royal hover:text-pearl"
                  >
                    <span>
                      الانتقال إلى القسم التالي ({nextSection.defaultStudentLabel})
                    </span>
                    <SkipForward className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="border border-hairline bg-white p-5 space-y-2">
                <label className="block text-xs font-medium text-muted">
                  تعديل اسم {currentSection.defaultStudentLabel} (مباشر)
                </label>
                <input
                  type="text"
                  value={speakerName}
                  onChange={(e) => handleRenameCurrentSpeaker(e.target.value)}
                  className="w-full border border-hairline bg-pearl px-3 py-2 text-sm font-medium text-charcoal focus:border-emerald focus:outline-none"
                />
              </div>

              {nextSlideItem && (
                <div className="border border-sage bg-sage-tint p-5 space-y-2">
                  <p className="text-xs font-bold text-gold">الشريحة القادمة</p>
                  <p className="text-xs text-muted tabular-nums">
                    شريحة {String(nextSlideItem.id).padStart(2, '0')} · {nextSlideItem.kicker}
                  </p>
                  <h3 className="font-display text-base font-bold text-royal">
                    {nextSlideItem.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted">
                    {nextSlideItem.subtitle}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <aside className="flex h-full w-full lg:w-[400px] shrink-0 flex-col justify-between border-r border-hairline bg-white p-6 text-charcoal shadow-lg">
      <div className="space-y-4 overflow-y-auto">
        <div className="flex items-center justify-between border-b border-hairline pb-4">
          <div>
            <p className="text-xs font-semibold text-gold">وضع المتحدث (N)</p>
            <h3 className="font-display text-base font-bold text-emerald">
              {currentSection.defaultStudentLabel} · {speakerName}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setSpeakerMode(false)}
            className="flex h-8 w-8 items-center justify-center border border-hairline text-muted transition-colors hover:border-emerald hover:text-emerald"
            title="إغلاق وضع المتحدث"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <a
          href="?presenter=1"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between border border-gold bg-royal px-3.5 py-2.5 text-xs font-semibold text-pearl transition-colors hover:bg-emerald"
        >
          <span>فتح نافذة المتحدث المنفصلة (لشاشة ثانية)</span>
          <ExternalLink className="h-3.5 w-3.5 text-gold-soft" />
        </a>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="border border-hairline bg-pearl p-3">
            <span className="text-muted">الشريحة الحالية</span>
            <p className="mt-1 font-display text-lg font-bold text-emerald tabular-nums">
              {String(currentSlide.id).padStart(2, '0')} / {slides.length}
            </p>
          </div>
          <div className="border border-sage bg-sage-tint p-3">
            <span className="text-muted">المتبقي في القسم</span>
            <p className="mt-1 font-display text-lg font-bold text-royal tabular-nums">
              {remainingSlidesInSection} شرائح
            </p>
          </div>
        </div>

        <TimerController
          sectionId={currentSection.id}
          allocatedMinutes={currentSection.durationMinutes}
        />

        <SlideNotes
          slideNumber={currentSlide.id}
          notes={currentSlide.speakerNotes}
        />

        {nextSection && (
          <button
            type="button"
            onClick={goToNextSection}
            className="flex w-full items-center justify-between border border-hairline bg-pearl px-4 py-2.5 text-xs font-semibold text-emerald transition-colors hover:border-emerald"
          >
            <span>
              الانتقال إلى القسم التالي ({nextSection.defaultStudentLabel})
            </span>
            <SkipForward className="h-4 w-4 text-gold" />
          </button>
        )}

        {nextSlideItem && (
          <div className="space-y-1.5 border-t border-hairline pt-3">
            <p className="text-xs font-bold text-gold">الشريحة القادمة</p>
            <div className="border border-sage bg-sage-tint p-3.5">
              <p className="text-xs text-muted tabular-nums">
                شريحة {String(nextSlideItem.id).padStart(2, '0')}
              </p>
              <p className="mt-1 font-display text-sm font-bold text-royal">
                {nextSlideItem.title}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-hairline pt-3 text-[11px] text-muted">
        ملاحظة: عند العرض أمام الجمهور، أغلق هذا الدرج وافتح نافذة المتحدث المنفصلة.
      </div>
    </aside>
  );
};
