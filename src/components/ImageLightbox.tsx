import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { soundEngine } from '../audio/soundEngine';
import {
  clampPanOffset,
  formatZoomLabel,
  LIGHTBOX_ZOOM_LEVELS,
  nextZoomLevel,
  stepZoomLevel,
  wrapSlideIndex,
  type LightboxImageItem,
  type LightboxZoomLevel,
  type PanOffset,
} from '../utils/lightbox';

interface ImageLightboxProps {
  items: readonly LightboxImageItem[];
  initialIndex: number;
  projectTitle?: string;
  onClose: () => void;
}

export function ImageLightbox({
  items,
  initialIndex,
  projectTitle,
  onClose,
}: ImageLightboxProps) {
  const safeCount = items.length;
  const [currentIndex, setCurrentIndex] = useState(() =>
    wrapSlideIndex(initialIndex, safeCount)
  );
  const [zoom, setZoom] = useState<LightboxZoomLevel>(1);
  const [pan, setPan] = useState<PanOffset>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const dragOriginRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    basePanX: number;
    basePanY: number;
    moved: boolean;
  } | null>(null);

  const activeItem = items[wrapSlideIndex(currentIndex, safeCount)];
  const hasMultiple = safeCount > 1;

  // Remember trigger focus on mount and restore it when lightbox closes without scrolling the folio behind it
  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus({ preventScroll: true });
    soundEngine.playModalOpen();
    return () => {
      soundEngine.playModalClose();
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, []);

  const applyZoom = useCallback((nextZoom: LightboxZoomLevel) => {
    setZoom(nextZoom);
    if (nextZoom <= 1) {
      setPan({ x: 0, y: 0 });
      return;
    }
    const rect = viewportRef.current?.getBoundingClientRect();
    setPan((prev) =>
      clampPanOffset(prev.x, prev.y, nextZoom, rect?.width ?? 0, rect?.height ?? 0)
    );
  }, []);

  const goToRelative = useCallback(
    (delta: number) => {
      if (safeCount <= 1) return;
      soundEngine.playHoverTick();
      setCurrentIndex((prev) => wrapSlideIndex(prev + delta, safeCount));
      setZoom(1);
      setPan({ x: 0, y: 0 });
    },
    [safeCount]
  );

  // Capture-phase keyboard handler so Escape closes ONLY the lightbox and never the folio underneath
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
        return;
      }
      if (event.key === 'ArrowLeft' && hasMultiple) {
        event.preventDefault();
        event.stopPropagation();
        goToRelative(-1);
        return;
      }
      if (event.key === 'ArrowRight' && hasMultiple) {
        event.preventDefault();
        event.stopPropagation();
        goToRelative(1);
        return;
      }
      if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        applyZoom(stepZoomLevel(zoom, 1));
        return;
      }
      if (event.key === '-') {
        event.preventDefault();
        applyZoom(stepZoomLevel(zoom, -1));
        return;
      }
      if (event.key === '0') {
        event.preventDefault();
        applyZoom(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, [applyZoom, goToRelative, hasMultiple, onClose, zoom]);

  const handlePointerDown = (event: PointerEvent<HTMLImageElement>) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    dragOriginRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      basePanX: pan.x,
      basePanY: pan.y,
      moved: false,
    };
    if (zoom > 1) {
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLImageElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    const dx = event.clientX - origin.startX;
    const dy = event.clientY - origin.startY;
    if (Math.hypot(dx, dy) > 6) {
      origin.moved = true;
    }
    if (zoom <= 1) return;
    const rect = viewportRef.current?.getBoundingClientRect();
    setPan(
      clampPanOffset(
        origin.basePanX + dx,
        origin.basePanY + dy,
        zoom,
        rect?.width ?? 0,
        rect?.height ?? 0
      )
    );
  };

  const handlePointerUp = (event: PointerEvent<HTMLImageElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    const wasDrag = origin.moved;
    dragOriginRef.current = null;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!wasDrag) {
      applyZoom(nextZoomLevel(zoom));
    }
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (event.deltaY === 0) return;
    applyZoom(stepZoomLevel(zoom, event.deltaY < 0 ? 1 : -1));
  };

  if (!activeItem || typeof document === 'undefined') return null;

  const captionLabel = activeItem.caption?.trim() || projectTitle || activeItem.alt;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Image viewer: ${captionLabel}`}
      data-testid="image-lightbox"
      className="fixed inset-0 z-[70] flex flex-col bg-[#080604]/95 text-[#e9dec9] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {/* Top Control Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[rgba(197,155,83,0.22)] bg-[#120e0b]/92 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 text-sm">
          {hasMultiple && (
            <span
              data-testid="lightbox-counter"
              className="shrink-0 font-mono text-xs tabular-nums text-[#c59b53]"
            >
              {currentIndex + 1} / {safeCount}
            </span>
          )}
          {hasMultiple && (
            <span aria-hidden="true" className="text-[#c59b53]/45">
              ·
            </span>
          )}
          <span
            data-testid="lightbox-caption"
            className="truncate font-body text-sm text-[#e9dec9]"
          >
            {captionLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {/* Zoom Segmented Control */}
          <div
            role="group"
            aria-label="Image zoom level"
            className="inline-flex items-center rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#0c0907] p-0.5"
          >
            {LIGHTBOX_ZOOM_LEVELS.map((level) => {
              const isActive = zoom === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={isActive}
                  data-testid={`lightbox-zoom-${level === 1 ? 'fit' : String(level).replace('.', '_')}`}
                  onClick={() => applyZoom(level)}
                  className={`min-h-[34px] whitespace-nowrap rounded-xs px-2.5 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c59b53] ${
                    isActive
                      ? 'bg-[#c59b53] font-semibold text-[#120e0b]'
                      : 'text-[#a8967c] hover:text-[#e9dec9]'
                  }`}
                >
                  {formatZoomLabel(level)}
                </button>
              );
            })}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            data-testid="lightbox-close-btn"
            aria-label="Close image viewer"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.38)] bg-[#120e0b] font-mono text-base text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main High-Res Pan/Zoom Stage */}
      <div
        ref={viewportRef}
        data-testid="lightbox-viewport"
        onWheel={handleWheel}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-8"
      >
        <img
          src={activeItem.src}
          alt={activeItem.alt}
          referrerPolicy="no-referrer"
          draggable={false}
          data-testid="lightbox-active-image"
          data-zoom={String(zoom)}
          data-pan-x={String(Math.round(pan.x))}
          data-pan-y={String(Math.round(pan.y))}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transition: isDragging
              ? 'none'
              : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
            touchAction: zoom > 1 ? 'none' : 'manipulation',
          }}
          className={`max-h-full max-w-full select-none object-contain shadow-[0_24px_64px_rgba(0,0,0,0.8)] ${
            zoom > 1
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-zoom-in'
          }`}
        />

        {/* Prev / Next Navigation Buttons */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToRelative(-1);
              }}
              data-testid="lightbox-prev-btn"
              aria-label="Previous image"
              className="absolute top-1/2 left-3 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.45)] bg-[#120e0b]/88 font-mono text-xl text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:bg-[#1e1711] hover:text-[#f6d992] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] sm:left-5"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToRelative(1);
              }}
              data-testid="lightbox-next-btn"
              aria-label="Next image"
              className="absolute top-1/2 right-3 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.45)] bg-[#120e0b]/88 font-mono text-xl text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:bg-[#1e1711] hover:text-[#f6d992] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] sm:right-5"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Quiet Bottom Keyboard Hint */}
      <div
        className="shrink-0 border-t border-[rgba(197,155,83,0.16)] bg-[#120e0b]/88 px-4 py-2 text-center"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      >
        <p className="font-mono text-[11px] text-[#a8967c]">
          Click image to cycle zoom
          <span aria-hidden="true"> · </span>
          Drag to pan when zoomed
          {hasMultiple && (
            <>
              <span aria-hidden="true"> · </span>
              ← / → to step
            </>
          )}
          <span aria-hidden="true"> · </span>
          Esc to close viewer
        </p>
      </div>
    </div>,
    document.body
  );
}
