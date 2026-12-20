import { useEffect, useState } from 'react';
import { Check, MessageSquare, UserPlus, X } from 'lucide-react';
import { getTypeLabel, type Dictionary } from '../lib/i18n';
import {
  getPublicProfile,
  isFollowingUser,
  listPublishedPostsByAuthor,
  toggleFollowUser,
} from '../lib/postsService';
import { getPostTitle } from '../lib/validation';
import type { AppUser, Locale, Post, PublicProfileSummary } from '../types';
import { MediaAvatar } from './MediaAvatar';
import {
  getBadgeDescription,
  getBadgeLabel,
  resolveVerificationTier,
  VerifiedBadge,
} from './VerifiedBadge';
import { SafeImage } from './SafeImage';
import { SocialLinkBadges } from './SocialLinks';

interface PublicProfileModalProps {
  targetUid: string;
  currentUser: AppUser | null;
  locale: Locale;
  t: Dictionary;
  onClose: () => void;
  onRequireAuth: () => void;
  onOpenPost: (post: Post) => void;
  onStartChat: (profile: PublicProfileSummary) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function PublicProfileModal({
  targetUid,
  currentUser,
  locale,
  t,
  onClose,
  onRequireAuth,
  onOpenPost,
  onStartChat,
  onNotify,
}: PublicProfileModalProps) {
  const [profile, setProfile] = useState<PublicProfileSummary | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [busyFollow, setBusyFollow] = useState(false);

  useEffect(() => {
    let active = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    async function load() {
      setLoading(true);
      try {
        const [p, list, followState] = await Promise.all([
          getPublicProfile(targetUid),
          listPublishedPostsByAuthor(targetUid, 24),
          currentUser && currentUser.uid !== targetUid
            ? isFollowingUser(targetUid, currentUser.uid)
            : Promise.resolve(false),
        ]);
        if (!active) return;
        setProfile(p);
        setPosts(list);
        setFollowing(followState);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();

    return () => {
      active = false;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [currentUser, onClose, targetUid]);

  const isSelf = Boolean(currentUser && currentUser.uid === targetUid);
  const totalLikes = posts.reduce((sum, p) => sum + (p.likeCount || 0), 0);
  const badgeTier = profile
    ? resolveVerificationTier(profile.verificationTier, profile.isOwner)
    : '';

  const handleToggleFollow = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!profile || busyFollow) return;
    const next = !following;
    setBusyFollow(true);
    setFollowing(next);
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            followerCount: Math.max(0, (prev.followerCount || 0) + (next ? 1 : -1)),
          }
        : prev,
    );
    try {
      await toggleFollowUser(profile.uid, currentUser.uid, next);
      onNotify(t.followUpdatedToast);
    } catch {
      setFollowing(!next);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              followerCount: Math.max(0, (prev.followerCount || 0) + (next ? -1 : 1)),
            }
          : prev,
      );
      onNotify(t.errSaveFailed, true);
    } finally {
      setBusyFollow(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.viewProfileBtn}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-[32px] surface-card bg-white/95 animate-fade-in"
      >
        {loading ? (
          <div className="p-14 text-center text-sm text-[var(--color-ink-muted)]">
            {t.loading}
          </div>
        ) : !profile ? (
          <div className="p-10 text-center space-y-4">
            <p className="text-sm text-[var(--color-ink-secondary)]">{t.inboxNoUserFound}</p>
            <button
              type="button"
              onClick={onClose}
              className="btn-hd-soft px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        ) : (
          <>
            {/* Original Mindly Playful Cover & Campus-Pass Card */}
            <div className="relative bg-white">
              <div className="relative w-full h-44 sm:h-52 overflow-hidden bg-gradient-to-br from-sky-200 via-amber-100 to-rose-200">
                {profile.coverBgUrl && (
                  <SafeImage
                    src={profile.coverBgUrl}
                    alt={profile.displayName}
                    fallbackType="photo"
                    className="w-full h-full object-cover object-center"
                  />
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.close}
                  className="absolute top-3 right-3 z-20 w-9 h-9 rounded-2xl bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative z-10 px-5 pb-4 -mt-12 text-center">
                <div className="relative inline-block mx-auto mb-2.5">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[24px] bg-gradient-to-br from-amber-300 via-sky-300 to-rose-300 -rotate-3 translate-x-1 translate-y-1 opacity-85"
                  />
                  <div className="relative w-24 h-24 rounded-[24px] overflow-hidden border-4 border-white bg-slate-100 shadow-lg">
                    <MediaAvatar
                      src={profile.photoUrl}
                      name={profile.displayName}
                      sizeClass="w-full h-full"
                      textClass="text-3xl font-bold"
                      roundedClass="rounded-none"
                      className="w-full h-full"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  <h2 className="editorial-display text-xl sm:text-2xl font-extrabold text-[var(--color-ink)] leading-tight">
                    {profile.displayName}
                  </h2>
                  {badgeTier && (
                    <VerifiedBadge
                      tier={badgeTier}
                      size="lg"
                      title={getBadgeLabel(badgeTier, t)}
                    />
                  )}
                </div>

                <div className="mt-1 flex items-center justify-center gap-2 text-xs text-slate-600 flex-wrap">
                  {profile.username && <span className="font-semibold">@{profile.username}</span>}
                  {profile.accountRole === 'teacher' && (
                    <span className="font-bold text-indigo-700">
                      · {locale === 'km' ? 'គ្រូបង្រៀន' : 'Instructor'}
                    </span>
                  )}
                </div>

                {badgeTier && (
                  <div className="mt-2.5 px-3 py-1 rounded-2xl bg-blue-50 border border-blue-200 text-[11px] font-medium text-blue-950 inline-flex items-center gap-1.5">
                    <VerifiedBadge tier={badgeTier} size="sm" />
                    <span>{getBadgeDescription(badgeTier, t)}</span>
                  </div>
                )}

                {profile.bio && (
                  <p className="mt-2.5 mx-auto max-w-md px-3.5 py-2 rounded-2xl bg-amber-50/75 border border-amber-200/70 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {profile.bio}
                  </p>
                )}

                <div className="mt-3 flex justify-center">
                  <SocialLinkBadges links={profile.socialLinks || []} />
                </div>

                <div className="mt-3.5 grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-sky-50 border border-sky-200/80 py-2 px-2">
                    <div className="text-base font-extrabold text-sky-900 tabular-nums leading-tight">
                      {profile.followerCount || 0}
                    </div>
                    <div className="text-[10.5px] font-semibold text-sky-700">
                      {t.followersLabel}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-rose-50 border border-rose-200/80 py-2 px-2">
                    <div className="text-base font-extrabold text-rose-900 tabular-nums leading-tight">
                      {totalLikes}
                    </div>
                    <div className="text-[10.5px] font-semibold text-rose-700">
                      {t.totalLikesLabel}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-amber-50 border border-amber-200/80 py-2 px-2">
                    <div className="text-base font-extrabold text-amber-900 tabular-nums leading-tight">
                      {posts.length}
                    </div>
                    <div className="text-[10.5px] font-semibold text-amber-700">
                      {t.myPostsTab}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 pb-6 bg-white">
              {!isSelf && (
                <div className="mt-2 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    disabled={busyFollow}
                    onClick={handleToggleFollow}
                    className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                      following ? 'btn-hd-soft text-emerald-700' : 'btn-hd-primary'
                    }`}
                  >
                    {following ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{t.followingBtn}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>{t.followBtn}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartChat(profile)}
                    className="btn-hd-soft inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    <span>{t.sendMessageBtn}</span>
                  </button>
                </div>
              )}

              {/* Author's Published Posts */}
              <div className="mt-5 pt-4 border-t border-[var(--color-line)] space-y-3">
                <h3 className="text-xs font-bold text-[var(--color-ink-secondary)]">
                  {t.userPostsTitle} ({posts.length})
                </h3>
                {posts.length === 0 ? (
                  <p className="text-xs text-[var(--color-ink-muted)] py-6 text-center">
                    {t.userNoPublishedPosts}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {posts.map((p) => {
                      const title = getPostTitle(p, locale);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenPost(p);
                          }}
                          className="text-left rounded-2xl bg-[var(--color-paper)] border border-[var(--color-line)] p-2 hover:border-blue-300 transition-colors cursor-pointer"
                        >
                          <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-2">
                            <SafeImage
                              src={p.coverImageUrl}
                              alt={title}
                              fallbackType={p.type}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="text-[10px] font-semibold text-[var(--color-lapis)]">
                            {getTypeLabel(p.type, t)}
                          </div>
                          <p className="text-xs font-bold text-[var(--color-ink)] line-clamp-2 leading-snug mt-0.5">
                            {title}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
