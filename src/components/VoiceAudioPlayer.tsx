import { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play } from 'lucide-react';
import { useMediaUrl } from '../lib/mediaService';
import { formatDuration } from '../lib/validation';

interface VoiceAudioPlayerProps {
  src: string;
  durationSec?: number;
  variant?: 'light' | 'dark';
}

export function VoiceAudioPlayer({
  src,
  durationSec = 0,
  variant = 'light',
}: VoiceAudioPlayerProps) {
  const { resolvedUrl, loading } = useMediaUrl(src);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [total, setTotal] = useState(durationSec);

  useEffect(() => {
    setTotal(durationSec);
  }, [durationSec]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.play().catch(() => setPlaying(false));
    }
  };

  const progress = total > 0 ? Math.min(100, (current / total) * 100) : 0;

  const isDark = variant === 'dark';

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-2.5 py-2 rounded-full max-w-full min-w-[180px] ${
        isDark
          ? 'bg-white/15 border border-cyan-100/30 text-white'
          : 'bg-sky-50 border border-sky-200/80 text-slate-900'
      }`}
    >
      <button
        type="button"
        disabled={loading || !resolvedUrl}
        onClick={togglePlay}
        aria-label={playing ? 'Pause voice' : 'Play voice'}
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50 transition-transform active:scale-95 ${
          isDark ? 'glass-send-orb' : 'btn-hd-primary'
        }`}
      >
        {playing ? (
          <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current translate-x-[1px]" aria-hidden="true" />
        )}
      </button>

      <div className="flex-1 min-w-[78px] space-y-1">
        <div
          className={`h-1.5 w-full rounded-full overflow-hidden ${
            isDark ? 'bg-white/20' : 'bg-sky-200/70'
          }`}
        >
          <div
            className={`h-full rounded-full transition-all duration-150 ${
              isDark ? 'bg-cyan-200' : 'bg-blue-600'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div
          className={`flex items-center justify-between text-[10px] font-medium tabular-nums ${
            isDark ? 'text-cyan-100/85' : 'text-slate-600'
          }`}
        >
          <span className="inline-flex items-center gap-0.5">
            <Mic className="w-2.5 h-2.5" aria-hidden="true" />
            <span>{formatDuration(playing ? current : total || current)}</span>
          </span>
        </div>
      </div>

      {resolvedUrl && (
        <audio
          ref={audioRef}
          src={resolvedUrl}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setCurrent(0);
          }}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setTotal(d);
          }}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          className="hidden"
        />
      )}
    </div>
  );
}
