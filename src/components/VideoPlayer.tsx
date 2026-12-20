import { ExternalLink, Loader2, Play } from 'lucide-react';
import { isMediaRef, useMediaUrl } from '../lib/mediaService';
import { parseSafeVideoUrl } from '../lib/videoUtils';

interface VideoPlayerProps {
  url: string;
  title: string;
}

export function VideoPlayer({ url, title }: VideoPlayerProps) {
  const mediaRef = isMediaRef(url);
  const { resolvedUrl, loading } = useMediaUrl(mediaRef ? url : '');

  if (mediaRef) {
    if (loading) {
      return (
        <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-slate-900 aspect-video w-full flex flex-col items-center justify-center gap-2 text-white/80 text-xs">
          <Loader2 className="w-5 h-5 animate-spin text-sky-400" aria-hidden="true" />
          <span>កំពុងផ្ទុកវីដេអូ...</span>
        </div>
      );
    }
    if (!resolvedUrl) return null;
    return (
      <div className="rounded-3xl md:rounded-3xl overflow-hidden border border-white/10 bg-black shadow-[0_14px_38px_-14px_rgba(15,23,42,0.28)] aspect-video max-h-[82dvh] w-full flex items-center justify-center">
        <video
          src={resolvedUrl}
          controls
          playsInline
          preload="metadata"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const parsed = parseSafeVideoUrl(url);
  if (!parsed) return null;

  if (parsed.kind === 'youtube' || parsed.kind === 'vimeo') {
    return (
      <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-black shadow-[0_14px_38px_-14px_rgba(15,23,42,0.28)] aspect-video w-full">
        <iframe
          src={parsed.embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  if (parsed.kind === 'direct') {
    return (
      <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-black shadow-[0_14px_38px_-14px_rgba(15,23,42,0.28)] aspect-video max-h-[82dvh] w-full flex items-center justify-center">
        <video
          src={parsed.srcUrl}
          controls
          playsInline
          preload="metadata"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <a
      href={parsed.href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-4 rounded-2xl surface-card p-5 hover:border-blue-300 transition-all"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-11 h-11 rounded-full btn-hd-primary flex items-center justify-center shrink-0">
          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-[var(--color-ink)] truncate">{title}</span>
      </div>
      <ExternalLink className="w-4 h-4 text-[var(--color-lapis)] shrink-0" aria-hidden="true" />
    </a>
  );
}
