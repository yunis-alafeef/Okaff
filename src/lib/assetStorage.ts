import { PresentationOverrides, StoredAsset } from '../types/presentation';

const DB_NAME = 'waqf_ibb_presentation_studio_db';
const DB_VERSION = 1;
const STORE_NAME = 'assets';
const OVERRIDES_STORAGE_KEY = 'waqf_ibb_presentation_overrides_v1';
const SETTINGS_STORAGE_KEY = 'waqf_ibb_presentation_settings_v1';

export interface PresentationSettings {
  lastSlideIndex: number;
  soundEnabled: boolean;
}

function openAssetDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB غير متاح في هذا المتصفح'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'slotId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('تعذر فتح قاعدة التخزين المحلية'));
  });
}

export async function getAllStoredAssets(): Promise<Record<string, StoredAsset>> {
  try {
    const db = await openAssetDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as StoredAsset[]) || [];
        const map: Record<string, StoredAsset> = {};
        for (const item of list) {
          map[item.slotId] = item;
        }
        resolve(map);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return {};
  }
}

export async function saveStoredAsset(asset: StoredAsset): Promise<void> {
  const db = await openAssetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(asset);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('تعذر حفظ الصورة'));
  });
}

export async function deleteStoredAsset(slotId: string): Promise<void> {
  const db = await openAssetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(slotId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('تعذر حذف الصورة'));
  });
}

export async function clearAllStoredAssets(): Promise<void> {
  const db = await openAssetDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('تعذر مسح الصور'));
  });
}

export function loadPresentationOverrides(): PresentationOverrides {
  try {
    const raw = localStorage.getItem(OVERRIDES_STORAGE_KEY);
    if (!raw) {
      return { team: {}, sections: {}, slides: {}, studies: {} };
    }
    const parsed = JSON.parse(raw) as Partial<PresentationOverrides>;
    return {
      team: parsed.team ?? {},
      sections: parsed.sections ?? {},
      slides: parsed.slides ?? {},
      studies: parsed.studies ?? {},
    };
  } catch {
    return { team: {}, sections: {}, slides: {}, studies: {} };
  }
}

export function savePresentationOverrides(overrides: PresentationOverrides): void {
  localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
}

export function clearPresentationOverrides(): void {
  localStorage.removeItem(OVERRIDES_STORAGE_KEY);
}

export function loadPresentationSettings(): PresentationSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { lastSlideIndex: 0, soundEnabled: false };
    }
    const parsed = JSON.parse(raw) as Partial<PresentationSettings>;
    return {
      lastSlideIndex:
        typeof parsed.lastSlideIndex === 'number' && parsed.lastSlideIndex >= 0
          ? Math.min(29, parsed.lastSlideIndex)
          : 0,
      soundEnabled: Boolean(parsed.soundEnabled),
    };
  } catch {
    return { lastSlideIndex: 0, soundEnabled: false };
  }
}

export function savePresentationSettings(settings: PresentationSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

export function clearPresentationSettings(): void {
  localStorage.removeItem(SETTINGS_STORAGE_KEY);
}

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

export async function optimizeAndReadImageFile(
  file: File,
  slotId: string
): Promise<StoredAsset> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const validExt = ['jpg', 'jpeg', 'png', 'webp', 'svg'].includes(ext);
  if (!ACCEPTED_MIME_TYPES.has(file.type) && !validExt) {
    throw new Error('صيغة الملف غير مدعومة. يُسمح فقط بملفات JPG و PNG و WebP و SVG.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('حجم الصورة يتجاوز الحد الأقصى المسموح به (20 ميجابايت).');
  }

  if (file.type === 'image/svg+xml' || ext === 'svg') {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('فشل قراءة ملف SVG'));
      reader.readAsDataURL(file);
    });
    return {
      slotId,
      fileName: file.name,
      mimeType: 'image/svg+xml',
      dataUrl,
      sizeBytes: file.size,
      updatedAt: Date.now(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('تعذر تحميل الصورة للمعالجة'));
      image.src = objectUrl;
    });

    const maxDim = 1920;
    let targetW = img.naturalWidth || 1200;
    let targetH = img.naturalHeight || 900;

    if (targetW > maxDim || targetH > maxDim) {
      const ratio = Math.min(maxDim / targetW, maxDim / targetH);
      targetW = Math.round(targetW * ratio);
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('تعذر تهيئة معالج الصور');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const isPng = file.type === 'image/png' || ext === 'png';
    const outputMime = isPng ? 'image/png' : 'image/webp';
    const quality = isPng ? undefined : 0.88;
    const dataUrl = canvas.toDataURL(outputMime, quality);

    return {
      slotId,
      fileName: file.name,
      mimeType: outputMime,
      dataUrl,
      sizeBytes: Math.round((dataUrl.length * 3) / 4),
      width: targetW,
      height: targetH,
      updatedAt: Date.now(),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
