import { X } from 'lucide-react';
import type { Dictionary } from '../lib/i18n';

interface AuthPromptModalProps {
  t: Dictionary;
  onClose: () => void;
  onContinueWithGoogle: () => void;
  signingIn: boolean;
}

export function AuthPromptModal({
  t,
  onClose,
  onContinueWithGoogle,
  signingIn,
}: AuthPromptModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.signInPromptTitle}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl surface-card bg-white/95 p-8 relative animate-fade-in"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-muted)] hover:text-[var(--color-ink)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="editorial-display text-2xl font-bold text-[var(--color-ink)]">
          {t.signInPromptTitle}
        </h2>
        <p className="mt-3 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
          {t.signInPromptDesc}
        </p>

        <button
          type="button"
          onClick={onContinueWithGoogle}
          disabled={signingIn}
          className="mt-6 w-full px-5 py-3.5 rounded-full text-sm font-semibold btn-hd-primary disabled:opacity-50 cursor-pointer"
        >
          {signingIn ? t.loading : t.continueWithGoogle}
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full px-5 py-2.5 rounded-full text-xs font-medium text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-muted)] hover:text-[var(--color-ink)] cursor-pointer transition-colors"
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
}
