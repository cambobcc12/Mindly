import { Inbox, Lock, Search, ShieldCheck, User as UserIcon } from 'lucide-react';
import type { Dictionary } from '../lib/i18n';
import type { AppUser, PostCategory } from '../types';
import { MediaAvatar } from './MediaAvatar';
import { PWAInstallButton } from './PWAInstallButton';
import { VerifiedBadge } from './VerifiedBadge';

interface UtilityRibbonProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: PostCategory | 'all';
  onCategoryChange: (cat: PostCategory | 'all') => void;
  user: AppUser | null;
  onSignInClick: () => void;
  onMySpaceClick: () => void;
  isMySpaceActive: boolean;
  onInboxClick: () => void;
  isInboxActive: boolean;
  inboxBadge: number;
  onOwnerVaultClick: () => void;
  ownerVaultUnlocked: boolean;
  pendingCount: number;
  showFilters: boolean;
  t: Dictionary;
}

const CATEGORIES: Array<{ value: PostCategory | 'all'; key: keyof Dictionary }> = [
  { value: 'all', key: 'allCategories' },
  { value: 'culture', key: 'catCulture' },
  { value: 'general', key: 'catGeneral' },
  { value: 'it', key: 'catIt' },
  { value: 'school', key: 'catSchool' },
  { value: 'community', key: 'catCommunity' },
];

export function UtilityRibbon({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  user,
  onSignInClick,
  onMySpaceClick,
  isMySpaceActive,
  onInboxClick,
  isInboxActive,
  inboxBadge,
  onOwnerVaultClick,
  ownerVaultUnlocked,
  pendingCount,
  showFilters,
  t,
}: UtilityRibbonProps) {
  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-5 md:px-10 pt-2.5 sm:pt-4 pb-1 sm:pb-2">
      <div className="rounded-3xl bg-white/75 backdrop-blur-md border border-white/85 shadow-[0_6px_22px_-12px_rgba(15,23,42,0.1)] p-2.5 sm:px-3.5 sm:py-2.5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5 sm:gap-3">
        {/* Left: Subject Filter Pills */}
        {showFilters ? (
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 xl:pb-0 -mx-0.5 px-0.5">
            {CATEGORIES.map(({ value, key }) => {
              const active = selectedCategory === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => onCategoryChange(value)}
                  className={`px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'btn-hd-primary'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:bg-white/90'
                  }`}
                >
                  {t[key]}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[var(--color-ink-muted)] px-2 truncate">
            {t.heroEditorialNote}
          </p>
        )}

        {/* Right: Search, mobile Download App pill, Owner Vault (strictly Owner-only!), Account */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0 w-full xl:w-auto">
          {showFilters && (
            <div className="relative w-full sm:w-52 md:w-56">
              <Search
                className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--color-ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full pl-9 pr-3.5 py-2 sm:py-1.5 rounded-full text-[16px] sm:text-xs bg-white/95 border border-slate-200 text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] placeholder:text-xs focus:border-blue-400 focus:outline-none shadow-inner transition-colors"
              />
            </div>
          )}

          <div className="flex items-center flex-wrap gap-2 justify-between sm:justify-end">
            {/* On mobile, show Download App pill cleanly here if not installed */}
            <div className="sm:hidden">
              <PWAInstallButton t={t} variant="pill" />
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap ml-auto sm:ml-0">
              {/* Strictly invisible to all visitors and non-Owner accounts */}
              {user?.isOwner && (
                <button
                  type="button"
                  onClick={onOwnerVaultClick}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer btn-hd-primary tabular-nums"
                >
                  {ownerVaultUnlocked ? (
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{t.ownerVaultBtn}</span>
                  {pendingCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-white/25 text-[11px] leading-none">
                      {pendingCount}
                    </span>
                  )}
                </button>
              )}

              {user && (
                <button
                  type="button"
                  onClick={onInboxClick}
                  aria-label={t.inboxNav}
                  title={t.inboxNav}
                  className={`hidden md:inline-flex relative w-8 h-8 rounded-full items-center justify-center cursor-pointer transition-all shrink-0 ${
                    isInboxActive ? 'btn-hd-primary' : 'btn-hd-soft'
                  }`}
                >
                  <Inbox className="w-3.5 h-3.5" aria-hidden="true" />
                  {inboxBadge > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {inboxBadge > 9 ? '9+' : inboxBadge}
                    </span>
                  )}
                </button>
              )}

              {user ? (
                <button
                  type="button"
                  onClick={onMySpaceClick}
                  className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    isMySpaceActive ? 'btn-hd-primary' : 'btn-hd-soft'
                  }`}
                >
                  <MediaAvatar
                    src={user.photoUrl}
                    name={user.displayName}
                    sizeClass="w-4 h-4"
                    textClass="text-[9px]"
                  />
                  <span className="max-w-[96px] truncate">{t.mySpace}</span>
                  <VerifiedBadge
                    tier={user.verificationTier}
                    isOwnerFallback={user.isOwner}
                    size="sm"
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignInClick}
                  className="btn-hd-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.signIn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
