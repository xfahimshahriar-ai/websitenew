import { useEffect, useId, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

export function optimizeCloudinaryUrl(src: string | undefined, size: number, faceCrop = false): string {
  const raw = (src ?? '').trim();
  if (!raw || !raw.includes('res.cloudinary.com/') || !raw.includes('/upload/')) {
    return raw;
  }
  if (/\/upload\/[^/]*(w_|c_fill|f_auto|q_auto)/.test(raw)) {
    return raw;
  }
  const transform = faceCrop
    ? `f_auto,q_auto,c_fill,g_face,w_${size},h_${size}`
    : `f_auto,q_auto,w_${size}`;
  return raw.replace('/upload/', `/upload/${transform}/`);
}

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackVariant?: 'grid' | 'waves' | 'horizon' | 'monolith' | 'studio' | 'code' | 'lens' | 'motion' | 'editorial' | 'blueprint' | 'type' | 'system';
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}

const VARIANT_STYLES: Record<string, string> = {
  monolith: 'from-neutral-800 via-zinc-900 to-black',
  grid: 'from-stone-100 via-neutral-100 to-stone-200 dark:from-neutral-900 dark:via-zinc-900 dark:to-black',
  waves: 'from-zinc-900 via-neutral-900 to-black',
  horizon: 'from-neutral-700 via-neutral-800 to-zinc-950',
  studio: 'from-neutral-900 via-zinc-900 to-black',
  code: 'from-neutral-900 via-neutral-800 to-black',
  lens: 'from-zinc-900 via-neutral-900 to-zinc-800',
  motion: 'from-zinc-800 via-neutral-900 to-black',
  editorial: 'from-stone-200 via-stone-100 to-neutral-200 dark:from-neutral-800 dark:via-neutral-900 dark:to-black',
  blueprint: 'from-zinc-800 via-zinc-950 to-black',
  type: 'from-stone-100 via-stone-200 to-neutral-100 dark:from-neutral-900 dark:via-zinc-800 dark:to-black',
  system: 'from-neutral-800 via-neutral-900 to-black',
};

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackVariant = 'monolith',
  loading = 'lazy',
  fetchPriority,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(() => Boolean(src && src.startsWith('data:')));
  const patternId = `grid-${fallbackVariant}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    if (!src) {
      setLoaded(false);
      return;
    }
    if (src.startsWith('data:') || (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0)) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (!src || failed) {
    const gradient = VARIANT_STYLES[fallbackVariant] ?? VARIANT_STYLES.monolith;
    const isLight =
      fallbackVariant === 'grid' ||
      fallbackVariant === 'editorial' ||
      fallbackVariant === 'type';

    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${gradient} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 320 200"
          className="absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id={patternId} width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke={isLight ? '#171717' : '#d4d4d8'}
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="320" height="200" fill={`url(#${patternId})`} />
          <circle
            cx="230"
            cy="88"
            r="56"
            fill="none"
            stroke={isLight ? '#0a0a0a' : '#e4e4e7'}
            strokeWidth="1.2"
          />
          <rect
            x="48"
            y="64"
            width="112"
            height="72"
            rx="4"
            fill="none"
            stroke={isLight ? '#0f172a' : '#e2e8f0'}
            strokeWidth="1"
          />
        </svg>
        <div
          className={`relative z-10 flex flex-col items-center gap-2 px-6 text-center ${
            isLight ? 'text-slate-800 dark:text-slate-100' : 'text-slate-100'
          }`}
        >
          {failed && <ImageOff className="h-5 w-5 opacity-70" aria-hidden="true" />}
          {fallbackTitle && (
            <span className="text-sm font-medium tracking-tight opacity-90">
              {fallbackTitle}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={loading}
      decoding={loading === 'eager' ? 'sync' : 'async'}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} transition-opacity duration-300 ease-out ${loaded ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
