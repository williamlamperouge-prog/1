/**
 * Geometry and canvas utilities for locked 5:3 per-card image cropping.
 */

export const CARD_IMAGE_ASPECT = 5 / 3;
export const CARD_IMAGE_TARGET_WIDTH = 600;
export const CARD_IMAGE_TARGET_HEIGHT = 360;
export const CARD_IMAGE_MIN_ZOOM = 1;
export const CARD_IMAGE_MAX_ZOOM = 3;

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface CropParams {
  naturalWidth: number;
  naturalHeight: number;
  zoom: number;
  /** Horizontal focal point percentage in [0, 100]. 50 = centered. */
  focalX: number;
  /** Vertical focal point percentage in [0, 100]. 50 = centered. */
  focalY: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes an exact 5:3 source crop rectangle strictly inside the source
 * image bounds (never produces black letterboxing or out-of-bounds reads).
 */
export function computeCropRect({
  naturalWidth,
  naturalHeight,
  zoom,
  focalX,
  focalY,
}: CropParams): CropRect {
  const w = Math.max(1, naturalWidth);
  const h = Math.max(1, naturalHeight);
  const safeZoom = clamp(zoom, CARD_IMAGE_MIN_ZOOM, CARD_IMAGE_MAX_ZOOM);
  const fx = clamp(focalX, 0, 100) / 100;
  const fy = clamp(focalY, 0, 100) / 100;

  let baseW: number;
  let baseH: number;
  if (w / h > CARD_IMAGE_ASPECT) {
    baseH = h;
    baseW = h * CARD_IMAGE_ASPECT;
  } else {
    baseW = w;
    baseH = w / CARD_IMAGE_ASPECT;
  }

  const sw = baseW / safeZoom;
  const sh = baseH / safeZoom;
  const maxX = Math.max(0, w - sw);
  const maxY = Math.max(0, h - sh);

  return {
    sx: maxX * fx,
    sy: maxY * fy,
    sw,
    sh,
  };
}

/**
 * Validates that a user-supplied image URL uses http: or https: only.
 */
export function isSafeImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Converts a CSS object-position coordinate pair from focal percentages.
 */
export function formatObjectPosition(focalX: number, focalY: number): string {
  return `${clamp(focalX, 0, 100).toFixed(1)}% ${clamp(focalY, 0, 100).toFixed(1)}%`;
}

/**
 * Renders the 5:3 cropped portion of an HTMLImageElement into a compressed
 * Blob (WebP preferred, JPEG fallback).
 */
export async function renderCroppedImageBlob(
  image: HTMLImageElement,
  params: Omit<CropParams, 'naturalWidth' | 'naturalHeight'>,
  maxWidth: number = CARD_IMAGE_TARGET_WIDTH,
  maxHeight: number = CARD_IMAGE_TARGET_HEIGHT
): Promise<Blob> {
  const naturalWidth = image.naturalWidth || image.width;
  const naturalHeight = image.naturalHeight || image.height;
  const rect = computeCropRect({
    naturalWidth,
    naturalHeight,
    zoom: params.zoom,
    focalX: params.focalX,
    focalY: params.focalY,
  });

  const safeMaxW = Number.isFinite(maxWidth) && maxWidth >= 5 ? Math.floor(maxWidth) : CARD_IMAGE_TARGET_WIDTH;
  const safeMaxH = Number.isFinite(maxHeight) && maxHeight >= 3 ? Math.floor(maxHeight) : CARD_IMAGE_TARGET_HEIGHT;
  // Cap output resolution at target 600x360 while keeping exact 5:3 ratio.
  const targetWidth = Math.max(5, Math.min(safeMaxW, Math.round(rect.sw)));
  const targetHeight = Math.max(
    3,
    Math.min(safeMaxH, Math.round(targetWidth / CARD_IMAGE_ASPECT))
  );

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image cropping canvas.');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    image,
    rect.sx,
    rect.sy,
    rect.sw,
    rect.sh,
    0,
    0,
    targetWidth,
    targetHeight
  );

  const toBlob = (type: string, quality: number): Promise<Blob | null> =>
    new Promise((resolve, reject) => {
      try {
        canvas.toBlob((blob) => resolve(blob), type, quality);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'SecurityError') {
          reject(
            new Error(
              'This remote image blocks cross-origin cropping (CORS). Download or paste the image directly to crop it.'
            )
          );
          return;
        }
        reject(err);
      }
    });

  const webp = await toBlob('image/webp', 0.86);
  if (webp && webp.type === 'image/webp') {
    return webp;
  }
  const jpeg = await toBlob('image/jpeg', 0.88);
  if (jpeg) {
    return jpeg;
  }
  throw new Error('Failed to encode cropped image.');
}
