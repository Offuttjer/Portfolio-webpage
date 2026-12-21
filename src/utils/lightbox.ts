/**
 * Pure zoom, pan, and slide navigation helpers for the folio ImageLightbox.
 */

export const LIGHTBOX_ZOOM_LEVELS = [1, 1.75, 2.5] as const;

export type LightboxZoomLevel = (typeof LIGHTBOX_ZOOM_LEVELS)[number];

export interface LightboxImageItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface PanOffset {
  x: number;
  y: number;
}

export function formatZoomLabel(zoom: number): string {
  if (zoom <= 1) return 'Fit';
  return `${Number(zoom.toFixed(2))}×`;
}

export function nextZoomLevel(current: LightboxZoomLevel): LightboxZoomLevel {
  const idx = LIGHTBOX_ZOOM_LEVELS.indexOf(current);
  if (idx === -1) return LIGHTBOX_ZOOM_LEVELS[0];
  return LIGHTBOX_ZOOM_LEVELS[(idx + 1) % LIGHTBOX_ZOOM_LEVELS.length];
}

export function stepZoomLevel(
  current: LightboxZoomLevel,
  direction: 1 | -1
): LightboxZoomLevel {
  const idx = LIGHTBOX_ZOOM_LEVELS.indexOf(current);
  const safeIdx = idx === -1 ? 0 : idx;
  const nextIdx = Math.max(
    0,
    Math.min(LIGHTBOX_ZOOM_LEVELS.length - 1, safeIdx + direction)
  );
  return LIGHTBOX_ZOOM_LEVELS[nextIdx];
}

export function wrapSlideIndex(index: number, total: number): number {
  if (total <= 1) return 0;
  return ((index % total) + total) % total;
}

export function clampPanOffset(
  x: number,
  y: number,
  zoom: number,
  viewportWidth: number,
  viewportHeight: number
): PanOffset {
  if (zoom <= 1 || viewportWidth <= 0 || viewportHeight <= 0) {
    return { x: 0, y: 0 };
  }
  const maxX = Math.max(0, ((zoom - 1) * viewportWidth) / 2);
  const maxY = Math.max(0, ((zoom - 1) * viewportHeight) / 2);
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    y: Math.max(-maxY, Math.min(maxY, y)),
  };
}
