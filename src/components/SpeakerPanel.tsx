import React, { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw, X } from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';

export const SpeakerPanel: React.FC = () => {
  const {
    slides,
    sections,
    currentSlideIndex,
    speakerMode,
    setSpeakerMode,
    getSpeakerNameForSection,
  } = usePresentation();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  if (!speakerMode) return null;

  const currentSlide = slides[currentSlideIndex];
  const nextSlideItem = slides[currentSlideIndex + 1] ?? null;
  const currentSection =
    sections.find((s) => s.id === currentSlide.sectionId) ?? sections[0];
  const speakerName = getSpeakerNameForSection(currentSection);

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <aside className="flex h-full w-full lg:w-[390px] shrink-0 flex-col justify-between border-r border-[#E7E4DE] bg-[#FFFFFF] p-6 text-[#191919] shadow-lg">
      <div className="space-y-5 overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E7E4DE] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#C5A15B]">وضع المتحدث (N)</p>
            <h3 className="font-display text-base font-bold text-[#191919]">
              {currentSection.defaultStudentLabel} · {speakerName}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setSpeakerMode(false)}
            className="flex h-8 w-8 items-center justify-center border border-[#E7E4DE] text-[#737373] hover:border-[#C5A15B] hover:text-[#191919]"
            title="إغلاق وضع المتحدث"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 30-Minute Defense Timer */}
        <div className="border border-[#E7E4DE] bg-[#FAF9F6] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#737373]">
              <Clock className="h-4 w-4 text-[#C5A15B]" />
              <span>مؤقت العرض (الهدف 30:00)</span>
            </div>
            <span className="text-xs font-medium text-[#737373] tabular-nums">
              حصة المحور: {currentSection.durationMinutes} د
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="font-display text-3xl font-bold text-[#191919] tabular-nums">
              {formattedTime}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 bg-[#191919] px-3 py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#C5A15B]"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{running ? 'إيقاف' : 'بدء'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setElapsedSeconds(0);
                }}
                className="border border-[#E7E4DE] bg-[#FFFFFF] p-1.5 text-[#737373] hover:text-[#191919]"
                title="تصفير المؤقت"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Speaker Notes */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#737373]">
            ملاحظات الشريحة {String(currentSlide.id).padStart(2, '0')}
          </p>
          <div className="border border-[#E7E4DE] bg-[#FAF9F6] p-4">
            <p className="text-sm leading-loose text-[#191919]">
              {currentSlide.speakerNotes}
            </p>
          </div>
        </div>

        {/* Next Slide Cue */}
        {nextSlideItem && (
          <div className="space-y-1.5 border-t border-[#E7E4DE] pt-4">
            <p className="text-xs font-semibold text-[#C5A15B]">الشريحة القادمة</p>
            <div className="border border-[#E7E4DE] bg-[#FFFFFF] p-3.5">
              <p className="text-xs text-[#737373] tabular-nums">
                شريحة {String(nextSlideItem.id).padStart(2, '0')} · {nextSlideItem.kicker}
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#191919]">
                {nextSlideItem.title}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-[#E7E4DE] pt-3 text-[11px] text-[#737373]">
        اختصارات: الأسهم للتنقل · F ملء الشاشة · N وضع المتحدث · Esc أدوات التحكم
      </div>
    </aside>
  );
};
