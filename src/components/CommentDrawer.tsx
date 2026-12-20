import { useEffect, useMemo, useState } from 'react';
import { CornerDownRight, Heart, MessageSquare, Trash2, X } from 'lucide-react';
import { isQuotaError } from '../lib/firebase';
import type { Dictionary } from '../lib/i18n';
import { uploadAudioBlob, uploadImageFile } from '../lib/mediaService';
import {
  addComment,
  deleteComment,
  listComments,
  listMyCommentReactionIds,
  toggleCommentLike,
} from '../lib/postsService';
import { formatPostDate, getPostTitle } from '../lib/validation';
import type { AppUser, CommentItem, Locale, Post } from '../types';
import { DiamondBadge } from './DiamondBadge';
import { GlassCommentBox, type UnifiedComposePayload } from './GlassCommentBox';
import { MediaAvatar } from './MediaAvatar';
import { SafeImage } from './SafeImage';
import { VerifiedBadge } from './VerifiedBadge';
import { VoiceAudioPlayer } from './VoiceAudioPlayer';

interface CommentDrawerProps {
  post: Post;
  locale: Locale;
  t: Dictionary;
  user: AppUser | null;
  onClose: () => void;
  onRequireAuth: () => void;
  onViewProfile: (uid: string) => void;
  onOpenImage: (url: string, caption: string) => void;
  onCommentCountChange: (postId: string, delta: number) => void;
  onCommentAdded?: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function CommentDrawer({
  post,
  locale,
  t,
  user,
  onClose,
  onRequireAuth,
  onViewProfile,
  onOpenImage,
  onCommentCountChange,
  onCommentAdded,
  onNotify,
}: CommentDrawerProps) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyTarget, setReplyTarget] = useState<CommentItem | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const postTitle = getPostTitle(post, locale);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const list = await listComments(post.id);
        if (!active) return;
        setComments(list);
        if (user && list.length > 0) {
          const mine = await listMyCommentReactionIds(
            post.id,
            list.map((c) => c.id),
            user.uid,
          );
          if (active) setLikedIds(mine);
        }
      } catch {
        if (active) setComments([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [post.id, user]);

  // Sort top-level comments: MOST reacted floats to the very top!
  const { topLevel, repliesByParent, topCommentId } = useMemo(() => {
    const parents: CommentItem[] = [];
    const byParent = new Map<string, CommentItem[]>();
    const existingIds = new Set(comments.map((c) => c.id));

    for (const c of comments) {
      if (c.parentCommentId && existingIds.has(c.parentCommentId)) {
        const arr = byParent.get(c.parentCommentId) || [];
        arr.push(c);
        byParent.set(c.parentCommentId, arr);
      } else {
        parents.push(c);
      }
    }

    parents.sort((a, b) => {
      const likeDiff = (b.likeCount || 0) - (a.likeCount || 0);
      if (likeDiff !== 0) return likeDiff;
      const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return bMs - aMs;
    });

    for (const [key, arr] of byParent.entries()) {
      arr.sort((a, b) => {
        const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return aMs - bMs;
      });
      byParent.set(key, arr);
    }

    let maxLikes = 0;
    let bestId = '';
    for (const c of comments) {
      if ((c.likeCount || 0) > maxLikes) {
        maxLikes = c.likeCount || 0;
        bestId = c.id;
      }
    }

    return {
      topLevel: parents,
      repliesByParent: byParent,
      topCommentId: maxLikes >= 1 ? bestId : '',
    };
  }, [comments]);

  const handleSend = async (payload: UnifiedComposePayload) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setSubmitting(true);
    try {
      let imageUrl = '';
      let audioUrl = '';

      if (payload.imageFile) {
        imageUrl = await uploadImageFile(user, payload.imageFile, 900);
      }
      if (payload.audioBlob) {
        audioUrl = await uploadAudioBlob(user, payload.audioBlob);
      }

      const parentId = replyTarget
        ? replyTarget.parentCommentId || replyTarget.id
        : '';
      const replyName = replyTarget ? replyTarget.authorName : '';

      const created = await addComment(post.id, user, {
        text: payload.text,
        imageUrl,
        audioUrl,
        audioDurationSec: payload.audioDurationSec,
        parentCommentId: parentId,
        replyToName: replyName,
        postTitle,
      });

      setComments((prev) => [...prev, created]);
      setCommentText('');
      setReplyTarget(null);
      onCommentCountChange(post.id, 1);
      onCommentAdded?.();
      onNotify(t.toastCommentAdded);
    } catch (err) {
      onNotify(isQuotaError(err) ? t.errQuotaExceeded : t.mediaUploadError, true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = async (cmt: CommentItem) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    const alreadyLiked = likedIds.has(cmt.id);
    const shouldLike = !alreadyLiked;

    setLikedIds((prev) => {
      const next = new Set(prev);
      if (shouldLike) next.add(cmt.id);
      else next.delete(cmt.id);
      return next;
    });
    setComments((prev) =>
      prev.map((c) =>
        c.id === cmt.id
          ? { ...c, likeCount: Math.max(0, (c.likeCount || 0) + (shouldLike ? 1 : -1)) }
          : c,
      ),
    );

    try {
      await toggleCommentLike(post.id, cmt.id, user.uid, shouldLike);
    } catch (err) {
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (alreadyLiked) next.add(cmt.id);
        else next.delete(cmt.id);
        return next;
      });
      setComments((prev) =>
        prev.map((c) =>
          c.id === cmt.id
            ? { ...c, likeCount: Math.max(0, (c.likeCount || 0) + (alreadyLiked ? 1 : -1)) }
            : c,
        ),
      );
      onNotify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
    }
  };

  const handleDelete = async (cmt: CommentItem) => {
    try {
      await deleteComment(post.id, cmt.id, cmt.authorId, user?.uid);
      setComments((prev) => prev.filter((c) => c.id !== cmt.id));
      onCommentCountChange(post.id, -1);
      onCommentAdded?.();
      onNotify(t.toastCommentDeleted);
    } catch (err) {
      onNotify(isQuotaError(err) ? t.errQuotaExceeded : t.errSaveFailed, true);
    }
  };

  const renderCommentCard = (cmt: CommentItem, isReply = false) => {
    const canDel = Boolean(user && (user.uid === cmt.authorId || user.isAdmin));
    const liked = likedIds.has(cmt.id);
    const isTopDiamond = cmt.id === topCommentId && (cmt.likeCount || 0) >= 1;

    return (
      <div
        key={cmt.id}
        className={`rounded-xl p-2 flex items-start gap-2 transition-all ${
          isTopDiamond
            ? 'bg-gradient-to-br from-sky-50 via-cyan-50/75 to-blue-50/90 border border-sky-300 shadow-[0_4px_14px_-6px_rgba(14,165,233,0.38)]'
            : isReply
              ? 'bg-slate-50/90 border border-slate-200/80'
              : 'bg-[var(--color-paper)] border border-[var(--color-line)]'
        }`}
      >
        {/* Clickable Commenter Avatar */}
        <button
          type="button"
          onClick={() => onViewProfile(cmt.authorId)}
          aria-label={`${t.viewProfileBtn}: ${cmt.authorName}`}
          className="cursor-pointer shrink-0 rounded-full hover:scale-105 transition-transform"
        >
          <MediaAvatar
            src={cmt.authorPhotoUrl}
            name={cmt.authorName}
            sizeClass={isReply ? 'w-6 h-6' : 'w-7 h-7'}
            textClass="text-[10px]"
            className="border border-white shadow-sm"
          />
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          {/* Header: Name + @username + Verified + Radiant Diamond + Delete */}
          <div className="flex items-start justify-between gap-1.5">
            <div className="min-w-0 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => onViewProfile(cmt.authorId)}
                className="inline-flex items-center gap-0.5 font-bold text-[var(--color-ink)] hover:text-[var(--color-lapis)] cursor-pointer truncate max-w-[140px]"
              >
                <span className="truncate">{cmt.authorName}</span>
                {cmt.authorIsOwner && (
                  <VerifiedBadge size="sm" title={t.ownerVerifiedLabel} />
                )}
              </button>

              {cmt.authorUsername && (
                <button
                  type="button"
                  onClick={() => onViewProfile(cmt.authorId)}
                  className="text-[11px] text-[var(--color-lapis)]/85 hover:underline cursor-pointer"
                >
                  @{cmt.authorUsername}
                </button>
              )}

              {isTopDiamond && <DiamondBadge size="sm" title={t.topDiamondLabel} />}

              <span aria-hidden="true" className="text-[var(--color-ink-muted)]">
                ·
              </span>
              <span className="text-[11px] text-[var(--color-ink-muted)] tabular-nums">
                {formatPostDate(cmt.createdAt, locale)}
              </span>
            </div>

            {canDel && (
              <button
                type="button"
                onClick={() => handleDelete(cmt)}
                aria-label={t.delete}
                className="p-1 rounded-full text-[var(--color-ink-muted)] hover:bg-rose-50 hover:text-[var(--color-crimson)] transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {isReply && cmt.replyToName && (
            <p className="text-[11px] text-[var(--color-lapis)] font-medium">
              ↳ {cmt.replyToName}
            </p>
          )}

          {/* Comment Text */}
          {cmt.text && (
            <p className="text-[12.5px] sm:text-[13px] text-[var(--color-ink)] leading-relaxed whitespace-pre-line break-words">
              {cmt.text}
            </p>
          )}

          {/* Attached Photo (sent together with text!) */}
          {cmt.imageUrl && (
            <button
              type="button"
              onClick={() => onOpenImage(cmt.imageUrl, cmt.authorName)}
              className="block rounded-xl overflow-hidden border border-slate-200 max-w-[168px] cursor-pointer hover:opacity-95 transition-opacity"
            >
              <SafeImage
                src={cmt.imageUrl}
                alt={cmt.authorName}
                fallbackType="photo"
                className="w-full max-h-36 object-cover"
              />
            </button>
          )}

          {/* Attached Voice Recording (sent together with text/photo!) */}
          {cmt.audioUrl && (
            <div className="pt-0.5">
              <VoiceAudioPlayer src={cmt.audioUrl} durationSec={cmt.audioDurationSec} />
            </div>
          )}

          {/* Actions: Like / Reaction + Reply */}
          <div className="flex items-center gap-2 text-[10.5px] font-semibold">
            <button
              type="button"
              onClick={() => handleToggleLike(cmt)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full cursor-pointer transition-all tabular-nums ${
                liked
                  ? 'bg-rose-50 text-rose-600 border border-rose-200'
                  : 'text-[var(--color-ink-muted)] hover:bg-slate-200/60 hover:text-[var(--color-ink)]'
              }`}
            >
              <Heart className={`w-3 h-3 ${liked ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{cmt.likeCount || 0}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!user) {
                  onRequireAuth();
                  return;
                }
                setReplyTarget(cmt);
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[var(--color-ink-muted)] hover:bg-blue-50 hover:text-[var(--color-lapis)] cursor-pointer transition-colors"
            >
              <CornerDownRight className="w-3 h-3" aria-hidden="true" />
              <span>{t.replyBtn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.discussionTitle}
    >
      <button
        type="button"
        aria-label={t.close}
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] animate-fade-backdrop cursor-pointer"
      />

      <section className="relative z-10 w-full md:w-[340px] lg:w-[360px] max-h-[60dvh] md:max-h-[min(520px,calc(100dvh-2.5rem))] md:h-[min(520px,calc(100dvh-2.5rem))] md:self-end md:m-4 rounded-t-3xl md:rounded-3xl bg-white/95 backdrop-blur-2xl border border-white/90 shadow-[0_-12px_40px_-14px_rgba(15,23,42,0.32)] md:shadow-[0_18px_48px_-16px_rgba(15,23,42,0.32)] flex flex-col overflow-hidden animate-slide-up-sheet md:animate-slide-in-right">
        <div className="md:hidden pt-2 flex justify-center">
          <span className="w-9 h-1 rounded-full bg-slate-300" aria-hidden="true" />
        </div>

        {/* Compact Drawer Header */}
        <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="editorial-display text-sm font-bold text-[var(--color-ink)] flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[var(--color-lapis)] shrink-0" aria-hidden="true" />
              <span>{t.discussionTitle}</span>
              <span className="text-[11px] font-medium text-[var(--color-ink-muted)] tabular-nums">
                ({comments.length})
              </span>
            </h2>
            <p className="text-[10.5px] text-[var(--color-ink-muted)] truncate">
              {postTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[var(--color-ink)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Threaded Comments Scroll Area */}
        <div className="flex-1 overflow-y-auto px-2.5 sm:px-3 py-2.5 space-y-2">
          {loading ? (
            <p className="py-8 text-center text-xs text-[var(--color-ink-muted)]">{t.loading}</p>
          ) : topLevel.length === 0 ? (
            <div className="py-8 text-center space-y-1.5">
              <MessageSquare className="w-6 h-6 mx-auto text-slate-300" aria-hidden="true" />
              <p className="text-xs text-[var(--color-ink-muted)]">{t.noComments}</p>
            </div>
          ) : (
            topLevel.map((cmt) => {
              const replies = repliesByParent.get(cmt.id) || [];
              return (
                <div key={cmt.id} className="space-y-1.5">
                  {renderCommentCard(cmt, false)}
                  {replies.length > 0 && (
                    <div className="ml-5 pl-2 border-l-2 border-sky-100 space-y-1.5">
                      {replies.map((rep) => renderCommentCard(rep, true))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Compact Frosted Ice-Glass Unified Composer */}
        <div className="px-2.5 pt-1.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] border-t border-slate-100 bg-white/95">
          {user ? (
            <GlassCommentBox
              value={commentText}
              onChange={setCommentText}
              onSend={handleSend}
              submitting={submitting}
              locale={locale}
              t={t}
              replyingToName={replyTarget?.authorName}
              onCancelReply={() => setReplyTarget(null)}
              onNotify={onNotify}
              compact
            />
          ) : (
            <div className="rounded-2xl glass-composer px-3 py-2.5 flex items-center justify-between gap-2 text-white">
              <p className="text-[11px] text-cyan-50/95">{t.signInToComment}</p>
              <button
                type="button"
                onClick={onRequireAuth}
                className="glass-send-orb px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer shrink-0"
              >
                {t.signIn}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
