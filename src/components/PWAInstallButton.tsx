import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center gap-1.5 border border-[#C5A15B] bg-[#FAF9F6] font-medium text-[#191919] transition-colors hover:bg-[#C5A15B] hover:text-[#FFFFFF] ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
        }`}
        title="تثبيت العرض للتشغيل دون إنترنت"
      >
        <Download className="h-3.5 w-3.5" />
        <span>تثبيت للعمل دون إنترنت</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 border border-[#E7E4DE] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#191919] hover:border-[#C5A15B]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>تثبيت على iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm border border-[#E7E4DE] bg-[#FFFFFF] p-6 shadow-xl">
              <h3 className="font-display text-base font-bold text-[#191919]">
                تثبيت العرض للعمل دون إنترنت
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#525252]">
                1. اضغط على زر <strong>المشاركة</strong> في متصفح Safari.
                <br />
                2. اختر <strong>إضافة إلى الشاشة الرئيسية</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full bg-[#191919] py-2 text-xs font-medium text-[#FAF9F6] hover:bg-[#C5A15B]"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
