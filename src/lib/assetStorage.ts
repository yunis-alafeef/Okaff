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
  let db: IDBDatabase | null = null;
  try {
    db = await openAssetDB();
    return await new Promise((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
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
  } finally {
    db?.close();
  }
}

export async function saveStoredAsset(asset: StoredAsset): Promise<void> {
  const db = await openAssetDB();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(asset);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('تم إلغاء حفظ الصورة'));
      tx.onerror = () => reject(tx.error ?? req.error ?? new Error('تعذر حفظ الصورة'));
    });
  } finally {
    db.close();
  }
}

export async function deleteStoredAsset(slotId: string): Promise<void> {
  const db = await openAssetDB();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(slotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('تعذر حذف الصورة'));
    });
  } finally {
    db.close();
  }
}

export async function clearAllStoredAssets(): Promise<void> {
  const db = await openAssetDB();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('تعذر مسح الصور'));
    });
  } finally {
    db.close();
  }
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

const VALID_IMAGE_EXTS = new Set([
  'jpg',
  'jpeg',
  'jfif',
  'png',
  'webp',
  'svg',
  'gif',
  'bmp',
  'avif',
]);

const MAX_INPUT_FILE_BYTES = 100 * 1024 * 1024; // 100 MB raw input accepted and compressed automatically
const DEFAULT_MAX_OUTPUT_BYTES = 1.6 * 1024 * 1024; // 1.6 MB target stored size

export interface ImageOptimizationOptions {
  maxDimension?: number;
  maxOutputBytes?: number;
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const b64Len = commaIdx >= 0 ? dataUrl.length - commaIdx - 1 : dataUrl.length;
  return Math.round((b64Len * 3) / 4);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('تعذر تحويل الصورة المعالجة'));
    reader.readAsDataURL(blob);
  });
}

async function encodeCanvas(
  canvas: HTMLCanvasElement,
  mime: 'image/webp' | 'image/jpeg' | 'image/png',
  quality?: number
): Promise<{ dataUrl: string; actualMime: string; bytes: number }> {
  const blob = await new Promise<Blob | null>((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((b) => resolve(b), mime, quality);
    } else {
      resolve(null);
    }
  });

  if (blob) {
    const dataUrl = await blobToDataUrl(blob);
    return {
      dataUrl,
      actualMime: blob.type || mime,
      bytes: blob.size,
    };
  }

  const dataUrl = canvas.toDataURL(mime, quality);
  const mimeMatch = dataUrl.match(/^data:([^;]+);/);
  return {
    dataUrl,
    actualMime: mimeMatch?.[1] ?? mime,
    bytes: estimateBase64Bytes(dataUrl),
  };
}

function detectCanvasTransparency(ctx: CanvasRenderingContext2D, w: number, h: number): boolean {
  try {
    const data = ctx.getImageData(0, 0, w, h).data;
    // Sample every 12th pixel for instant O(1)-feel transparency detection
    for (let i = 3; i < data.length; i += 48) {
      if (data[i] < 250) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

async function decodeImageSource(file: File): Promise<{
  width: number;
  height: number;
  drawTo: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width || 1200,
        height: bitmap.height || 900,
        drawTo: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('تعذر فك ترميز هذه الصورة. جرّب صيغة JPG أو PNG أو WebP.'));
      image.src = objectUrl;
    });
    return {
      width: img.naturalWidth || 1200,
      height: img.naturalHeight || 900,
      drawTo: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function optimizeAndReadImageFile(
  file: File,
  slotId: string,
  options: ImageOptimizationOptions = {}
): Promise<StoredAsset> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const isImageMime = file.type.startsWith('image/');
  const isKnownExt = VALID_IMAGE_EXTS.has(ext);
  const isUnknownType = file.type === '' || file.type === 'application/octet-stream';

  if (!isImageMime && !isKnownExt && !isUnknownType) {
    throw new Error('صيغة الملف غير مدعومة. يُسمح بملفات الصور مثل JPG و PNG و WebP و SVG.');
  }

  if (file.size > MAX_INPUT_FILE_BYTES) {
    throw new Error('حجم الملف كبير جداً (يتجاوز 100 ميجابايت). يرجى اختيار صورة أصغر.');
  }

  if (file.type === 'image/svg+xml' || ext === 'svg') {
    if (file.size > 12 * 1024 * 1024) {
      throw new Error('حجم ملف SVG يتجاوز 12 ميجابايت. يرجى ضغطه أو تصديره كصورة PNG/WebP.');
    }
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

  const maxDimLimit = options.maxDimension ?? 1600;
  const maxOutputBytes = options.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;

  const decoded = await decodeImageSource(file);
  try {
    let targetW = decoded.width;
    let targetH = decoded.height;

    if (targetW > maxDimLimit || targetH > maxDimLimit) {
      const ratio = Math.min(maxDimLimit / targetW, maxDimLimit / targetH);
      targetW = Math.max(1, Math.round(targetW * ratio));
      targetH = Math.max(1, Math.round(targetH * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('تعذر تهيئة معالج الصور في المتصفح');
    }
    decoded.drawTo(ctx, targetW, targetH);

    const mightHaveAlpha =
      file.type !== 'image/jpeg' &&
      file.type !== 'image/jpg' &&
      ext !== 'jpg' &&
      ext !== 'jpeg' &&
      ext !== 'jfif';
    const hasAlpha = mightHaveAlpha && detectCanvasTransparency(ctx, targetW, targetH);

    // Progressive compression loop so large screenshots/photos ALWAYS fit comfortably under byte budget
    let bestResult: { dataUrl: string; actualMime: string; bytes: number; w: number; h: number } | null = null;
    let curW = targetW;
    let curH = targetH;

    for (let scaleStep = 0; scaleStep < 4; scaleStep++) {
      if (scaleStep > 0) {
        const downCanvas = document.createElement('canvas');
        curW = Math.max(480, Math.round(curW * 0.76));
        curH = Math.max(320, Math.round(curH * 0.76));
        downCanvas.width = curW;
        downCanvas.height = curH;
        const downCtx = downCanvas.getContext('2d');
        if (downCtx) {
          downCtx.drawImage(canvas, 0, 0, curW, curH);
          canvas.width = curW;
          canvas.height = curH;
          ctx.clearRect(0, 0, curW, curH);
          ctx.drawImage(downCanvas, 0, 0);
        }
      }

      const candidates: Array<{ mime: 'image/webp' | 'image/jpeg' | 'image/png'; q?: number }> = hasAlpha
        ? [
            { mime: 'image/webp', q: 0.88 },
            { mime: 'image/webp', q: 0.74 },
            { mime: 'image/png' },
          ]
        : [
            { mime: 'image/webp', q: 0.86 },
            { mime: 'image/jpeg', q: 0.86 },
            { mime: 'image/webp', q: 0.72 },
            { mime: 'image/jpeg', q: 0.72 },
            { mime: 'image/jpeg', q: 0.58 },
          ];

      for (const cand of candidates) {
        const encoded = await encodeCanvas(canvas, cand.mime, cand.q);
        // Reject silent browser fallback to uncompressed PNG when WebP wasn't requested
        if (cand.mime === 'image/webp' && encoded.actualMime !== 'image/webp') {
          continue;
        }
        if (!bestResult || encoded.bytes < bestResult.bytes) {
          bestResult = { ...encoded, w: curW, h: curH };
        }
        if (encoded.bytes <= maxOutputBytes) {
          return {
            slotId,
            fileName: file.name,
            mimeType: encoded.actualMime,
            dataUrl: encoded.dataUrl,
            sizeBytes: encoded.bytes,
            width: curW,
            height: curH,
            updatedAt: Date.now(),
          };
        }
      }
    }

    if (!bestResult) {
      throw new Error('تعذر ضغط الصورة للتخزين المحلي');
    }

    return {
      slotId,
      fileName: file.name,
      mimeType: bestResult.actualMime,
      dataUrl: bestResult.dataUrl,
      sizeBytes: bestResult.bytes,
      width: bestResult.w,
      height: bestResult.h,
      updatedAt: Date.now(),
    };
  } finally {
    decoded.cleanup();
  }
}
