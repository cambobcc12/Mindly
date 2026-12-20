import { useEffect, useState } from 'react';
import { useMediaUrl } from '../lib/mediaService';

interface MediaAvatarProps {
  src: string;
  name: string;
  sizeClass?: string;
  textClass?: string;
  roundedClass?: string;
  className?: string;
}

export function MediaAvatar({
  src,
  name,
  sizeClass = 'w-9 h-9',
  textClass = 'text-xs',
  roundedClass = 'rounded-full',
  className = '',
}: MediaAvatarProps) {
  const { resolvedUrl } = useMediaUrl(src);
  const [failed, setFailed] = useState(false);
  const initial = (name || 'U').trim().slice(0, 1).toUpperCase();

  useEffect(() => {
    setFailed(false);
  }, [src, resolvedUrl]);

  if (resolvedUrl && !failed) {
    return (
      <img
        src={resolvedUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} ${roundedClass} object-cover shrink-0 bg-slate-100 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} ${textClass} ${roundedClass} bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold flex items-center justify-center shrink-0 ${className}`}
    >
      {initial}
    </div>
  );
}
