import React from 'react';
import { Printer, X } from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { getSlideSurfaceMode } from '../styles/themeTokens';

export const SlideOverviewDrawer: React.FC = () => {
  const {
    overviewOpen,
    setOverviewOpen,
    sections,
    slides,
    currentSlideIndex,
    goToSlide,
    getSpeakerNameForSection,
  } = usePresentation();

  if (!overviewOpen) return null;

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-emerald-deep/65 p-6 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-6xl flex-col border border-hairline bg-ivory shadow-2xl">
        {/* Emerald Institutional Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-teal bg-emerald px-8 py-5 text-ivory">
          <div>
            <h2 className="font-display text-xl font-bold text-ivory">
              معاينة شبكة الشرائح (30 شريحة · 30 دقيقة)
            </h2>
            <p className="mt-1 text-xs text-ivory/75">
              مراجعة التصميم العام قبل بدء العرض والانتقال المباشر لأي شريحة
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 border border-bronze bg-emerald-elevated px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-bronze hover:text-emerald-deep"
              title="حفظ نسخة PDF احتياطية للعرض عبر نافذة الطباعة"
            >
              <Printer className="h-4 w-4" />
              <span>تصدير نسخة PDF احتياطية</span>
            </button>
            <button
              type="button"
              onClick={() => setOverviewOpen(false)}
              className="flex h-10 w-10 items-center justify-center border border-teal bg-emerald-elevated text-ivory transition-colors hover:border-bronze hover:text-bronze-soft"
              aria-label="إغلاق معاينة الشرائح"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Grouped Grid */}
        <div className="flex-1 space-y-8 overflow-y-auto p-8">
          {sections.map((section) => {
            const sectionSlides = slides.filter((s) => s.sectionId === section.id);
            const speakerName = getSpeakerNameForSection(section);
            return (
              <div key={section.id} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-sm font-bold text-bronze">
                      {section.defaultStudentLabel} ({speakerName})
                    </span>
                    <span className="text-hairline">·</span>
                    <h3 className="font-display text-base font-bold text-emerald">
                      {section.title}
                    </h3>
                  </div>
                  <span className="text-xs text-muted tabular-nums">
                    الشرائح {section.slideRange[0]}–{section.slideRange[1]} · {section.durationMinutes} دقائق
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {sectionSlides.map((slide) => {
                    const idx = slide.id - 1;
                    const active = idx === currentSlideIndex;
                    const surfaceMode = getSlideSurfaceMode(slide.id);
                    const isDarkHero = surfaceMode === 'emerald-hero';
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => {
                          goToSlide(idx);
                          setOverviewOpen(false);
                        }}
                        className={`flex flex-col justify-between border p-4 text-right transition-colors ${
                          isDarkHero
                            ? active
                              ? 'border-bronze bg-emerald text-ivory ring-2 ring-bronze'
                              : 'border-teal bg-emerald text-ivory hover:border-bronze'
                            : active
                            ? 'border-bronze bg-white text-charcoal ring-1 ring-bronze'
                            : 'border-hairline bg-white text-charcoal hover:border-teal'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={`font-display font-bold tabular-nums ${
                              isDarkHero ? 'text-bronze-soft' : 'text-bronze'
                            }`}
                          >
                            {String(slide.id).padStart(2, '0')}
                          </span>
                          <span
                            className={`text-[11px] ${
                              isDarkHero ? 'text-ivory/75' : 'text-muted'
                            }`}
                          >
                            {slide.isHypotheticalCase
                              ? 'مثال افتراضي'
                              : slide.kicker.split('·')[0]}
                          </span>
                        </div>
                        <p
                          className={`mt-2 font-display text-sm font-semibold leading-snug ${
                            isDarkHero ? 'text-ivory' : 'text-emerald'
                          }`}
                        >
                          {slide.title}
                        </p>
                        <p
                          className={`mt-2 line-clamp-2 text-xs ${
                            isDarkHero ? 'text-ivory/75' : 'text-muted'
                          }`}
                        >
                          {slide.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
