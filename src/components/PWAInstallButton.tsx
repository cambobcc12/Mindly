import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Dictionary } from '../lib/i18n';

interface PWAInstallButtonProps {
  t: Dictionary;
  variant?: 'pill' | 'menu-item';
  onAction?: () => void;
}

export function PWAInstallButton({
  t,
  variant = 'pill',
  onAction,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Strictly hidden once launched inside the installed standalone app!
  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onAction?.();
      return;
    }
    setShowIOSGuide(true);
  };

  const renderTrigger = () => {
    if (variant === 'menu-item') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[var(--color-lapis)] bg-blue-50/80 hover:bg-blue-100/80 transition-colors cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Download className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="truncate">{t.downloadAppBtn}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={handleClick}
        className="btn-hd-soft inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--color-lapis)] whitespace-nowrap shrink-0 cursor-pointer"
        title={t.downloadAppBtn}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.downloadAppBtn}</span>
      </button>
    );
  };

  return (
    <>
      {renderTrigger()}

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.downloadAppBtn}
          onClick={() => setShowIOSGuide(false)}
          className="fixed inset-0 z-[70] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[32px] surface-card bg-white/95 p-6 space-y-4 animate-fade-in"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-2xl btn-hd-primary flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="editorial-display text-lg font-bold text-[var(--color-ink)]">
                  {t.installGuideTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label={t.close}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
              {isIOS ? (
                <>
                  <p className="flex items-start gap-2">
                    <Share className="w-4 h-4 text-[var(--color-lapis)] shrink-0 mt-1" aria-hidden="true" />
                    <span>{t.installGuideIOS1}</span>
                  </p>
                  <p>{t.installGuideIOS2}</p>
                </>
              ) : (
                <p>{t.installGuideBrowser}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="btn-hd-primary w-full py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
