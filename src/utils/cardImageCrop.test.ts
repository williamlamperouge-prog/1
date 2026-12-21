import { describe, expect, it } from 'vitest';
import {
  CARD_IMAGE_ASPECT,
  computeCropRect,
  formatObjectPosition,
  isSafeImageUrl,
} from './cardImageCrop';

describe('cardImageCrop', () => {
  it('computes exact 5:3 crops strictly inside landscape, portrait, and square sources', () => {
    const cases = [
      { naturalWidth: 1920, naturalHeight: 1080, zoom: 1, focalX: 50, focalY: 50 },
      { naturalWidth: 800, naturalHeight: 1600, zoom: 1, focalX: 50, focalY: 10 },
      { naturalWidth: 1000, naturalHeight: 1000, zoom: 2, focalX: 100, focalY: 0 },
      { naturalWidth: 500, naturalHeight: 300, zoom: 1.5, focalX: 0, focalY: 100 },
    ];

    for (const c of cases) {
      const rect = computeCropRect(c);
      expect(rect.sw / rect.sh).toBeCloseTo(CARD_IMAGE_ASPECT, 4);
      expect(rect.sx).toBeGreaterThanOrEqual(0);
      expect(rect.sy).toBeGreaterThanOrEqual(0);
      expect(rect.sx + rect.sw).toBeLessThanOrEqual(c.naturalWidth + 0.001);
      expect(rect.sy + rect.sh).toBeLessThanOrEqual(c.naturalHeight + 0.001);
    }
  });

  it('clamps zoom and focal points safely', () => {
    const low = computeCropRect({
      naturalWidth: 1000,
      naturalHeight: 600,
      zoom: 0.1,
      focalX: -50,
      focalY: 250,
    });
    expect(low.sx).toBe(0);
    expect(low.sy).toBe(0);
    expect(low.sw).toBeCloseTo(1000, 4);
    expect(low.sh).toBeCloseTo(600, 4);

    const high = computeCropRect({
      naturalWidth: 1000,
      naturalHeight: 600,
      zoom: 10,
      focalX: 50,
      focalY: 50,
    });
    expect(high.sw).toBeCloseTo(1000 / 3, 4);
    expect(high.sh).toBeCloseTo(600 / 3, 4);
  });

  it('validates safe http/https URLs only', () => {
    expect(isSafeImageUrl('https://example.com/art.webp')).toBe(true);
    expect(isSafeImageUrl('http://example.com/art.jpg')).toBe(true);
    expect(isSafeImageUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeImageUrl('data:image/png;base64,abc')).toBe(false);
    expect(isSafeImageUrl('not-a-url')).toBe(false);
    expect(isSafeImageUrl('')).toBe(false);
  });

  it('formats clamped CSS object-position', () => {
    expect(formatObjectPosition(50, 15)).toBe('50.0% 15.0%');
    expect(formatObjectPosition(-10, 120)).toBe('0.0% 100.0%');
  });
});
