import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{
  compact?: boolean;
  variant?: 'light' | 'emerald';
}> = ({ compact = false, variant = 'light' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const isEmerald = variant === 'emerald';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center gap-1.5 border font-medium transition-colors ${
          isEmerald
            ? 'border-bronze bg-emerald-elevated text-ivory hover:bg-bronze hover:text-emerald-deep'
            : 'border-bronze bg-ivory text-emerald hover:bg-emerald hover:text-ivory'
        } ${compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'}`}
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
          className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
            isEmerald
              ? 'border-teal bg-emerald-elevated text-ivory hover:border-bronze'
              : 'border-hairline bg-ivory text-charcoal hover:border-teal'
          }`}
        >
          <Download className="h-3.5 w-3.5" />
          <span>تثبيت على iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-emerald-deep/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm border border-hairline bg-white p-6 shadow-xl">
              <h3 className="font-display text-base font-bold text-emerald">
                تثبيت العرض للعمل دون إنترنت
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                1. اضغط على زر <strong className="text-charcoal">المشاركة</strong> في متصفح Safari.
                <br />
                2. اختر <strong className="text-charcoal">إضافة إلى الشاشة الرئيسية</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full bg-emerald py-2 text-xs font-medium text-ivory transition-colors hover:bg-teal"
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
