import React, { useEffect, useRef, useState } from 'react';
import { optimizeCloudinaryUrl } from '@/utils/media';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt: string;
  cloudinaryWidth?: number;
  fallbackText?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  cloudinaryWidth = 1000,
  fallbackText = 'IRAYA',
  className = '',
  loading = 'lazy',
  ...props
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(src && failedSrc === src);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#EEEAE3] text-[11px] tracking-[0.25em] uppercase text-[#77736D] ${className}`}
      >
        {fallbackText}
      </div>
    );
  }

  return (
    <img
      src={optimizeCloudinaryUrl(src, cloudinaryWidth)}
      alt={alt}
      loading={loading}
      onError={() => setFailedSrc(src)}
      className={className}
      {...props}
    />
  );
};

interface ResponsiveVideoProps {
  src?: string;
  poster?: string;
  fallbackImage?: string;
  alt?: string;
  lazy?: boolean;
  className?: string;
}

export const ResponsiveVideo: React.FC<ResponsiveVideoProps> = ({
  src,
  poster,
  fallbackImage,
  alt = 'IRAYA Editorial Video',
  lazy = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(!lazy);
  const [videoFailed, setVideoFailed] = useState(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
        ?.saveData
    );

  useEffect(() => {
    if (!lazy || inView) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lazy, inView]);

  const fallbackSrc = poster || fallbackImage;

  if (!src || videoFailed || prefersReducedMotion || saveData) {
    return (
      <div ref={containerRef} className={className}>
        <SafeImage
          src={fallbackSrc}
          alt={alt}
          cloudinaryWidth={1600}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className}>
      {inView ? (
        <video
          src={src}
          poster={fallbackSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <SafeImage
          src={fallbackSrc}
          alt={alt}
          cloudinaryWidth={1600}
          className="w-full h-full object-cover"
        />
      )}
    </div>
  );
};
