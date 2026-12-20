import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  FileText,
  Image as ImageIcon,
  Play,
} from 'lucide-react';
import { getCategoryLabel, getTypeLabel, type Dictionary } from '../lib/i18n';
import { formatPostDate, getPostSummary, getPostTitle } from '../lib/validation';
import type { ActiveView, Locale, Post } from '../types';
import { SafeImage } from './SafeImage';
import { VerifiedBadge } from './VerifiedBadge';

interface FrontPageProps {
  posts: Post[];
  locale: Locale;
  t: Dictionary;
  bookmarkedIds: Set<string>;
  onOpenPost: (post: Post) => void;
  onToggleBookmark: (postId: string) => void;
  onNavigate: (view: ActiveView) => void;
}

export function FrontPage({
  posts,
  locale,
  t,
  bookmarkedIds,
  onOpenPost,
  onToggleBookmark,
  onNavigate,
}: FrontPageProps) {
  const leadPost = posts[0];
  const secondaryPosts = posts.slice(1, 4);
  const archivePosts = posts.slice(0, 12);

  if (!leadPost) return null;

  const leadTitle = getPostTitle(leadPost, locale);
  const leadSummary = getPostSummary(leadPost, locale);
  const leadSaved = bookmarkedIds.has(leadPost.id);

  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-5 md:px-10 py-4 sm:py-6 md:py-10 space-y-6 sm:space-y-10 md:space-y-12 animate-fade-in">
      {/* Tier 1: Rounded Frosted Hero Card */}
      <section className="rounded-3xl sm:rounded-[32px] surface-card p-3.5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-10 items-stretch">
        <div
          className="lg:col-span-7 overflow-hidden rounded-2xl sm:rounded-3xl bg-[var(--color-paper-muted)] cursor-pointer group relative"
          onClick={() => onOpenPost(leadPost)}
        >
          <div className="aspect-[16/10] lg:aspect-auto lg:h-full w-full overflow-hidden">
            <SafeImage
              src={leadPost.coverImageUrl}
              alt={leadTitle}
              fallbackType={leadPost.type}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
          {leadPost.type === 'video' && (
            <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full btn-hd-primary flex items-center justify-center absolute inset-0 m-auto">
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current translate-x-[1px]" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between py-0.5 sm:py-1 px-0.5 sm:px-0">
          <div>
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)] mb-2.5 sm:mb-4">
              <span className="font-bold text-[var(--color-lapis)]">{t.leadTag}</span>
              <span aria-hidden="true">·</span>
              <span>{getTypeLabel(leadPost.type, t)}</span>
              <span aria-hidden="true">·</span>
              <span>{getCategoryLabel(leadPost.category, t)}</span>
            </div>

            <button
              type="button"
              onClick={() => onOpenPost(leadPost)}
              className="text-left group cursor-pointer"
            >
              <h1 className="editorial-display text-[1.38rem] sm:text-3xl lg:text-[2.15rem] leading-[1.38] font-bold text-[var(--color-ink)] group-hover:text-[var(--color-lapis)] transition-colors">
                {leadTitle}
              </h1>
            </button>

            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed max-w-[54ch]">
              {leadSummary}
            </p>
          </div>

          <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-[var(--color-line)] flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3.5 sm:gap-4">
            <div className="text-xs text-[var(--color-ink-muted)] tabular-nums flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[var(--color-ink)] font-semibold">
                {leadPost.authorName}
                <VerifiedBadge
                  tier={leadPost.authorVerificationTier}
                  isOwnerFallback={leadPost.authorIsOwner}
                  size="sm"
                />
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatPostDate(leadPost.createdAt, locale)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {leadPost.readTimeMinutes} {t.minRead}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onToggleBookmark(leadPost.id)}
                className="w-10 h-10 rounded-full btn-hd-soft flex items-center justify-center cursor-pointer shrink-0"
                aria-label={leadSaved ? t.bookmarked : t.bookmark}
                title={leadSaved ? t.bookmarked : t.bookmark}
              >
                {leadSaved ? (
                  <BookmarkCheck className="w-4 h-4 text-[var(--color-lapis)]" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onOpenPost(leadPost)}
                className="btn-hd-primary flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <span>{leadPost.type === 'video' ? t.watchVideo : t.readMore}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Tier 2: Rounded Secondary Feature Cards */}
      {secondaryPosts.length > 0 && (
        <section>
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3 mb-4 sm:mb-6 px-1">
            <h2 className="editorial-display text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
              {t.featuredTitle}
            </h2>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink-secondary)] overflow-x-auto scrollbar-none pb-0.5 max-w-full">
              {(['lesson', 'video', 'document', 'photo'] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => onNavigate(view)}
                  className="px-3.5 py-1.5 rounded-full bg-white/80 hover:bg-white border border-slate-200/80 hover:text-[var(--color-lapis)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {getTypeLabel(view, t)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 items-stretch">
            {secondaryPosts.map((post) => {
              const title = getPostTitle(post, locale);
              const summary = getPostSummary(post, locale);
              return (
                <article
                  key={post.id}
                  onClick={() => onOpenPost(post)}
                  className="rounded-3xl surface-card p-3.5 sm:p-5 flex flex-col h-full cursor-pointer group hover:-translate-y-1 transition-all duration-200"
                >
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[var(--color-paper-muted)] mb-4">
                    <SafeImage
                      src={post.coverImageUrl}
                      alt={title}
                      fallbackType={post.type}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    {post.type === 'video' && (
                      <span className="w-12 h-12 rounded-full btn-hd-primary flex items-center justify-center absolute inset-0 m-auto">
                        <Play className="w-5 h-5 fill-current translate-x-[1px]" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)] mb-2 tabular-nums">
                    <span className="font-semibold text-[var(--color-lapis)]">
                      {getTypeLabel(post.type, t)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{getCategoryLabel(post.category, t)}</span>
                    {post.attachmentType !== 'NONE' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[var(--color-bronze)]">
                          {post.attachmentType}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="editorial-display text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-lapis)] transition-colors leading-snug">
                    {title}
                  </h3>

                  <p className="mt-2 text-sm text-[var(--color-ink-secondary)] leading-relaxed line-clamp-2 flex-1">
                    {summary}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[var(--color-line)] text-xs text-[var(--color-ink-muted)] tabular-nums flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 truncate font-medium text-[var(--color-ink)]">
                      <span className="truncate">{post.authorName}</span>
                      <VerifiedBadge
                        tier={post.authorVerificationTier}
                        isOwnerFallback={post.authorIsOwner}
                        size="sm"
                      />
                    </span>
                    <span className="whitespace-nowrap shrink-0">
                      {post.readTimeMinutes} {t.minRead}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Tier 3: Recent Archive Rounded Surface */}
      <section className="rounded-3xl sm:rounded-[32px] surface-card p-4 sm:p-6 md:p-8">
        <div className="flex items-baseline justify-between gap-4 mb-3 sm:mb-5 px-1 sm:px-0">
          <h2 className="editorial-display text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
            {t.archiveTitle}
          </h2>
          <span className="text-xs text-[var(--color-ink-muted)] tabular-nums shrink-0">
            {archivePosts.length} {locale === 'km' ? 'អត្ថបទ' : 'entries'}
          </span>
        </div>

        <div className="divide-y divide-[var(--color-line)]">
          {archivePosts.map((post, idx) => {
            const title = getPostTitle(post, locale);
            const isSaved = bookmarkedIds.has(post.id);
            return (
              <div
                key={post.id}
                onClick={() => onOpenPost(post)}
                className="py-3.5 sm:py-4 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-2xl grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 md:gap-6 items-start md:items-center hover:bg-blue-50/55 transition-colors cursor-pointer"
              >
                <div className="md:col-span-2 flex items-center gap-2 text-xs text-[var(--color-ink-muted)] tabular-nums">
                  <span className="font-bold text-[var(--color-lapis)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>{getTypeLabel(post.type, t)}</span>
                </div>

                <div className="md:col-span-6 min-w-0">
                  <h3 className="text-[0.95rem] sm:text-base font-semibold text-[var(--color-ink)] hover:text-[var(--color-lapis)] transition-colors flex items-start sm:items-center gap-2 min-w-0">
                    <span className="line-clamp-2 sm:truncate leading-snug">{title}</span>
                    {post.type === 'video' && (
                      <Play
                        className="w-3.5 h-3.5 text-[var(--color-lapis)] shrink-0 mt-1 sm:mt-0"
                        aria-hidden="true"
                      />
                    )}
                    {post.type === 'document' && (
                      <FileText
                        className="w-3.5 h-3.5 text-[var(--color-ink-muted)] shrink-0 mt-1 sm:mt-0"
                        aria-hidden="true"
                      />
                    )}
                    {post.type === 'photo' && (
                      <ImageIcon
                        className="w-3.5 h-3.5 text-[var(--color-ink-muted)] shrink-0 mt-1 sm:mt-0"
                        aria-hidden="true"
                      />
                    )}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--color-ink-muted)] flex items-center gap-1.5 flex-wrap">
                    <span>{getCategoryLabel(post.category, t)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      {post.authorName}
                      <VerifiedBadge
                        tier={post.authorVerificationTier}
                        isOwnerFallback={post.authorIsOwner}
                        size="sm"
                      />
                    </span>
                  </p>
                </div>

                <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-3 sm:gap-4 text-xs text-[var(--color-ink-muted)] tabular-nums w-full">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span>{formatPostDate(post.createdAt, locale)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="whitespace-nowrap">
                      {post.readTimeMinutes} {t.minRead}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark(post.id);
                    }}
                    aria-label={isSaved ? t.bookmarked : t.bookmark}
                    className="w-9 h-9 rounded-full btn-hd-soft flex items-center justify-center cursor-pointer"
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-4 h-4 text-[var(--color-lapis)]" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
