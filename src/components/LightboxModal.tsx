import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SafeImage } from './SafeImage';

interface LightboxModalProps {
  images: string[];
  index: number;
  caption: string;
  onClose: () => void;
  onIndexChange: (nextIndex: number) => void;
}

export function LightboxModal({
  images,
  index,
  caption,
  onClose,
  onIndexChange,
}: LightboxModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) {
        onIndexChange((index + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onIndexChange((index - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [images.length, index, onClose, onIndexChange]);

  const currentUrl = images[index];
  if (!currentUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={caption}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-950/92 flex flex-col items-center justify-center p-4 md:p-8"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/12 hover:bg-white/24 border border-white/25 backdrop-blur-md flex items-center justify-center text-white transition-all cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-5xl w-full flex items-center justify-center"
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onIndexChange((index - 1 + images.length) % images.length)}
            aria-label="Previous image"
            className="hidden sm:flex w-12 h-12 rounded-full bg-white/12 hover:bg-white/24 border border-white/25 backdrop-blur-md items-center justify-center text-white mr-4 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div className="max-h-[75vh] w-full flex items-center justify-center overflow-hidden rounded-3xl">
          <SafeImage
            src={currentUrl}
            alt={`${caption} ${index + 1}`}
            fallbackType="photo"
            className="max-h-[75vh] max-w-full object-contain rounded-3xl"
          />
        </div>

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onIndexChange((index + 1) % images.length)}
            aria-label="Next image"
            className="hidden sm:flex w-12 h-12 rounded-full bg-white/12 hover:bg-white/24 border border-white/25 backdrop-blur-md items-center justify-center text-white ml-4 transition-all cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-5 text-center text-sm text-stone-200 max-w-2xl"
      >
        <p>{caption}</p>
        {images.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-3 text-xs text-stone-200 tabular-nums">
            <button
              type="button"
              onClick={() => onIndexChange((index - 1 + images.length) % images.length)}
              className="sm:hidden px-4 py-1.5 rounded-full bg-white/15 border border-white/25 cursor-pointer"
            >
              Prev
            </button>
            <span className="px-3.5 py-1 rounded-full bg-white/10 border border-white/20">
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => onIndexChange((index + 1) % images.length)}
              className="sm:hidden px-4 py-1.5 rounded-full bg-white/15 border border-white/25 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
