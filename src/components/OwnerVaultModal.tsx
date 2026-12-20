import { useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Lock, RefreshCw, ShieldCheck, X } from 'lucide-react';
import type { Dictionary } from '../lib/i18n';
import {
  fetchOwnerVault,
  generateStrongOwnerPasscode,
  isPasscodeStrongEnough,
  setupOrRotateOwnerPasscode,
  verifyOwnerPasscode,
} from '../lib/ownerVault';
import { logSecurityEvent } from '../lib/postsService';
import type { Locale } from '../types';
import { VerifiedBadge } from './VerifiedBadge';

interface OwnerVaultModalProps {
  mode: 'unlock' | 'rotate';
  actorUid?: string;
  ownerEmail?: string;
  locale: Locale;
  t: Dictionary;
  onClose: () => void;
  onUnlocked: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function OwnerVaultModal({
  mode,
  actorUid,
  ownerEmail = '',
  locale,
  t,
  onClose,
  onUnlocked,
  onNotify,
}: OwnerVaultModalProps) {
  const [loading, setLoading] = useState(true);
  const [hasExistingHash, setHasExistingHash] = useState(false);
  const [lockedUntilMs, setLockedUntilMs] = useState(0);
  const [resetMode, setResetMode] = useState(false);

  const [emailConfirm, setEmailConfirm] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const isSetupView = mode === 'rotate' || !hasExistingHash || resetMode;

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      try {
        const record = await fetchOwnerVault();
        if (!active) return;
        setHasExistingHash(Boolean(record && record.hashHex));
        if (record && record.lockedUntilMs > Date.now()) {
          setLockedUntilMs(record.lockedUntilMs);
        }
      } catch {
        if (active) setErrorMsg(t.errSaveFailed);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [t.errSaveFailed]);

  const handleGenerate = () => {
    const strong = generateStrongOwnerPasscode();
    setPasscode(strong);
    setConfirmCode(strong);
    setCopied(false);
    setErrorMsg('');
  };

  const handleCopy = async () => {
    if (!passcode) return;
    try {
      await navigator.clipboard.writeText(passcode);
      setCopied(true);
      onNotify(t.vaultCopied);
    } catch {
      onNotify(t.vaultCopied);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (isSetupView) {
      if (resetMode && ownerEmail) {
        const typed = emailConfirm.trim().toLowerCase();
        const expected = ownerEmail.trim().toLowerCase();
        if (typed !== expected) {
          setErrorMsg(
            locale === 'km'
              ? 'សូមវាយបញ្ចូលអ៊ីមែល Owner ដែលអ្នកកំពុង Login ឱ្យបានត្រឹមត្រូវ។'
              : 'Please type your exact signed-in Owner Gmail address to confirm.',
          );
          return;
        }
      }
      if (!isPasscodeStrongEnough(passcode)) {
        setErrorMsg(t.vaultErrShort);
        return;
      }
      if (passcode.trim() !== confirmCode.trim()) {
        setErrorMsg(t.vaultErrMismatch);
        return;
      }
      setBusy(true);
      try {
        await setupOrRotateOwnerPasscode(passcode);
        if (resetMode && actorUid) {
          void logSecurityEvent(
            actorUid,
            'rule_guard',
            'medium',
            'Owner vault passcode was reset by verified Owner account.',
          );
        }
        onNotify(t.vaultPasscodeSaved);
        onUnlocked();
      } catch {
        setErrorMsg(t.errSaveFailed);
      } finally {
        setBusy(false);
      }
      return;
    }

    if (lockedUntilMs > Date.now()) {
      const unlockTime = new Date(lockedUntilMs).toLocaleTimeString();
      setErrorMsg(`${t.vaultErrLocked} ${unlockTime}`);
      return;
    }

    setBusy(true);
    try {
      const res = await verifyOwnerPasscode(passcode);
      if (res.ok) {
        onUnlocked();
      } else if (res.reason === 'missing') {
        setHasExistingHash(false);
      } else if (res.reason === 'locked') {
        setLockedUntilMs(res.lockedUntilMs);
        setErrorMsg(`${t.vaultErrLocked} ${new Date(res.lockedUntilMs).toLocaleTimeString()}`);
        if (actorUid) {
          void logSecurityEvent(
            actorUid,
            'vault_locked',
            'high',
            'Owner vault passcode locked after repeated failed attempts.',
          );
        }
      } else {
        setErrorMsg(`${t.vaultErrWrong} ${res.remainingAttempts}`);
        if (actorUid) {
          void logSecurityEvent(
            actorUid,
            'vault_failed',
            'medium',
            `Invalid owner vault passcode attempt (${res.remainingAttempts} remaining).`,
          );
        }
      }
    } catch {
      setErrorMsg(t.errSaveFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isSetupView ? t.vaultSetupTitle : t.vaultUnlockTitle}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl surface-card bg-white/95 p-5 sm:p-7 relative animate-fade-in max-h-[92vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(37,99,235,0.55)] mb-4">
          {isSetupView ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
        </div>

        <div className="flex items-center gap-2 pr-8">
          <h2 className="editorial-display text-lg sm:text-xl font-bold text-[var(--color-ink)]">
            {resetMode
              ? locale === 'km'
                ? 'កំណត់លេខកូដ Owner ថ្មី'
                : 'Reset Owner Passcode'
              : mode === 'rotate'
                ? t.vaultRotateTitle
                : isSetupView
                  ? t.vaultSetupTitle
                  : t.vaultUnlockTitle}
          </h2>
          <VerifiedBadge tier="owner" size="md" />
        </div>

        <p className="mt-2 text-xs sm:text-sm text-[var(--color-ink-secondary)] leading-relaxed">
          {resetMode
            ? locale === 'km'
              ? 'ដើម្បីសុវត្ថិភាព សូមវាយអ៊ីមែល Owner របស់អ្នកឱ្យត្រឹមត្រូវ រួចបង្កើតលេខកូដថ្មី (យ៉ាងតិច 10 តួអក្សរ)។'
              : 'For security, confirm your signed-in Owner Gmail address and create a new passcode (at least 10 characters).'
            : isSetupView
              ? t.vaultSetupDesc
              : t.vaultUnlockDesc}
        </p>

        {loading ? (
          <div className="py-8 text-center text-sm text-[var(--color-ink-muted)]">{t.loading}</div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-2xl text-xs font-medium text-[var(--color-crimson)] bg-rose-50 border border-rose-200"
              >
                {errorMsg}
              </div>
            )}

            {resetMode && ownerEmail && (
              <label className="block">
                <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                  {locale === 'km' ? 'បញ្ជាក់អ៊ីមែល Owner របស់អ្នក' : 'Confirm your Owner Gmail'}
                </span>
                <input
                  type="email"
                  value={emailConfirm}
                  onChange={(e) => setEmailConfirm(e.target.value)}
                  placeholder={ownerEmail}
                  autoComplete="email"
                  className="w-full px-3.5 py-2.5 rounded-2xl text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] text-[var(--color-ink)] focus:border-blue-500 focus:outline-none"
                />
              </label>
            )}

            {isSetupView && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold btn-hd-soft cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.vaultGenerateBtn}</span>
                </button>
                {passcode && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold btn-hd-soft cursor-pointer shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{t.vaultCopyBtn}</span>
                  </button>
                )}
              </div>
            )}

            <label className="block">
              <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                {t.vaultPasscodeLabel}
              </span>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-[var(--color-ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type={isSetupView ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  autoComplete={isSetupView ? 'new-password' : 'current-password'}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] text-[var(--color-ink)] focus:border-blue-500 focus:outline-none tabular-nums"
                />
              </div>
            </label>

            {isSetupView && (
              <label className="block">
                <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                  {t.vaultConfirmLabel}
                </span>
                <input
                  type="text"
                  value={confirmCode}
                  onChange={(e) => setConfirmCode(e.target.value)}
                  autoComplete="new-password"
                  className="w-full px-3.5 py-2.5 rounded-2xl text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] text-[var(--color-ink)] focus:border-blue-500 focus:outline-none tabular-nums"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={busy || !passcode.trim()}
              className="w-full px-5 py-3 rounded-full text-sm font-semibold btn-hd-primary disabled:opacity-50 cursor-pointer"
            >
              {busy
                ? t.loading
                : isSetupView
                  ? t.vaultSaveAndUnlock
                  : t.vaultUnlockBtn}
            </button>

            {/* Owner-only safe passcode recovery option */}
            {!isSetupView && mode === 'unlock' && hasExistingHash && (
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setPasscode('');
                    setConfirmCode('');
                    setEmailConfirm('');
                    setResetMode(true);
                  }}
                  className="text-xs font-semibold text-[var(--color-lapis)] hover:underline cursor-pointer"
                >
                  {locale === 'km'
                    ? 'ភ្លេចលេខកូដ? កំណត់លេខកូដថ្មី'
                    : 'Forgot passcode? Reset with Owner Gmail'}
                </button>
              </div>
            )}

            {resetMode && (
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setResetMode(false);
                  }}
                  className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                >
                  {t.back}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
