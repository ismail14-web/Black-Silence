import { useEffect, useState } from 'react';
import { Coffee } from 'lucide-react';

interface DrinkImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function DrinkImage({ src, alt, className = '', fallbackLabel }: DrinkImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl bg-light-surface-container/80 border border-light-outline-variant/60 text-light-primary p-4 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Coffee className="w-10 h-10 opacity-70 mb-1" aria-hidden="true" />
        {fallbackLabel && (
          <span className="font-label text-[11px] uppercase tracking-wider text-center opacity-80">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
