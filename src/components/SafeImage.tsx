import { useEffect, useState } from 'react';
import { BookOpen, Camera, FileText, Newspaper, Play } from 'lucide-react';
import { useMediaUrl } from '../lib/mediaService';
import type { PostType } from '../types';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackType?: PostType;
}

export function SafeImage({ src, alt, className = '', fallbackType = 'article' }: SafeImageProps) {
  const { resolvedUrl, loading } = useMediaUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src, resolvedUrl]);

  if (!src || failed || (!loading && !resolvedUrl)) {
    const Icon =
      fallbackType === 'lesson'
        ? BookOpen
        : fallbackType === 'document'
          ? FileText
          : fallbackType === 'photo'
            ? Camera
            : fallbackType === 'video'
              ? Play
              : Newspaper;

    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-[var(--color-paper-muted)] text-[var(--color-ink-muted)] px-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
        <span className="text-xs leading-relaxed line-clamp-2 max-w-[220px]">{alt}</span>
      </div>
    );
  }

  if (loading) {
    return <div className={`bg-[var(--color-paper-muted)] animate-pulse ${className}`} />;
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
