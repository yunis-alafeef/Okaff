import React from 'react';
import { Printer, X } from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';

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
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/45 p-6 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-6xl flex-col border border-[#E7E4DE] bg-[#FAF9F6] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E4DE] bg-[#FFFFFF] px-8 py-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#191919]">
              معاينة شبكة الشرائح (30 شريحة · 30 دقيقة)
            </h2>
            <p className="mt-1 text-xs text-[#737373]">
              مراجعة التصميم العام قبل بدء العرض والانتقال المباشر لأي شريحة
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 border border-[#C5A15B] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#191919] transition-colors hover:bg-[#C5A15B] hover:text-[#FFFFFF]"
              title="حفظ نسخة PDF احتياطية للعرض عبر نافذة الطباعة"
            >
              <Printer className="h-4 w-4" />
              <span>تصدير نسخة PDF احتياطية</span>
            </button>
            <button
              type="button"
              onClick={() => setOverviewOpen(false)}
              className="flex h-10 w-10 items-center justify-center border border-[#E7E4DE] bg-[#FAF9F6] text-[#191919] transition-colors hover:border-[#C5A15B] hover:text-[#C5A15B]"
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
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E7E4DE] pb-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-sm font-bold text-[#C5A15B]">
                      {section.defaultStudentLabel} ({speakerName})
                    </span>
                    <span className="text-[#D4D4D4]">·</span>
                    <h3 className="font-display text-base font-bold text-[#191919]">
                      {section.title}
                    </h3>
                  </div>
                  <span className="text-xs text-[#737373] tabular-nums">
                    الشرائح {section.slideRange[0]}–{section.slideRange[1]} · {section.durationMinutes} دقائق
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {sectionSlides.map((slide) => {
                    const idx = slide.id - 1;
                    const active = idx === currentSlideIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => {
                          goToSlide(idx);
                          setOverviewOpen(false);
                        }}
                        className={`flex flex-col justify-between border p-4 text-right transition-colors ${
                          active
                            ? 'border-[#C5A15B] bg-[#FFFFFF] ring-1 ring-[#C5A15B]'
                            : 'border-[#E7E4DE] bg-[#FFFFFF] hover:border-[#D8C08D]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-display font-bold text-[#C5A15B] tabular-nums">
                            {String(slide.id).padStart(2, '0')}
                          </span>
                          <span className="text-[11px] text-[#737373]">
                            {slide.isHypotheticalCase ? 'مثال افتراضي' : slide.kicker.split('·')[0]}
                          </span>
                        </div>
                        <p className="mt-2 font-display text-sm font-semibold leading-snug text-[#191919]">
                          {slide.title}
                        </p>
                        <p className="mt-2 line-clamp-2 text-xs text-[#737373]">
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
