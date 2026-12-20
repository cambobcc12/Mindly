import { RefreshCw, Sparkles, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import type { Dictionary } from '../lib/i18n';
import type { AppReleaseRecord, Locale } from '../types';

interface AppUpdateBannerProps {
  release: AppReleaseRecord | null;
  lastSeenVersion: string;
  locale: Locale;
  t: Dictionary;
  onApplyUpdate: (version: string) => void;
  onDismiss: (version: string) => void;
}

export function AppUpdateBanner({
  release,
  lastSeenVersion,
  locale,
  t,
  onApplyUpdate,
  onDismiss,
}: AppUpdateBannerProps) {
  const isOnline = useOnlineStatus();
  const hasNewUpdate = Boolean(release && release.version && release.version !== lastSeenVersion);

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[65] px-4 py-1.5 rounded-full bg-amber-500 text-white text-xs font-semibold shadow-lg flex items-center gap-2 whitespace-nowrap"
        >
          <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      {hasNewUpdate && release && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[calc(100vw-1.5rem)] max-w-md animate-fade-in">
          <div className="rounded-3xl glass-composer text-white p-4 shadow-[0_18px_50px_-14px_rgba(15,23,42,0.6)] border border-sky-200/35 flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-white" aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs sm:text-sm font-bold truncate">{t.appUpdateBannerTitle}</p>
                <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold tabular-nums shrink-0">
                  v{release.version}
                </span>
              </div>
              {(locale === 'km' ? release.notesKm || release.notesEn : release.notesEn || release.notesKm) && (
                <p className="text-[11px] text-white/80 line-clamp-2 leading-relaxed mt-0.5">
                  {locale === 'km'
                    ? release.notesKm || release.notesEn
                    : release.notesEn || release.notesKm}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onApplyUpdate(release.version)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white text-slate-900 hover:bg-sky-50 text-xs font-bold cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.appUpdateNowBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => onDismiss(release.version)}
                aria-label={t.close}
                className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
