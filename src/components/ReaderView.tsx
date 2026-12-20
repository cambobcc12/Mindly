import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  FileText,
  Heart,
  Maximize2,
  MessageCircle,
  Pencil,
  Repeat2,
  Trash2,
} from 'lucide-react';
import {
  getCategoryLabel,
  getDifficultyLabel,
  getStatusLabel,
  getTypeLabel,
  type Dictionary,
} from '../lib/i18n';
import { formatPostDate, getPostSummary, getPostTitle } from '../lib/validation';
import type { AppUser, Locale, Post } from '../types';
import { RichContent } from './RichContent';
import { SafeImage } from './SafeImage';
import { VerifiedBadge } from './VerifiedBadge';
import { VideoPlayer } from './VideoPlayer';

interface ReaderViewProps {
  post: Post;
  locale: Locale;
  t: Dictionary;
  user: AppUser | null;
  isBookmarked: boolean;
  isReposted: boolean;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onToggleRepost: (postId: string) => void;
  onOpenComments: (post: Post) => void;
  onEdit: (post: Post) => void;
  onDelete: (postId: string) => Promise<void>;
  onOpenLightbox: (urls: string[], startIndex: number, caption: string) => void;
  onViewProfile?: (uid: string) => void;
}

export function ReaderView({
  post,
  locale,
  t,
  user,
  isBookmarked,
  isReposted,
  isLiked,
  onBack,
  onToggleLike,
  onToggleBookmark,
  onToggleRepost,
  onOpenComments,
  onEdit,
  onDelete,
  onOpenLightbox,
  onViewProfile,
}: ReaderViewProps) {
  const [progress, setProgress] = useState(0);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const title = getPostTitle(post, locale);
  const summary = getPostSummary(post, locale);
  const canManage = Boolean(user && (user.uid === post.authorId || user.isAdmin));

  const allImages = [
    ...(post.coverImageUrl ? [post.coverImageUrl] : []),
    ...post.galleryUrls.filter((u) => u && u !== post.coverImageUrl),
  ];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [post.id]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(100);
      } else {
        setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(post.id);
    } finally {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <article className="animate-fade-in">
      {/* Subtle Top Reading Progress Glow */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none"
      >
        <div
          className="h-full bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-700 transition-transform duration-150 origin-left"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>

      <div className="max-w-[1280px] mx-auto px-2.5 sm:px-5 md:px-10 py-4 sm:py-6 md:py-10">
        <button
          type="button"
          onClick={onBack}
          className="btn-hd-soft inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold mb-4 sm:mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.back}</span>
        </button>

        {/* Moderation Notice Banner (for pending/rejected posts) */}
        {post.status !== 'published' && (
          <div
            className={`mb-5 sm:mb-6 rounded-2xl sm:rounded-3xl border px-4 sm:px-6 py-4 text-xs sm:text-sm ${
              post.status === 'rejected'
                ? 'border-rose-300 bg-rose-50 text-rose-950 shadow-[0_8px_22px_-12px_rgba(225,29,72,0.28)]'
                : 'border-amber-200 bg-amber-50/90 text-amber-950'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  post.status === 'rejected'
                    ? 'bg-rose-600 text-white'
                    : 'bg-amber-500 text-white'
                }`}
              >
                {post.status === 'rejected'
                  ? t.rejectedNoticeTitle
                  : getStatusLabel(post.status, t)}
              </span>
              {post.status === 'pending' && (
                <span className="text-amber-900">{t.pendingNotice}</span>
              )}
              {post.status === 'rejected' && (
                <span className="font-semibold text-rose-900">{t.rejectedNoticeDesc}</span>
              )}
            </div>
            {post.reviewNote && (
              <p
                className={`mt-2.5 text-xs sm:text-sm leading-relaxed rounded-2xl px-3.5 py-2.5 ${
                  post.status === 'rejected'
                    ? 'bg-white/90 border border-rose-200 text-rose-950'
                    : 'bg-white/75 border border-amber-200 text-amber-950'
                }`}
              >
                <span className="font-bold">{t.reviewNoteLabel}:</span> {post.reviewNote}
              </p>
            )}
          </div>
        )}

        {/* Rounded Asymmetric Reading Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Main Reading Card */}
          <div className="lg:col-span-8 space-y-5 sm:space-y-8">
            <div className="rounded-3xl sm:rounded-[32px] surface-card p-4 sm:p-7 md:p-9">
              <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)] mb-3 sm:mb-4">
                <span className="font-bold text-[var(--color-lapis)]">
                  {getTypeLabel(post.type, t)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{getCategoryLabel(post.category, t)}</span>
                {post.type === 'lesson' && post.difficulty !== 'none' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{getDifficultyLabel(post.difficulty, t)}</span>
                  </>
                )}
              </div>

              <h1 className="editorial-display text-[1.45rem] sm:text-3xl md:text-4xl leading-[1.48] font-bold text-[var(--color-ink)]">
                {title}
              </h1>

              {summary && (
                <p className="mt-3 sm:mt-4 text-[0.95rem] sm:text-lg text-[var(--color-ink-secondary)] leading-relaxed">
                  {summary}
                </p>
              )}

              {/* Video Player OR Cover Image */}
              {post.videoUrl ? (
                <div className="mt-7">
                  <VideoPlayer url={post.videoUrl} title={title} />
                </div>
              ) : (
                post.coverImageUrl && (
                  <figure className="mt-7">
                    <div
                      onClick={() => onOpenLightbox(allImages, 0, title)}
                      className="relative aspect-[16/10] w-full rounded-3xl overflow-hidden bg-[var(--color-paper-muted)] cursor-pointer group"
                    >
                      <SafeImage
                        src={post.coverImageUrl}
                        alt={title}
                        fallbackType={post.type}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="absolute bottom-3.5 right-3.5 w-10 h-10 rounded-full bg-slate-950/65 backdrop-blur-md text-white flex items-center justify-center">
                        <Maximize2 className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                    <figcaption className="mt-2.5 text-xs italic text-[var(--color-ink-muted)] px-1">
                      {t.figureLabel} 1 — {title}
                    </figcaption>
                  </figure>
                )
              )}

              <div className="mt-8">
                <RichContent content={post.body} />
              </div>

              {allImages.length > 1 && (
                <section className="mt-10 pt-8 border-t border-[var(--color-line)]">
                  <h2 className="editorial-display text-xl font-bold text-[var(--color-ink)] mb-4">
                    {t.navGallery} ({allImages.length})
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    {allImages.map((url, idx) => (
                      <button
                        key={`${url}_${idx}`}
                        type="button"
                        onClick={() => onOpenLightbox(allImages, idx, title)}
                        className="aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--color-paper-muted)] cursor-pointer group"
                      >
                        <SafeImage
                          src={url}
                          alt={`${title} ${idx + 1}`}
                          fallbackType="photo"
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.05]"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Compact On-Demand Action Bar (Comment opens Frosted Glass Drawer!) */}
              {post.status === 'published' && (
                <div className="mt-9 pt-5 border-t border-[var(--color-line)] flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-all tabular-nums ${
                      isLiked
                        ? 'bg-rose-600 text-white shadow-[0_8px_18px_-6px_rgba(225,29,72,0.55)]'
                        : 'btn-hd-soft'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
                    <span>{post.likeCount || 0}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenComments(post)}
                    className="btn-hd-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer tabular-nums"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {t.openCommentsBtn} ({post.commentCount})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleRepost(post.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                      isReposted
                        ? 'bg-emerald-600 text-white shadow-[0_8px_18px_-6px_rgba(5,150,105,0.55)]'
                        : 'btn-hd-soft'
                    }`}
                  >
                    <Repeat2 className="w-4 h-4" aria-hidden="true" />
                    <span>{isReposted ? t.repostedBtn : t.repostBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(post.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                      isBookmarked ? 'bg-sky-600 text-white' : 'btn-hd-soft'
                    }`}
                  >
                    {isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Bookmark className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{isBookmarked ? t.bookmarked : t.bookmark}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Rounded Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="rounded-3xl surface-card p-6">
              <dl className="divide-y divide-[var(--color-line)] text-sm">
                <div className="py-3 flex justify-between items-center gap-4">
                  <dt className="text-[var(--color-ink-muted)]">{t.publishedBy}</dt>
                  <dd className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-ink)] text-right">
                    {onViewProfile ? (
                      <button
                        type="button"
                        onClick={() => onViewProfile(post.authorId)}
                        className="hover:text-[var(--color-lapis)] hover:underline cursor-pointer transition-colors"
                      >
                        {post.authorName}
                      </button>
                    ) : (
                      <span>{post.authorName}</span>
                    )}
                    <VerifiedBadge
                      tier={post.authorVerificationTier}
                      isOwnerFallback={post.authorIsOwner}
                      size="md"
                    />
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[var(--color-ink-muted)]">{t.publishedOn}</dt>
                  <dd className="text-[var(--color-ink)] tabular-nums text-right">
                    {formatPostDate(post.createdAt, locale)}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[var(--color-ink-muted)]">{t.fieldReadTime}</dt>
                  <dd className="text-[var(--color-ink)] tabular-nums text-right">
                    {post.readTimeMinutes} {t.minRead}
                  </dd>
                </div>
                {post.type === 'lesson' && post.difficulty !== 'none' && (
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[var(--color-ink-muted)]">{t.level}</dt>
                    <dd className="text-[var(--color-ink)] text-right">
                      {getDifficultyLabel(post.difficulty, t)}
                    </dd>
                  </div>
                )}
              </dl>

              <button
                type="button"
                onClick={() => onToggleBookmark(post.id)}
                className={`mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold cursor-pointer ${
                  isBookmarked ? 'btn-hd-primary' : 'btn-hd-soft'
                }`}
              >
                {isBookmarked ? (
                  <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isBookmarked ? t.bookmarked : t.bookmark}</span>
              </button>
            </div>

            {post.attachmentUrl && (
              <div className="rounded-3xl surface-card p-6">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-blue-50 text-[var(--color-lapis)] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs text-[var(--color-ink-muted)] tabular-nums mb-1">
                      {post.attachmentType !== 'NONE' ? post.attachmentType : 'LINK'}
                      {post.attachmentSizeLabel && ` · ${post.attachmentSizeLabel}`}
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--color-ink)] leading-snug break-words">
                      {post.attachmentName || t.openDocument}
                    </h3>
                  </div>
                </div>
                <a
                  href={post.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-semibold btn-hd-primary"
                >
                  <span>{t.downloadResource}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}

            {canManage && (
              <div className="rounded-3xl surface-card p-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => onEdit(post)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold btn-hd-soft cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.edit}</span>
                </button>

                {confirmingDelete ? (
                  <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 space-y-3">
                    <p className="text-xs text-[var(--color-crimson)] font-semibold">
                      {t.confirmDelete}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConfirmDelete}
                        disabled={deleting}
                        className="flex-1 px-3 py-2 rounded-full text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                      >
                        {t.delete}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(false)}
                        className="flex-1 px-3 py-2 rounded-full text-xs font-semibold btn-hd-soft cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold btn-hd-soft text-[var(--color-crimson)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.delete}</span>
                  </button>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
}
