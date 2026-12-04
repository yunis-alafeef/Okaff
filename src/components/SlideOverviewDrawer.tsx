import React from 'react';
import { Printer, X } from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { getSlideSurfaceMode } from '../styles/themeTokens';

interface SlideOverviewDrawerProps {
  onPreparePrint?: () => void;
}

export const SlideOverviewDrawer: React.FC<SlideOverviewDrawerProps> = ({
  onPreparePrint,
}) => {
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
    if (onPreparePrint) {
      onPreparePrint();
    } else {
      window.print();
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-royal/80 p-4 sm:p-6">
      <div className="flex max-h-[88vh] w-full max-w-6xl flex-col border border-hairline bg-pearl shadow-2xl">
        {/* Royal Emerald Institutional Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald bg-royal px-6 py-4 sm:px-8 sm:py-5 text-pearl">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-pearl">
              معاينة شبكة الشرائح (30 شريحة · 30 دقيقة)
            </h2>
            <p className="mt-1 text-xs text-pearl/80">
              مراجعة التصميم العام قبل بدء العرض والانتقال المباشر لأي شريحة
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 border border-gold bg-royal-elevated px-4 py-2 text-xs font-semibold text-pearl transition-colors hover:bg-gold hover:text-royal"
              title="حفظ نسخة PDF احتياطية للعرض عبر نافذة الطباعة"
            >
              <Printer className="h-4 w-4" />
              <span>تصدير نسخة PDF احتياطية</span>
            </button>
            <button
              type="button"
              onClick={() => setOverviewOpen(false)}
              className="flex h-10 w-10 items-center justify-center border border-emerald bg-royal-elevated text-pearl transition-colors hover:border-gold hover:text-gold-soft"
              aria-label="إغلاق معاينة الشرائح"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Grouped Grid */}
        <div className="flex-1 space-y-8 overflow-y-auto p-6 sm:p-8">
          {sections.map((section) => {
            const sectionSlides = slides.filter((s) => s.sectionId === section.id);
            const speakerName = getSpeakerNameForSection(section);
            return (
              <div key={section.id} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-sm font-bold text-gold">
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
                    const isDarkHero = surfaceMode === 'royal-hero';
                    const isSageFeature = surfaceMode === 'sage-feature';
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
                              ? 'border-gold bg-royal text-pearl ring-2 ring-gold'
                              : 'border-emerald bg-royal text-pearl hover:border-gold'
                            : active
                            ? 'border-gold bg-white text-charcoal ring-1 ring-gold'
                            : isSageFeature
                            ? 'border-sage bg-sage-tint text-charcoal hover:border-emerald'
                            : 'border-hairline bg-white text-charcoal hover:border-emerald'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={`font-display font-bold tabular-nums ${
                              isDarkHero ? 'text-gold-soft' : 'text-gold'
                            }`}
                          >
                            {String(slide.id).padStart(2, '0')}
                          </span>
                          <span
                            className={`text-[11px] ${
                              isDarkHero ? 'text-pearl/80' : 'text-muted'
                            }`}
                          >
                            {slide.isHypotheticalCase
                              ? 'مثال افتراضي'
                              : slide.kicker.split('·')[0]}
                          </span>
                        </div>
                        <p
                          className={`mt-2 font-display text-sm font-semibold leading-snug ${
                            isDarkHero ? 'text-pearl' : 'text-emerald'
                          }`}
                        >
                          {slide.title}
                        </p>
                        <p
                          className={`mt-2 line-clamp-2 text-xs ${
                            isDarkHero ? 'text-pearl/75' : 'text-muted'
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
