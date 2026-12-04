import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Building2,
  Compass,
  FileText,
  ImagePlus,
  Landmark,
  MapPin,
  Receipt,
  ScrollText,
  ShieldCheck,
} from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';

interface PlaceholderFrameProps {
  slotId: string;
  className?: string;
  compact?: boolean;
  caption?: string;
  objectFit?: 'cover' | 'contain';
  cinematicPan?: boolean;
  sharedLayoutId?: string;
  reducedMotion?: boolean;
  variant?: 'light' | 'emerald' | 'sage';
}

function getSlotIcon(slotId: string) {
  if (slotId.startsWith('logo-')) return ShieldCheck;
  if (slotId.includes('basira') || slotId.includes('historical')) return ScrollText;
  if (slotId.includes('gis') || slotId.includes('location')) return Compass;
  if (slotId.includes('ibb')) return Landmark;
  if (slotId.includes('property')) return Building2;
  if (slotId.includes('contract')) return FileText;
  if (slotId.includes('receipt')) return Receipt;
  if (slotId.includes('study')) return BookOpen;
  if (slotId.includes('field')) return MapPin;
  return ImagePlus;
}

export const PlaceholderFrame: React.FC<PlaceholderFrameProps> = ({
  slotId,
  className = '',
  compact = false,
  caption,
  objectFit = 'cover',
  cinematicPan = false,
  sharedLayoutId,
  reducedMotion = false,
  variant = 'light',
}) => {
  const { assets, assetSlots, setMode } = usePresentation();
  const [imgError, setImgError] = useState(false);

  const slot = assetSlots.find((s) => s.id === slotId);
  const stored = assets[slotId];
  const Icon = getSlotIcon(slotId);
  const activeLayoutId = !reducedMotion ? sharedLayoutId : undefined;
  const isEmerald = variant === 'emerald';
  const isSage = variant === 'sage';

  if (stored && !imgError) {
    const figureNode = (
      <figure
        className={`group relative overflow-hidden border ${
          isEmerald
            ? 'border-emerald bg-royal-elevated'
            : isSage
            ? 'border-sage bg-sage-tint'
            : 'border-hairline bg-white'
        } ${activeLayoutId ? 'h-full w-full' : className}`}
      >
        <div className="relative h-full w-full overflow-hidden">
          <img
            src={stored.dataUrl}
            alt={slot?.name ?? stored.fileName}
            decoding="async"
            loading="eager"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full transition-transform duration-[6000ms] ease-out ${
              objectFit === 'contain'
                ? `object-contain p-3 ${isEmerald ? 'bg-royal-elevated' : 'bg-white'}`
                : 'object-cover'
            } ${
              cinematicPan && !reducedMotion
                ? 'cinematic-ken-burns group-hover:scale-[1.06]'
                : ''
            }`}
          />
          {objectFit === 'cover' && (
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${
                isEmerald
                  ? 'from-royal/50 via-transparent to-transparent'
                  : 'from-royal/12 via-transparent to-transparent'
              }`}
            />
          )}
        </div>
        {caption && (
          <figcaption
            className={`border-t px-4 py-2 text-xs ${
              isEmerald
                ? 'border-emerald bg-royal text-pearl/85'
                : isSage
                ? 'border-sage/70 bg-ivory text-charcoal'
                : 'border-hairline bg-pearl text-muted'
            }`}
          >
            {caption}
          </figcaption>
        )}
      </figure>
    );

    if (activeLayoutId) {
      return (
        <motion.div
          layoutId={activeLayoutId}
          transition={{ duration: 0.62, ease: [0.19, 1, 0.22, 1] }}
          className={`gpu-layer ${className}`}
        >
          {figureNode}
        </motion.div>
      );
    }

    return figureNode;
  }

  const placeholderNode = (
    <div
      onClick={() => setMode('studio', slotId)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setMode('studio', slotId);
        }
      }}
      title="اضغط لفتح استوديو العرض ورفع هذه الصورة"
      className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden border text-center transition-colors duration-200 ${
        isEmerald
          ? 'border-emerald bg-gradient-to-br from-royal-elevated via-royal to-royal hover:border-gold'
          : isSage
          ? 'border-sage bg-gradient-to-br from-pearl via-sage-tint to-ivory hover:border-emerald'
          : 'border-hairline bg-gradient-to-br from-white via-pearl to-ivory hover:border-emerald'
      } ${compact ? 'p-3' : 'p-6'} ${activeLayoutId ? 'h-full w-full' : className}`}
    >
      {/* Subtle architectural Champagne Gold corner ticks */}
      <span className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t border-r border-gold/75" />
      <span className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t border-l border-gold/75" />
      <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-gold/75" />
      <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-gold/75" />

      {/* Subtle Islamic geometric octagonal star motif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className={`pointer-events-none absolute transition-transform duration-700 group-hover:rotate-6 ${
          isEmerald ? 'opacity-[0.11] text-gold-soft' : 'opacity-[0.075] text-emerald'
        }`}
        style={{ width: compact ? '68px' : '142px', height: compact ? '68px' : '142px' }}
      >
        <rect
          x="20"
          y="20"
          width="80"
          height="80"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <rect
          x="20"
          y="20"
          width="80"
          height="80"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          transform="rotate(45 60 60)"
        />
        <circle cx="60" cy="60" r="24" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>

      <div
        className={`relative z-10 flex flex-col items-center ${
          compact ? 'gap-1.5' : 'gap-3'
        }`}
      >
        <div
          className={`flex items-center justify-center border shadow-xs transition-transform duration-200 group-hover:scale-105 ${
            isEmerald
              ? 'border-gold/65 bg-royal text-gold-soft'
              : 'border-sage bg-white text-emerald'
          } ${compact ? 'h-9 w-9' : 'h-12 w-12'}`}
        >
          <Icon className={compact ? 'h-4 w-4' : 'h-5 w-5'} strokeWidth={1.6} />
        </div>

        <div className="space-y-1">
          <p
            className={`font-display font-medium ${
              isEmerald ? 'text-pearl' : 'text-charcoal'
            } ${compact ? 'text-xs leading-snug' : 'text-sm leading-relaxed'}`}
          >
            {slot?.placeholderPrompt ?? 'ارفع الصورة المخصصة هنا'}
          </p>
          {!compact && slot?.description && (
            <p
              className={`mx-auto max-w-[260px] text-xs leading-relaxed ${
                isEmerald ? 'text-pearl/75' : 'text-muted'
              }`}
            >
              {slot.description}
            </p>
          )}
        </div>

        {!compact && (
          <span
            className={`mt-1 inline-flex items-center gap-1.5 border-b pb-0.5 text-[11px] font-semibold transition-colors ${
              isEmerald
                ? 'border-gold/65 text-gold-soft group-hover:border-gold'
                : 'border-gold/75 text-emerald group-hover:border-emerald'
            }`}
          >
            افتح استوديو العرض للاستبدال
          </span>
        )}
      </div>

      {caption && !compact && (
        <div
          className={`absolute inset-x-0 bottom-0 border-t px-3 py-1.5 text-[11px] ${
            isEmerald
              ? 'border-emerald bg-royal text-pearl/85'
              : 'border-hairline bg-pearl/95 text-muted'
          }`}
        >
          {caption}
        </div>
      )}
    </div>
  );

  if (activeLayoutId) {
    return (
      <motion.div
        layoutId={activeLayoutId}
        transition={{ duration: 0.62, ease: [0.19, 1, 0.22, 1] }}
        className={`gpu-layer ${className}`}
      >
        {placeholderNode}
      </motion.div>
    );
  }

  return placeholderNode;
};
