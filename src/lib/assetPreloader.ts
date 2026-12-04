import { AssetSlotDefinition, StoredAsset } from '../types/presentation';

const decodedImageCache = new Map<string, Promise<void>>();
let fontsReadyCached = false;

/**
 * Decodes an image source off the animation critical path and caches the result.
 */
export function decodeImageSource(src: string): Promise<void> {
  if (!src || typeof Image === 'undefined') return Promise.resolve();
  const existing = decodedImageCache.get(src);
  if (existing) return existing;

  const task = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;

    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(() => resolve())
        .catch(() => resolve());
    } else if (img.complete) {
      resolve();
    } else {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    }
  });

  decodedImageCache.set(src, task);
  return task;
}

export function getAssetUrlsForSlide(
  slideNumber: number,
  assets: Record<string, StoredAsset>,
  slots: AssetSlotDefinition[]
): string[] {
  const urls: string[] = [];
  for (const slot of slots) {
    if (slot.slideNumbers.includes(slideNumber)) {
      const stored = assets[slot.id];
      if (stored?.dataUrl) {
        urls.push(stored.dataUrl);
      }
    }
  }
  return urls;
}

export function preloadSlideAssets(
  slideNumber: number,
  assets: Record<string, StoredAsset>,
  slots: AssetSlotDefinition[]
): Promise<void> {
  const urls = getAssetUrlsForSlide(slideNumber, assets, slots);
  if (urls.length === 0) return Promise.resolve();
  return Promise.all(urls.map((u) => decodeImageSource(u))).then(() => undefined);
}

/**
 * Ensures fonts & target slide decoded images are warmed right before transition,
 * bounded by a tight 70ms cap so navigation always feels instant.
 */
export async function ensureSlideReady(
  slideNumber: number,
  assets: Record<string, StoredAsset>,
  slots: AssetSlotDefinition[]
): Promise<void> {
  const tasks: Promise<unknown>[] = [preloadSlideAssets(slideNumber, assets, slots)];

  if (!fontsReadyCached && typeof document !== 'undefined' && document.fonts?.ready) {
    tasks.push(
      document.fonts.ready.then(() => {
        fontsReadyCached = true;
      })
    );
  }

  let timerId: number | undefined;
  const timeoutPromise = new Promise<void>((resolve) => {
    timerId = window.setTimeout(resolve, 70);
  });

  await Promise.race([Promise.all(tasks), timeoutPromise]);
  if (timerId !== undefined) {
    window.clearTimeout(timerId);
  }
}

/**
 * Schedules background decoding for non-adjacent slides during browser idle frames.
 */
export function scheduleIdlePreload(
  currentSlideNumber: number,
  totalSlides: number,
  assets: Record<string, StoredAsset>,
  slots: AssetSlotDefinition[]
): () => void {
  let cancelled = false;
  const distantSlides: number[] = [];
  for (let i = 1; i <= totalSlides; i++) {
    if (Math.abs(i - currentSlideNumber) > 1) {
      distantSlides.push(i);
    }
  }

  let cursor = 0;
  let idleHandle: number | null = null;
  let timerHandle: number | null = null;

  const step = () => {
    if (cancelled || cursor >= distantSlides.length) return;
    const batch = distantSlides.slice(cursor, cursor + 3);
    cursor += 3;
    batch.forEach((slideNum) => {
      void preloadSlideAssets(slideNum, assets, slots);
    });
    if (cursor < distantSlides.length) {
      queueNext();
    }
  };

  const queueNext = () => {
    if (cancelled) return;
    const win = typeof window !== 'undefined'
      ? (window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
          cancelIdleCallback?: (id: number) => void;
        })
      : undefined;
    if (win?.requestIdleCallback) {
      idleHandle = win.requestIdleCallback(step, { timeout: 900 });
    } else {
      timerHandle = globalThis.setTimeout(step, 260) as unknown as number;
    }
  };

  queueNext();

  return () => {
    cancelled = true;
    const win = typeof window !== 'undefined'
      ? (window as Window & { cancelIdleCallback?: (id: number) => void })
      : undefined;
    if (idleHandle !== null && win?.cancelIdleCallback) {
      win.cancelIdleCallback(idleHandle);
    }
    if (timerHandle !== null) {
      globalThis.clearTimeout(timerHandle);
    }
  };
}
