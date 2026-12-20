import {
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  FileText,
  Maximize2,
  Play,
} from 'lucide-react';
import {
  getCategoryLabel,
  getDifficultyLabel,
  getTypeLabel,
  type Dictionary,
} from '../lib/i18n';
import { formatPostDate, getPostSummary, getPostTitle } from '../lib/validation';
import type { Locale, Post, PostType } from '../types';
import { SafeImage } from './SafeImage';
import { VerifiedBadge } from './VerifiedBadge';

interface CategoryViewProps {
  type: PostType;
  posts: Post[];
  locale: Locale;
  t: Dictionary;
  bookmarkedIds: Set<string>;
  onOpenPost: (post: Post) => void;
  onToggleBookmark: (postId: string) => void;
  onOpenLightbox: (urls: string[], startIndex: number, caption: string) => void;
}

export function CategoryView({
  type,
  posts,
  locale,
  t,
  bookmarkedIds,
  onOpenPost,
  onToggleBookmark,
  onOpenLightbox,
}: CategoryViewProps) {
  const sectionTitle = getTypeLabel(type, t);

  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-5 md:px-10 py-4 sm:py-6 md:py-10 animate-fade-in">
      <div className="rounded-3xl surface-card px-4 py-4 sm:px-8 sm:py-5 flex items-baseline justify-between gap-4 mb-5 sm:mb-8">
        <h1 className="editorial-display text-xl sm:text-3xl font-bold text-[var(--color-ink)]">
          {sectionTitle}
        </h1>
        <span className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums whitespace-nowrap">
          {posts.length} {locale === 'km' ? 'មាតិកា' : 'items'}
        </span>
      </div>

      {/* Specialized Document Archive: Mobile Cards + Desktop Table */}
      {type === 'document' && (
        <>
          {/* Mobile stacked rounded document cards */}
          <div className="md:hidden space-y-3">
            {posts.map((post) => {
              const title = getPostTitle(post, locale);
              const summary = getPostSummary(post, locale);
              const saved = bookmarkedIds.has(post.id);
              return (
                <div
                  key={post.id}
                  onClick={() => onOpenPost(post)}
                  className="rounded-3xl surface-card p-4 space-y-3 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-2xl bg-blue-50 text-[var(--color-lapis)] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-[0.95rem] text-[var(--color-ink)] leading-snug">
                        {title}
                      </h2>
                      {summary && (
                        <p className="mt-1 text-xs text-[var(--color-ink-secondary)] line-clamp-2 leading-relaxed">
                          {summary}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)] tabular-nums pt-1 border-t border-[var(--color-line)]">
                    <span>{getCategoryLabel(post.category, t)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[var(--color-ink)]">
                      {post.attachmentType !== 'NONE' ? post.attachmentType : 'NOTE'}
                    </span>
                    {post.attachmentSizeLabel && <span>· {post.attachmentSizeLabel}</span>}
                    <span aria-hidden="true">·</span>
                    <span>{formatPostDate(post.createdAt, locale)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(post.id);
                      }}
                      aria-label={saved ? t.bookmarked : t.bookmark}
                      className="w-10 h-10 rounded-full btn-hd-soft flex items-center justify-center cursor-pointer shrink-0"
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4 text-[var(--color-lapis)]" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                    {post.attachmentUrl ? (
                      <a
                        href={post.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold btn-hd-primary"
                      >
                        <span>{t.openDocument}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="flex-1 text-center px-4 py-2.5 rounded-full text-xs font-semibold btn-hd-soft">
                        {t.readMore}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop/Tablet Archive Table */}
          <div className="hidden md:block rounded-3xl surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-line)] bg-slate-50/70 text-xs font-semibold text-[var(--color-ink-muted)]">
                  <th className="py-4 pl-6 pr-4">{t.documentsColumnTitle}</th>
                  <th className="py-4 px-4 whitespace-nowrap">{t.documentsColumnCategory}</th>
                  <th className="py-4 px-4 whitespace-nowrap">{t.documentsColumnFormat}</th>
                  <th className="py-4 px-4 whitespace-nowrap">{t.publishedOn}</th>
                  <th className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                    {t.documentsColumnAction}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)]">
                {posts.map((post) => {
                  const title = getPostTitle(post, locale);
                  const summary = getPostSummary(post, locale);
                  const saved = bookmarkedIds.has(post.id);
                  return (
                    <tr
                      key={post.id}
                      onClick={() => onOpenPost(post)}
                      className="hover:bg-blue-50/50 transition-colors cursor-pointer"
                    >
                      <td className="py-5 pl-6 pr-4 max-w-md">
                        <div className="flex items-start gap-3">
                          <span className="w-9 h-9 rounded-2xl bg-blue-50 text-[var(--color-lapis)] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <div>
                            <div className="font-semibold text-[var(--color-ink)] leading-snug">
                              {title}
                            </div>
                            {summary && (
                              <p className="mt-1 text-xs text-[var(--color-ink-secondary)] line-clamp-1">
                                {summary}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-4 text-xs text-[var(--color-ink-secondary)] whitespace-nowrap">
                        {getCategoryLabel(post.category, t)}
                      </td>
                      <td className="py-5 px-4 text-xs tabular-nums whitespace-nowrap text-[var(--color-ink)] font-medium">
                        {post.attachmentType !== 'NONE' ? post.attachmentType : 'NOTE'}
                        {post.attachmentSizeLabel && (
                          <span className="text-[var(--color-ink-muted)] font-normal">
                            {' '}
                            · {post.attachmentSizeLabel}
                          </span>
                        )}
                      </td>
                      <td className="py-5 px-4 text-xs text-[var(--color-ink-muted)] tabular-nums whitespace-nowrap">
                        {formatPostDate(post.createdAt, locale)}
                      </td>
                      <td className="py-5 pl-4 pr-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleBookmark(post.id);
                            }}
                            aria-label={saved ? t.bookmarked : t.bookmark}
                            className="w-9 h-9 rounded-full btn-hd-soft flex items-center justify-center cursor-pointer"
                          >
                            {saved ? (
                              <BookmarkCheck className="w-4 h-4 text-[var(--color-lapis)]" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                          {post.attachmentUrl ? (
                            <a
                              href={post.attachmentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold btn-hd-primary"
                            >
                              <span>{t.openDocument}</span>
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="px-4 py-2 rounded-full text-xs font-semibold btn-hd-soft">
                              {t.readMore}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}

      {/* Specialized Photo Gallery Grid */}
      {type === 'photo' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 items-stretch">
          {posts.map((post, idx) => {
            const title = getPostTitle(post, locale);
            const summary = getPostSummary(post, locale);
            const allImages = [
              ...(post.coverImageUrl ? [post.coverImageUrl] : []),
              ...post.galleryUrls.filter((u) => u && u !== post.coverImageUrl),
            ];
            return (
              <figure
                key={post.id}
                className="rounded-3xl surface-card p-3.5 sm:p-5 flex flex-col h-full hover:-translate-y-1 transition-all duration-200"
              >
                <div
                  onClick={() => onOpenPost(post)}
                  className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[var(--color-paper-muted)] group cursor-pointer"
                >
                  <SafeImage
                    src={post.coverImageUrl}
                    alt={title}
                    fallbackType="photo"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  {allImages.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenLightbox(allImages, 0, title);
                      }}
                      aria-label={t.viewGallery}
                      className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-slate-950/70 backdrop-blur-md text-white hover:bg-slate-950/90 transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <figcaption
                  onClick={() => onOpenPost(post)}
                  className="mt-4 cursor-pointer flex-1 flex flex-col"
                >
                  <div className="text-xs text-[var(--color-ink-muted)] tabular-nums mb-1.5">
                    <span className="font-semibold text-[var(--color-lapis)]">
                      {t.figureLabel} {idx + 1}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {Math.max(1, allImages.length)} {t.galleryPhotosCount}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{getCategoryLabel(post.category, t)}</span>
                  </div>
                  <h2 className="editorial-display text-lg font-bold text-[var(--color-ink)] hover:text-[var(--color-lapis)] transition-colors">
                    {title}
                  </h2>
                  {summary && (
                    <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)] leading-relaxed line-clamp-2 flex-1">
                      {summary}
                    </p>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Rounded HD Grid for Lessons, Articles & Videos */}
      {(type === 'lesson' || type === 'article' || type === 'video') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 items-stretch">
          {posts.map((post) => {
            const title = getPostTitle(post, locale);
            const summary = getPostSummary(post, locale);
            const saved = bookmarkedIds.has(post.id);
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
                    <span className="w-13 h-13 rounded-full btn-hd-primary flex items-center justify-center absolute inset-0 m-auto">
                      <Play className="w-5 h-5 fill-current translate-x-[1px]" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)] mb-2 tabular-nums">
                  <span className="font-semibold text-[var(--color-lapis)]">
                    {getCategoryLabel(post.category, t)}
                  </span>
                  {post.type === 'lesson' && post.difficulty !== 'none' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{getDifficultyLabel(post.difficulty, t)}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>
                    {post.readTimeMinutes} {t.minRead}
                  </span>
                </div>

                <h2 className="editorial-display text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-lapis)] transition-colors leading-snug">
                  {title}
                </h2>

                <p className="mt-2 text-sm text-[var(--color-ink-secondary)] leading-relaxed line-clamp-3 flex-1">
                  {summary}
                </p>

                <div className="mt-4 pt-3 border-t border-[var(--color-line)] flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)] tabular-nums">
                  <span className="inline-flex items-center gap-1 truncate font-medium text-[var(--color-ink)]">
                    <span className="truncate">{post.authorName}</span>
                    <VerifiedBadge
                      tier={post.authorVerificationTier}
                      isOwnerFallback={post.authorIsOwner}
                      size="sm"
                    />
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark(post.id);
                    }}
                    aria-label={saved ? t.bookmarked : t.bookmark}
                    className="w-9 h-9 rounded-full btn-hd-soft flex items-center justify-center cursor-pointer shrink-0"
                  >
                    {saved ? (
                      <BookmarkCheck className="w-4 h-4 text-[var(--color-lapis)]" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
