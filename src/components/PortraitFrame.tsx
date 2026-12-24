import { useEffect, useState } from 'react';

interface PortraitFrameProps {
  src: string | null;
  alt?: string;
  className?: string;
}

export function PortraitFrame({
  src,
  alt = 'Jeremy Offutt portrait',
  className = '',
}: PortraitFrameProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showImage = Boolean(src) && !hasError;

  return (
    <div
      className={`relative aspect-[3/4] overflow-hidden rounded-sm border border-[rgba(197,155,83,0.42)] bg-[#140f0c] shadow-[0_12px_28px_rgba(0,0,0,0.48)] ${className}`}
    >
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div
          aria-label="Jeremy Offutt portrait frame"
          className="flex h-full w-full flex-col items-center justify-center p-4 text-center"
          style={{
            background:
              'radial-gradient(ellipse 85% 80% at 50% 35%, #281d14 0%, #17110d 72%, #110c09 100%)',
          }}
        >
          <span
            aria-hidden="true"
            className="flex h-16 w-16 items-center justify-center rounded-full border border-[rgba(197,155,83,0.48)] font-display text-2xl font-semibold tracking-wider text-[#d9b56d]"
          >
            JO
          </span>
          <span className="mt-3 font-display text-sm font-medium text-[#e9dec9]">
            Jeremy Offutt
          </span>
          <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#a8967c]">
            Fablewright Manor
          </span>
        </div>
      )}
    </div>
  );
}
