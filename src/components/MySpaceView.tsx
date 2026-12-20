import { useState } from 'react';
import { Lock, LogOut, Pencil, Plus, ShieldCheck } from 'lucide-react';
import { getCategoryLabel, getStatusLabel, getTypeLabel, type Dictionary } from '../lib/i18n';
import { formatPostDate, getPostTitle } from '../lib/validation';
import type { AppUser, Locale, Post } from '../types';
import { VerifiedBadge } from './VerifiedBadge';

interface MySpaceViewProps {
  user: AppUser;
  myPosts: Post[];
  savedPosts: Post[];
  locale: Locale;
  t: Dictionary;
  onOpenPost: (post: Post) => void;
  onEditPost: (post: Post) => void;
  onPublishClick: () => void;
  onOwnerVaultClick: () => void;
  ownerVaultUnlocked: boolean;
  pendingCount: number;
  onSignOut: () => void;
}

export function MySpaceView({
  user,
  myPosts,
  savedPosts,
  locale,
  t,
  onOpenPost,
  onEditPost,
  onPublishClick,
  onOwnerVaultClick,
  ownerVaultUnlocked,
  pendingCount,
  onSignOut,
}: MySpaceViewProps) {
  const [tab, setTab] = useState<'posts' | 'saved'>('posts');
  const activeList = tab === 'posts' ? myPosts : savedPosts;

  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-5 md:px-10 py-4 sm:py-6 md:py-10 animate-fade-in">
      <div className="rounded-3xl sm:rounded-[32px] surface-card p-4 sm:p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-6">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          {user.photoUrl && (
            <img
              src={user.photoUrl}
              alt={user.displayName}
              referrerPolicy="no-referrer"
              className="w-13 h-13 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-white shadow-md shrink-0"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h1 className="editorial-display text-xl sm:text-3xl font-bold text-[var(--color-ink)] truncate">
                {user.displayName}
              </h1>
              {user.isOwner && <VerifiedBadge size="lg" title={t.ownerVerifiedLabel} />}
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)] tabular-nums truncate">
              {user.email}
              {user.isOwner && ` · ${t.ownerVerifiedLabel}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {user.isOwner && (
            <button
              type="button"
              onClick={onOwnerVaultClick}
              className="btn-hd-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer tabular-nums"
            >
              {ownerVaultUnlocked ? (
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{t.ownerVaultBtn}</span>
              {pendingCount > 0 && ` (${pendingCount})`}
            </button>
          )}
          <button
            type="button"
            onClick={onPublishClick}
            className="btn-hd-soft inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.publishBtn}</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="btn-hd-soft inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </div>

      {/* Rounded Tabs */}
      <div className="mt-5 sm:mt-7 flex w-full sm:w-auto sm:inline-flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-full surface-card">
        <button
          type="button"
          onClick={() => setTab('posts')}
          className={`flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
            tab === 'posts' ? 'btn-hd-primary' : 'text-[var(--color-ink-secondary)] hover:bg-slate-100'
          }`}
        >
          {t.myPostsTab} ({myPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('saved')}
          className={`flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
            tab === 'saved' ? 'btn-hd-primary' : 'text-[var(--color-ink-secondary)] hover:bg-slate-100'
          }`}
        >
          {t.savedTab} ({savedPosts.length})
        </button>
      </div>

      {activeList.length === 0 ? (
        <div className="mt-5 sm:mt-6 rounded-3xl surface-card py-12 sm:py-16 px-4 text-center text-sm text-[var(--color-ink-muted)]">
          {tab === 'posts' ? t.mySpaceEmptyPosts : t.mySpaceEmptySaved}
        </div>
      ) : (
        <div className="mt-5 sm:mt-6 space-y-3">
          {activeList.map((post) => {
            const title = getPostTitle(post, locale);
            const statusColor =
              post.status === 'published'
                ? 'text-emerald-700'
                : post.status === 'pending'
                  ? 'text-amber-700'
                  : post.status === 'rejected'
                    ? 'text-rose-700'
                    : 'text-slate-500';
            return (
              <div
                key={post.id}
                onClick={() => onOpenPost(post)}
                className="rounded-3xl surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 hover:border-blue-200 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)] mb-1 tabular-nums">
                    <span className="font-semibold text-[var(--color-lapis)]">
                      {getTypeLabel(post.type, t)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{getCategoryLabel(post.category, t)}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${statusColor}`}>
                      {getStatusLabel(post.status, t)}
                    </span>
                  </div>
                  <h2 className="text-[0.95rem] sm:text-base font-bold text-[var(--color-ink)] line-clamp-2 sm:truncate leading-snug">
                    {title}
                  </h2>
                  {post.reviewNote && (
                    <p className="mt-1 text-xs text-amber-800">
                      {t.reviewNoteLabel}: {post.reviewNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-[var(--color-ink-muted)] tabular-nums shrink-0">
                  <span>{formatPostDate(post.createdAt, locale)}</span>
                  {tab === 'posts' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditPost(post);
                      }}
                      className="btn-hd-soft inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.edit}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
