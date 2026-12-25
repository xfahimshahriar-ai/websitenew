import { useEffect, useRef, useState } from 'react';

export const COMMON_PLACEHOLDER_IMAGE = '/placeholder-image.svg';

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
  disablePlaceholderBg?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fetchPriority,
  disablePlaceholderBg = false,
}: SafeImageProps) {
  const trimmedSrc = (src ?? '').trim();
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(() => Boolean(trimmedSrc && trimmedSrc.startsWith('data:')));
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    if (!trimmedSrc) {
      setLoaded(false);
      return;
    }
    if (
      trimmedSrc.startsWith('data:') ||
      (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0)
    ) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [trimmedSrc]);

  if (!trimmedSrc || failed) {
    if (disablePlaceholderBg) {
      return (
        <span
          role="img"
          aria-label={alt}
          className={`${className} block bg-transparent`}
        />
      );
    }
    return (
      <img
        src={COMMON_PLACEHOLDER_IMAGE}
        alt={alt}
        loading="eager"
        decoding="async"
        className={`${className} object-cover object-center opacity-95 dark:brightness-75 dark:contrast-90`}
      />
    );
  }

  const bgClasses =
    loaded || disablePlaceholderBg
      ? 'bg-transparent'
      : "bg-[#ECE7DC] bg-[url('/placeholder-image.svg')] bg-cover bg-center dark:bg-slate-800/80";

  return (
    <img
      ref={imgRef}
      src={trimmedSrc}
      alt={alt}
      loading={loading}
      decoding={loading === 'eager' ? 'sync' : 'async'}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} ${bgClasses} transition-opacity duration-300 ease-out ${
        loaded ? 'opacity-100' : disablePlaceholderBg ? 'opacity-0' : 'opacity-85'
      }`}
    />
  );
}
