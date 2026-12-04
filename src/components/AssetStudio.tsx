import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileEdit,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Trash2,
  Upload,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { AssetCategory, AssetSlotDefinition } from '../types/presentation';
import { PWAInstallButton } from './PWAInstallButton';

type StudioTab = 'identity' | 'academic' | 'studies' | 'team' | 'content';

export const AssetStudio: React.FC = () => {
  const {
    team,
    sections,
    slides,
    previousStudies,
    assetSlots,
    assets,
    studioFocusSlotId,
    setMode,
    uploadAsset,
    removeAsset,
    updateTeamMetadata,
    updateSectionOverride,
    updateSlideOverride,
    updatePreviousStudy,
    resetSlideOverride,
    resetAllOverrides,
    resetEntirePresentation,
    soundEnabled,
    toggleSound,
    showToast,
  } = usePresentation();

  const initialTab: StudioTab = (() => {
    if (!studioFocusSlotId) return 'identity';
    const found = assetSlots.find((s) => s.id === studioFocusSlotId);
    return found?.category ?? 'identity';
  })();

  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [selectedSlideId, setSelectedSlideId] = useState<number>(1);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const [busySlotId, setBusySlotId] = useState<string | null>(null);
  const [slotErrors, setSlotErrors] = useState<Record<string, string>>({});
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    if (studioFocusSlotId) {
      const found = assetSlots.find((s) => s.id === studioFocusSlotId);
      if (found) setActiveTab(found.category);
    }
  }, [studioFocusSlotId, assetSlots]);

  const activeSlide = slides.find((s) => s.id === selectedSlideId) ?? slides[0];

  const handleFileDrop = async (slotId: string, file?: File | null) => {
    if (!file) return;
    setBusySlotId(slotId);
    setSlotErrors((prev) => {
      if (!prev[slotId]) return prev;
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
    try {
      await uploadAsset(slotId, file);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر رفع هذه الصورة.';
      setSlotErrors((prev) => ({ ...prev, [slotId]: msg }));
    } finally {
      setBusySlotId(null);
    }
  };

  const renderAssetGrid = (category: AssetCategory) => {
    const filtered = assetSlots.filter((s) => s.category === category);
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((slot) => (
          <AssetSlotCard
            key={slot.id}
            slot={slot}
            stored={assets[slot.id]}
            isFocused={studioFocusSlotId === slot.id}
            isDragOver={dragOverSlotId === slot.id}
            isBusy={busySlotId === slot.id}
            errorMessage={slotErrors[slot.id]}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverSlotId(slot.id);
            }}
            onDragLeave={() => setDragOverSlotId(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverSlotId(null);
              const file = e.dataTransfer.files?.[0];
              void handleFileDrop(slot.id, file);
            }}
            onFileSelect={(file) => void handleFileDrop(slot.id, file)}
            onRemove={() => void removeAsset(slot.id)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-pearl text-charcoal">
      {/* Studio Royal Emerald Institutional Top Bar */}
      <header className="sticky top-0 z-30 border-b border-emerald bg-royal text-pearl shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMode('presentation')}
              className="inline-flex items-center gap-2 border border-gold bg-royal-elevated px-4 py-2 text-xs font-medium text-pearl transition-colors hover:bg-gold hover:text-royal"
            >
              <ArrowRight className="h-4 w-4" />
              <span>العودة إلى العرض التقديمي</span>
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-pearl">
                Presentation Asset Studio
              </h1>
              <p className="text-xs text-pearl/80">
                مساحة تجهيز العرض التقديمي · رفع الصور والشعارات وتحرير النصوص دون تعديل الكود
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <PWAInstallButton compact variant="emerald" />
            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex items-center gap-1.5 border border-emerald bg-royal-elevated px-3 py-1.5 text-pearl transition-colors hover:border-gold"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-gold-soft" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-pearl/65" />
              )}
              <span>{soundEnabled ? 'الصوت مفعّل' : 'الوضع الصامت'}</span>
            </button>
            <span className="text-pearl/85 tabular-nums">
              الصور المرفوعة: {Object.keys(assets).length} / {assetSlots.length}
            </span>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 border border-emerald bg-royal-elevated px-3 py-1.5 text-pearl/90 transition-colors hover:border-red-300 hover:text-red-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إعادة ضبط العرض إلى الإعدادات الافتراضية</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="border-t border-pearl/10 bg-royal-elevated">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 py-2.5">
            {[
              { id: 'identity' as StudioTab, label: '1. الهوية والشعارات', icon: Layers },
              { id: 'academic' as StudioTab, label: '2. الصور الأكاديمية والميدانية', icon: ImageIcon },
              { id: 'studies' as StudioTab, label: '3. صور الدراسات السابقة', icon: BookOpen },
              { id: 'team' as StudioTab, label: '4. بيانات فريق المشروع والأقسام', icon: Users },
              { id: 'content' as StudioTab, label: '5. تحرير محتوى الشرائح (1–30)', icon: FileEdit },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'border border-gold bg-royal text-pearl'
                      : 'border border-transparent text-pearl/80 hover:text-pearl'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-gold-soft' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {activeTab === 'identity' && renderAssetGrid('identity')}
        {activeTab === 'academic' && renderAssetGrid('academic')}
        {activeTab === 'studies' && (
          <div className="space-y-8">
            <div className="border border-sage bg-sage-tint p-4 text-xs leading-relaxed text-royal">
              تنبيه منهجي: تُستخدم هذه المساحات لتوثيق الدراسات والمشاريع السابقة الواردة فعلياً في الفصل الأول (الاسم، الفكرة، أوجه الاستفادة) مع رفع صورها إن وجدت، دون اختراع بيانات أو أغلفة غير موجودة.
            </div>

            <section className="border border-hairline bg-white p-6 space-y-5">
              <h2 className="font-display text-base font-bold text-emerald">
                تحرير بيانات الدراسات السابقة (تظهر في الشريحة 10)
              </h2>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {previousStudies.map((study, idx) => (
                  <div
                    key={study.id}
                    className="border border-hairline bg-pearl p-4 space-y-3"
                  >
                    <span className="text-xs font-bold text-gold tabular-nums">
                      الدراسة السابقة 0{idx + 1}
                    </span>
                    <FieldInput
                      label="اسم الدراسة كما ورد في الفصل"
                      value={study.title}
                      onChange={(v) => updatePreviousStudy(study.id, { title: v })}
                    />
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted">
                        فكرة الدراسة
                      </label>
                      <textarea
                        rows={2}
                        value={study.idea}
                        onChange={(e) =>
                          updatePreviousStudy(study.id, { idea: e.target.value })
                        }
                        className="w-full border border-hairline bg-white p-2.5 text-xs text-charcoal focus:border-emerald focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted">
                        أهم ما استفاد منه المشروع
                      </label>
                      <textarea
                        rows={2}
                        value={study.benefit}
                        onChange={(e) =>
                          updatePreviousStudy(study.id, { benefit: e.target.value })
                        }
                        className="w-full border border-hairline bg-white p-2.5 text-xs text-charcoal focus:border-emerald focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {renderAssetGrid('studies')}
          </div>
        )}

        {activeTab === 'team' && (
          <div className="space-y-8">
            <section className="border border-hairline bg-white p-6">
              <div className="mb-5 flex items-center justify-between border-b border-hairline pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-emerald">
                    بيانات المشروع والفريق البحثي
                  </h2>
                  <p className="text-xs text-muted">
                    تُحفظ التعديلات تلقائياً وتنعكس فوراً على الشريحة الافتتاحية وشريط المتحدثين
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetAllOverrides();
                  }}
                  className="inline-flex items-center gap-1.5 border border-hairline px-3 py-1.5 text-xs text-muted transition-colors hover:border-emerald hover:text-emerald"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>استعادة القيم الافتراضية</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FieldInput
                  label="عنوان المشروع"
                  value={team.projectTitle}
                  onChange={(v) => updateTeamMetadata({ projectTitle: v })}
                />
                <FieldInput
                  label="العنوان الفرعي"
                  value={team.projectSubtitle}
                  onChange={(v) => updateTeamMetadata({ projectSubtitle: v })}
                />
                <FieldInput
                  label="الجامعة"
                  value={team.university}
                  onChange={(v) => updateTeamMetadata({ university: v })}
                />
                <FieldInput
                  label="الكلية"
                  value={team.college}
                  onChange={(v) => updateTeamMetadata({ college: v })}
                />
                <FieldInput
                  label="القسم العلمي"
                  value={team.department}
                  onChange={(v) => updateTeamMetadata({ department: v })}
                />
                <FieldInput
                  label="العام الجامعي"
                  value={team.academicYear}
                  onChange={(v) => updateTeamMetadata({ academicYear: v })}
                />
                <FieldInput
                  label="المشرف الأكاديمي"
                  value={team.supervisorName}
                  onChange={(v) => updateTeamMetadata({ supervisorName: v })}
                />
                <FieldInput
                  label="اسم الطالب الأول (الشرائح 1–6)"
                  value={team.student1Name}
                  onChange={(v) => updateTeamMetadata({ student1Name: v })}
                />
                <FieldInput
                  label="اسم الطالب الثاني (الشرائح 7–11)"
                  value={team.student2Name}
                  onChange={(v) => updateTeamMetadata({ student2Name: v })}
                />
                <FieldInput
                  label="اسم الطالب الثالث (الشرائح 12–17)"
                  value={team.student3Name}
                  onChange={(v) => updateTeamMetadata({ student3Name: v })}
                />
                <FieldInput
                  label="اسم الطالب الرابع (الشرائح 18–24)"
                  value={team.student4Name}
                  onChange={(v) => updateTeamMetadata({ student4Name: v })}
                />
                <FieldInput
                  label="اسم الطالب الخامس (الشرائح 25–30)"
                  value={team.student5Name}
                  onChange={(v) => updateTeamMetadata({ student5Name: v })}
                />
              </div>
            </section>

            <section className="border border-hairline bg-white p-6">
              <h2 className="mb-4 font-display text-base font-bold text-emerald">
                عناوين محاور الطلاب الخمسة
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {sections.map((sec) => (
                  <div key={sec.id} className="border border-hairline bg-pearl p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gold">{sec.defaultStudentLabel}</span>
                      <span className="text-muted tabular-nums">
                        الشرائح {sec.slideRange[0]}–{sec.slideRange[1]} · {sec.durationMinutes} د
                      </span>
                    </div>
                    <FieldInput
                      label="عنوان القسم"
                      value={sec.title}
                      onChange={(v) => updateSectionOverride(sec.id, { title: v })}
                    />
                    <FieldInput
                      label="وصف القسم"
                      value={sec.subtitle}
                      onChange={(v) => updateSectionOverride(sec.id, { subtitle: v })}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'content' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Slide Selector */}
            <div className="lg:col-span-4 border border-hairline bg-white p-4 max-h-[75vh] overflow-y-auto space-y-1.5">
              <p className="mb-3 px-2 font-display text-sm font-bold text-emerald">
                اختر الشريحة للتعديل (1–30)
              </p>
              {slides.map((s) => {
                const active = s.id === selectedSlideId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSlideId(s.id)}
                    className={`flex w-full items-center gap-3 border px-3 py-2.5 text-right text-xs transition-colors ${
                      active
                        ? 'border-gold bg-royal font-semibold text-pearl'
                        : 'border-transparent hover:bg-pearl text-charcoal'
                    }`}
                  >
                    <span
                      className={`tabular-nums font-bold ${
                        active ? 'text-gold-soft' : 'text-gold'
                      }`}
                    >
                      {String(s.id).padStart(2, '0')}
                    </span>
                    <span className="truncate">{s.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Slide Editor Form */}
            <div className="lg:col-span-8 border border-hairline bg-white p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <div>
                  <span className="text-xs font-bold text-gold tabular-nums">
                    تحرير الشريحة {String(activeSlide.id).padStart(2, '0')}
                  </span>
                  <h2 className="mt-1 font-display text-lg font-bold text-emerald">
                    {activeSlide.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => resetSlideOverride(activeSlide.id)}
                  className="inline-flex items-center gap-1.5 border border-hairline px-3 py-1.5 text-xs text-muted transition-colors hover:border-emerald hover:text-emerald"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>استعادة نص الشريحة</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FieldInput
                  label="التصنيف العلوي (Kicker)"
                  value={activeSlide.kicker}
                  onChange={(v) => updateSlideOverride(activeSlide.id, { kicker: v })}
                />
                <FieldInput
                  label="العنوان الرئيسي"
                  value={activeSlide.title}
                  onChange={(v) => updateSlideOverride(activeSlide.id, { title: v })}
                />
              </div>

              <FieldInput
                label="العنوان الفرعي"
                value={activeSlide.subtitle}
                onChange={(v) => updateSlideOverride(activeSlide.id, { subtitle: v })}
              />

              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">
                  الملخص التوضيحي
                </label>
                <textarea
                  rows={3}
                  value={activeSlide.summary}
                  onChange={(e) =>
                    updateSlideOverride(activeSlide.id, { summary: e.target.value })
                  }
                  className="w-full border border-hairline bg-pearl p-3 text-sm text-charcoal focus:border-emerald focus:outline-none"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-medium text-muted">
                  النقاط الرئيسية داخل الشريحة
                </label>
                {activeSlide.points.map((pt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={pt}
                    onChange={(e) => {
                      const nextPoints = [...activeSlide.points];
                      nextPoints[idx] = e.target.value;
                      updateSlideOverride(activeSlide.id, { points: nextPoints });
                    }}
                    className="w-full border border-hairline bg-pearl px-3 py-2 text-sm text-charcoal focus:border-emerald focus:outline-none"
                  />
                ))}
              </div>

              {activeSlide.secondaryPoints && activeSlide.secondaryPoints.length > 0 && (
                <div className="space-y-2.5">
                  <label className="block text-xs font-medium text-muted">
                    القائمة الثانوية / التصنيفات
                  </label>
                  {activeSlide.secondaryPoints.map((pt, idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={pt}
                      onChange={(e) => {
                        const nextSec = [...(activeSlide.secondaryPoints ?? [])];
                        nextSec[idx] = e.target.value;
                        updateSlideOverride(activeSlide.id, { secondaryPoints: nextSec });
                      }}
                      className="w-full border border-hairline bg-pearl px-3 py-2 text-sm text-charcoal focus:border-emerald focus:outline-none"
                    />
                  ))}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">
                  ملاحظات المتحدث (تظهر في وضع المتحدث N)
                </label>
                <textarea
                  rows={3}
                  value={activeSlide.speakerNotes}
                  onChange={(e) =>
                    updateSlideOverride(activeSlide.id, { speakerNotes: e.target.value })
                  }
                  className="w-full border border-hairline bg-pearl p-3 text-sm text-charcoal focus:border-emerald focus:outline-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => showToast('success', 'تم حفظ تعديلات الشريحة في المتصفح بنجاح.')}
                  className="bg-royal px-5 py-2 text-xs font-medium text-pearl transition-colors hover:bg-emerald"
                >
                  تأكيد الحفظ
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Confirmation Modal for Full Reset */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-royal/75 p-4">
          <div className="w-full max-w-md border border-hairline bg-white p-6 shadow-xl">
            <h3 className="font-display text-base font-bold text-emerald">
              تأكيد إعادة ضبط العرض إلى الإعدادات الافتراضية
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              سيؤدي هذا الإجراء إلى حذف كافة الصور المرفوعة والتعديلات النصية على أسماء الطلاب والمشرف والشرائح، والعودة إلى الحالة الافتراضية للعرض. هل ترغب في المتابعة؟
            </p>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="border border-hairline bg-pearl px-4 py-2 text-xs font-medium text-charcoal hover:border-emerald"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(false);
                  void resetEntirePresentation();
                }}
                className="bg-red-700 px-4 py-2 text-xs font-medium text-white hover:bg-red-800"
              >
                نعم، إعادة الضبط بالكامل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface AssetSlotCardProps {
  slot: AssetSlotDefinition;
  stored?: {
    fileName: string;
    dataUrl: string;
    sizeBytes: number;
    width?: number;
    height?: number;
  };
  isFocused: boolean;
  isDragOver: boolean;
  isBusy: boolean;
  errorMessage?: string;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
}

const AssetSlotCard: React.FC<AssetSlotCardProps> = ({
  slot,
  stored,
  isFocused,
  isDragOver,
  isBusy,
  errorMessage,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileSelect,
  onRemove,
}) => {
  const inputId = `upload-${slot.id}`;
  const sizeKb = stored ? Math.max(1, Math.round(stored.sizeBytes / 1024)) : 0;

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`flex flex-col justify-between border bg-white p-5 transition-colors ${
        isDragOver
          ? 'border-gold bg-sage-tint'
          : isFocused
          ? 'border-gold ring-1 ring-gold'
          : 'border-hairline'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-emerald">{slot.name}</h3>
            <p className="mt-0.5 text-xs text-muted">{slot.description}</p>
          </div>
          <span className="shrink-0 text-[11px] font-medium text-gold tabular-nums">
            شريحة {slot.slideNumbers.join('، ')}
          </span>
        </div>

        <label
          htmlFor={inputId}
          className="relative mt-4 flex h-44 w-full cursor-pointer flex-col items-center justify-center overflow-hidden border border-dashed border-gold/65 bg-pearl text-center transition-colors hover:border-emerald"
        >
          {stored ? (
            <img
              src={stored.dataUrl}
              alt={slot.name}
              decoding="async"
              loading="lazy"
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <div className="space-y-2 px-4">
              <Upload className="mx-auto h-6 w-6 text-gold" />
              <p className="font-display text-xs font-medium text-emerald">
                {isBusy ? 'جاري ضغط وحفظ الصورة...' : slot.placeholderPrompt}
              </p>
              <p className="text-[11px] text-muted">
                اسحب الصورة وأفلتها هنا أو اضغط للاختيار (ضغط تلقائي حتى 100 MB)
              </p>
            </div>
          )}
          {isBusy && stored && (
            <div className="absolute inset-0 flex items-center justify-center bg-royal/85 text-xs font-medium text-pearl">
              جاري ضغط وتحديث الصورة...
            </div>
          )}
          <input
            id={inputId}
            type="file"
            disabled={isBusy}
            accept="image/*,.jpg,.jpeg,.png,.webp,.svg,.gif,.bmp,.avif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelect(file);
              e.currentTarget.value = '';
            }}
          />
        </label>
        {errorMessage && (
          <p className="mt-2 border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-medium text-red-700">
            {errorMessage}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
        <span className="truncate max-w-[165px] text-muted tabular-nums">
          {stored
            ? `${stored.fileName} (${sizeKb} KB)`
            : 'تُعرض حالياً كإطار Placeholder'}
        </span>
        <div className="flex items-center gap-2">
          <label
            htmlFor={inputId}
            className="cursor-pointer border border-hairline bg-pearl px-2.5 py-1 font-medium text-charcoal transition-colors hover:border-emerald hover:text-emerald"
          >
            {stored ? 'استبدال' : 'رفع صورة'}
          </label>
          {stored && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1 border border-hairline px-2.5 py-1 text-muted hover:border-red-300 hover:text-red-700"
              title="حذف وإعادة الإطار الافتراضي"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>حذف</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const FieldInput: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
}> = ({ label, value, onChange }) => (
  <div>
    <label className="mb-1.5 block text-xs font-medium text-muted">{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-hairline bg-pearl px-3 py-2 text-sm text-charcoal focus:border-emerald focus:outline-none"
    />
  </div>
);
