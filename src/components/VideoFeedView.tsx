import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Heart,
  Loader2,
  Maximize2,
  MessageCircle,
  Minimize2,
  Play,
  Repeat2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getCategoryLabel, type Dictionary } from '../lib/i18n';
import { isMediaRef, useMediaUrl } from '../lib/mediaService';
import { formatPostDate, getPostSummary, getPostTitle } from '../lib/validation';
import { parseSafeVideoUrl } from '../lib/videoUtils';
import type { Locale, Post } from '../types';
import { MediaAvatar } from './MediaAvatar';
import { SafeImage } from './SafeImage';
import { VerifiedBadge } from './VerifiedBadge';

interface VideoFeedViewProps {
  posts: Post[];
  locale: Locale;
  t: Dictionary;
  likedIds: Set<string>;
  bookmarkedIds: Set<string>;
  repostedIds: Set<string>;
  onOpenComments: (post: Post) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onToggleRepost: (postId: string) => void;
  onOpenPost: (post: Post) => void;
  onViewProfile?: (uid: string) => void;
  onBack?: () => void;
}

interface TikTokSlideVideoProps {
  url: string;
  coverUrl: string;
  title: string;
  isActive: boolean;
  muted: boolean;
  fillMode: 'cover' | 'contain';
  onAutoMuted: () => void;
  onToggleMute: () => void;
  onOpenPost: () => void;
  watchLabel: string;
}

function TikTokSlideVideo({
  url,
  coverUrl,
  title,
  isActive,
  muted,
  fillMode,
  onAutoMuted,
  onToggleMute,
  onOpenPost,
  watchLabel,
}: TikTokSlideVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaRef = isMediaRef(url);
  const { resolvedUrl, loading } = useMediaUrl(mediaRef ? url : '');
  const [userPaused, setUserPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [mediaError, setMediaError] = useState(false);

  const parsed = mediaRef ? null : parseSafeVideoUrl(url);
  const playableSrc = mediaRef ? resolvedUrl : parsed?.kind === 'direct' ? parsed.srcUrl : '';

  // Reset manual pause when swiping away so returning auto-plays cleanly
  useEffect(() => {
    if (!isActive) {
      setUserPaused(false);
      const vid = videoRef.current;
      if (vid && !vid.paused) {
        vid.pause();
      }
    }
  }, [isActive]);

  // Keep element muted state in sync with feed toggle
  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      vid.muted = muted;
      vid.volume = muted ? 0 : 1;
    }
  }, [muted]);

  // Auto-play when scrolled into view, auto-pause when scrolled away
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !playableSrc) return;

    if (!isActive || userPaused) {
      if (!vid.paused) vid.pause();
      return;
    }

    let cancelled = false;
    vid.muted = muted;
    vid
      .play()
      .then(() => {
        if (!cancelled) setIsPlaying(true);
      })
      .catch(() => {
        // Browsers often block unmuted autoplay before first interaction — retry muted seamlessly
        if (cancelled) return;
        vid.muted = true;
        onAutoMuted();
        vid
          .play()
          .then(() => {
            if (!cancelled) setIsPlaying(true);
          })
          .catch(() => {
            if (!cancelled) setIsPlaying(false);
          });
      });

    return () => {
      cancelled = true;
    };
  }, [isActive, userPaused, playableSrc, muted, onAutoMuted]);

  const handleTapToggle = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      setUserPaused(false);
      vid.muted = muted;
      vid.volume = muted ? 0 : 1;
      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          vid.muted = true;
          onAutoMuted();
          vid.play().then(() => setIsPlaying(true)).catch(() => {});
        });
    } else {
      setUserPaused(true);
      vid.pause();
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    setFrameLoaded(false);
    setMediaError(false);
  }, [url, playableSrc]);

  if (mediaRef && loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black text-white/75">
        <Loader2 className="w-7 h-7 animate-spin text-sky-400" aria-hidden="true" />
      </div>
    );
  }

  if (playableSrc) {
    return (
      <div
        role="button"
        tabIndex={0}
        aria-label={isPlaying ? 'Pause video' : 'Play video'}
        onClick={handleTapToggle}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            handleTapToggle();
          }
        }}
        className="relative w-full h-full bg-black flex items-center justify-center cursor-pointer select-none focus:outline-none"
      >
        <video
          ref={videoRef}
          src={playableSrc}
          playsInline
          loop
          muted={muted}
          preload="auto"
          onLoadedMetadata={(e) => {
            const video = e.currentTarget;
            if (video.readyState >= 2 && video.currentTime === 0) video.currentTime = 0.001;
          }}
          onLoadedData={() => setFrameLoaded(true)}
          onCanPlay={() => setFrameLoaded(true)}
          onError={() => setMediaError(true)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration && Number.isFinite(v.duration)) {
              setProgressPct(Math.min(100, (v.currentTime / v.duration) * 100));
            }
          }}
          className={`w-full h-full pointer-events-none transition-all duration-200 ${
            fillMode === 'cover' ? 'object-cover' : 'object-contain'
          }`}
        />

        {/* Crisp centered Play indicator ONLY when paused */}
        {!isPlaying && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15">
            <span className="w-16 h-16 rounded-full bg-black/45 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shadow-xl">
              <Play className="w-7 h-7 fill-current translate-x-[2px]" aria-hidden="true" />
            </span>
          </div>
        )}

        {/* Ultra-thin 2px progress hairline tucked neatly at bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 bottom-[calc(4.15rem+env(safe-area-inset-bottom))] md:bottom-0 h-[2px] bg-white/15 z-20"
        >
          <div
            className="h-full bg-white/85 transition-[width] duration-150 ease-linear"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    );
  }

  // YouTube / Vimeo embed fallback — centered cleanly above overlay
  if (parsed && (parsed.kind === 'youtube' || parsed.kind === 'vimeo')) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black px-0 pb-20 md:pb-0">
        <div className="w-full aspect-video bg-black">
          <iframe
            src={parsed.embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black">
      <SafeImage
        src={coverUrl}
        alt={title}
        fallbackType="video"
        className="w-full h-full object-cover opacity-90"
      />
      <button
        type="button"
        onClick={onOpenPost}
        aria-label={watchLabel}
        className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
      >
        <Play className="w-7 h-7 fill-current translate-x-[2px]" aria-hidden="true" />
      </button>
    </div>
  );
}

export function VideoFeedView({
  posts,
  locale,
  t,
  likedIds,
  bookmarkedIds,
  repostedIds,
  onOpenComments,
  onToggleLike,
  onToggleBookmark,
  onToggleRepost,
  onOpenPost,
  onViewProfile,
  onBack,
}: VideoFeedViewProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [activeId, setActiveId] = useState<string>(posts[0]?.id || '');
  const [muted, setMuted] = useState(true);
  const [fillMode, setFillMode] = useState<'cover' | 'contain'>('contain');

  // Track which video slide is currently centered in viewport for auto-play / auto-pause
  useEffect(() => {
    const root = scrollerRef.current;
    if (!root || posts.length === 0) return;

    if (!activeId || !posts.some((p) => p.id === activeId)) {
      setActiveId(posts[0].id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let bestId = '';
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestId = (entry.target as HTMLElement).dataset.postId || '';
          }
        }
        if (bestId && bestRatio >= 0.55) {
          setActiveId(bestId);
        }
      },
      { root, threshold: [0.35, 0.55, 0.75, 0.9] },
    );

    slideRefs.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [posts, activeId]);

  const scrollStep = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ top: dir * el.clientHeight, behavior: 'smooth' });
  };

  if (posts.length === 0) {
    return (
      <div className="min-h-[100dvh] md:min-h-[60vh] bg-slate-950 md:bg-transparent flex items-center justify-center px-4 py-20 text-center">
        <div className="rounded-3xl surface-card p-8 space-y-4 max-w-sm w-full">
          <Play className="w-10 h-10 mx-auto text-[var(--color-lapis)]" aria-hidden="true" />
          <p className="text-sm text-[var(--color-ink-secondary)]">{t.videoEmpty}</p>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn-hd-primary px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              {t.back}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full md:max-w-[1280px] md:mx-auto md:px-10 md:py-4 bg-black md:bg-transparent">
      {/* Full-screen vertical snap scroller (edge-to-edge on mobile like TikTok!) */}
      <div
        ref={scrollerRef}
        className="h-[100dvh] md:h-[calc(100dvh-132px)] md:min-h-[540px] w-full overflow-y-auto snap-y snap-mandatory scrollbar-none md:space-y-4 md:rounded-[32px]"
      >
        {posts.map((post, idx) => {
          const title = getPostTitle(post, locale);
          const summary = getPostSummary(post, locale);
          const liked = likedIds.has(post.id);
          const saved = bookmarkedIds.has(post.id);
          const reposted = repostedIds.has(post.id);
          const isSlideActive = activeId === post.id || (idx === 0 && !activeId);

          return (
            <section
              key={post.id}
              data-post-id={post.id}
              ref={(el) => {
                if (el) slideRefs.current.set(post.id, el);
                else slideRefs.current.delete(post.id);
              }}
              className="relative snap-start snap-always h-[100dvh] md:h-[calc(100dvh-132px)] md:min-h-[540px] w-full flex items-center justify-center bg-black md:bg-transparent"
            >
              <div className="relative w-full h-full md:max-w-[460px] md:rounded-[32px] overflow-hidden bg-black md:shadow-[0_24px_60px_-18px_rgba(15,23,42,0.55)] md:border md:border-white/20 flex flex-col justify-between">
                {/* Pure TikTok Video Surface — auto-plays on swipe, tap anywhere to pause/play, ZERO native bar! */}
                <div className="absolute inset-0 bg-black">
                  <TikTokSlideVideo
                    url={post.videoUrl}
                    coverUrl={post.coverImageUrl}
                    title={title}
                    isActive={isSlideActive}
                    muted={muted}
                    fillMode={fillMode}
                    onAutoMuted={() => setMuted(true)}
                    onToggleMute={() => setMuted((prev) => !prev)}
                    onOpenPost={() => onOpenPost(post)}
                    watchLabel={t.watchVideo}
                  />
                </div>

                {/* Top Floating Bar — ultra slim + sleek Sound Toggle */}
                <div className="relative z-10 px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6 flex items-center justify-between gap-2 bg-gradient-to-b from-black/50 via-black/15 to-transparent pointer-events-none">
                  <div className="flex items-center gap-2 pointer-events-auto">
                    {onBack && (
                      <button
                        type="button"
                        onClick={onBack}
                        aria-label={t.back}
                        className="md:hidden w-9 h-9 rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                    )}
                    <span className="px-3 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold">
                      {getCategoryLabel(post.category, t)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 pointer-events-auto">
                    {post.videoUrl && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setFillMode((prev) => (prev === 'cover' ? 'contain' : 'cover'))
                          }
                          aria-label={fillMode === 'cover' ? 'Fit video' : 'Fill screen'}
                          title={
                            locale === 'km'
                              ? fillMode === 'cover'
                                ? 'បង្ហាញស៊ុមពេញ'
                                : 'ពង្រីកពេញអេក្រង់'
                              : fillMode === 'cover'
                                ? 'Fit frame'
                                : 'Fill screen'
                          }
                          className="w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                        >
                          {fillMode === 'cover' ? (
                            <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMuted((prev) => !prev)}
                          aria-label={muted ? 'Unmute' : 'Mute'}
                          className="w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                        >
                          {muted ? (
                            <VolumeX className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </>
                    )}
                    <span className="px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md text-white/90 text-[11px] tabular-nums">
                      {idx + 1} / {posts.length}
                    </span>
                  </div>
                </div>

                {/* Bottom Overlay tucked cleanly above bottom nav bar (NO control bar behind it!) */}
                <div className="relative z-10 px-3.5 sm:px-4 pb-[calc(4.9rem+env(safe-area-inset-bottom))] md:pb-5 pt-16 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end justify-between gap-3 pointer-events-none">
                  {/* Left: Author Name + Verify Badge (NEVER inside image!) & Title */}
                  <div className="min-w-0 flex-1 text-white space-y-1.5 pointer-events-auto">
                    <div className="flex items-center gap-1.5 text-xs text-white/95">
                      <button
                        type="button"
                        onClick={() => onViewProfile?.(post.authorId)}
                        className="font-bold inline-flex items-center gap-1.5 hover:underline cursor-pointer min-w-0"
                      >
                        <span className="truncate">{post.authorName}</span>
                        <VerifiedBadge
                          tier={post.authorVerificationTier}
                          isOwnerFallback={post.authorIsOwner}
                          size="sm"
                        />
                      </button>
                      <span aria-hidden="true" className="text-white/45 shrink-0">
                        ·
                      </span>
                      <span className="text-white/75 shrink-0 tabular-nums text-[11px]">
                        {formatPostDate(post.createdAt, locale)}
                      </span>
                    </div>

                    <h2 className="editorial-display text-[15px] sm:text-lg font-bold leading-[1.58] line-clamp-2 drop-shadow-sm">
                      {title}
                    </h2>

                    {summary && (
                      <p className="text-xs text-white/80 line-clamp-1 leading-relaxed">
                        {summary}
                      </p>
                    )}

                    <div className="pt-0.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenPost(post)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/70 hover:bg-slate-950/85 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold cursor-pointer transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.videoDetailsBtn}</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Clean TikTok-style Action Rail (NO verify badge overlaid on avatar!) */}
                  <div className="flex flex-col items-center gap-2.5 shrink-0 pointer-events-auto">
                    <button
                      type="button"
                      onClick={() => onViewProfile?.(post.authorId)}
                      aria-label={post.authorName}
                      className="cursor-pointer group"
                    >
                      <MediaAvatar
                        src={post.authorPhotoUrl}
                        name={post.authorName}
                        sizeClass="w-10 h-10"
                        textClass="text-sm font-bold"
                        className="border-2 border-white shadow-lg group-hover:scale-105 transition-transform"
                      />
                    </button>

                    {/* Heart Like Button */}
                    <button
                      type="button"
                      onClick={() => onToggleLike(post.id)}
                      className="flex flex-col items-center gap-0.5 text-white cursor-pointer group"
                      aria-label={t.likeBtn}
                    >
                      <span
                        className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all group-hover:scale-105 ${
                          liked
                            ? 'bg-rose-500 border-rose-200 text-white shadow-[0_0_16px_rgba(244,63,94,0.75)]'
                            : 'bg-white/16 hover:bg-white/28 border-white/25 text-white'
                        }`}
                      >
                        <Heart className={`w-4.5 h-4.5 ${liked ? 'fill-current' : ''}`} aria-hidden="true" />
                      </span>
                      <span className="text-[10px] font-semibold tabular-nums">
                        {post.likeCount || 0}
                      </span>
                    </button>

                    {/* Comment Button -> Opens Comment Drawer */}
                    <button
                      type="button"
                      onClick={() => onOpenComments(post)}
                      className="flex flex-col items-center gap-0.5 text-white cursor-pointer group"
                      aria-label={t.openCommentsBtn}
                    >
                      <span className="w-9 h-9 rounded-full bg-white/16 hover:bg-white/28 backdrop-blur-md border border-white/25 flex items-center justify-center transition-transform group-hover:scale-105">
                        <MessageCircle className="w-4.5 h-4.5" aria-hidden="true" />
                      </span>
                      <span className="text-[10px] font-semibold tabular-nums">
                        {post.commentCount}
                      </span>
                    </button>

                    {/* Repost Button */}
                    <button
                      type="button"
                      onClick={() => onToggleRepost(post.id)}
                      className="flex flex-col items-center gap-0.5 text-white cursor-pointer group"
                      aria-label={reposted ? t.repostedBtn : t.repostBtn}
                    >
                      <span
                        className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all group-hover:scale-105 ${
                          reposted
                            ? 'bg-emerald-500 border-emerald-200 text-white shadow-[0_0_16px_rgba(16,185,129,0.7)]'
                            : 'bg-white/16 hover:bg-white/28 border-white/25 text-white'
                        }`}
                      >
                        <Repeat2 className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="text-[10px] font-semibold">{t.repostBtn}</span>
                    </button>

                    {/* Save / Bookmark Button */}
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(post.id)}
                      className="flex flex-col items-center gap-0.5 text-white cursor-pointer group"
                      aria-label={saved ? t.bookmarked : t.bookmark}
                    >
                      <span
                        className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all group-hover:scale-105 ${
                          saved
                            ? 'bg-sky-500 border-sky-200 text-white shadow-[0_0_16px_rgba(14,165,233,0.7)]'
                            : 'bg-white/16 hover:bg-white/28 border-white/25 text-white'
                        }`}
                      >
                        {saved ? (
                          <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Bookmark className="w-4 h-4" aria-hidden="true" />
                        )}
                      </span>
                      <span className="text-[10px] font-semibold">
                        {saved ? t.bookmarked : t.bookmark}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Desktop Prev/Next Video Controls */}
      {posts.length > 1 && (
        <div className="hidden md:flex flex-col gap-2.5 absolute right-14 top-1/2 -translate-y-1/2 z-20">
          <button
            type="button"
            onClick={() => scrollStep(-1)}
            aria-label="Previous video"
            className="w-11 h-11 rounded-full btn-hd-soft flex items-center justify-center cursor-pointer"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollStep(1)}
            aria-label="Next video"
            className="w-11 h-11 rounded-full btn-hd-soft flex items-center justify-center cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
