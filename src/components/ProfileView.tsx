import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  BadgeCheck,
  Bookmark,
  Camera,
  GraduationCap,
  Heart,
  ImagePlus,
  LayoutGrid,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Pencil,
  Play,
  Plus,
  Presentation,
  Repeat2,
  ShieldCheck,
  Smile,
  Trash2,
  X,
} from 'lucide-react';
import { getCourseTitle } from '../lib/coursesService';
import { isQuotaError } from '../lib/firebase';
import { getStatusLabel, getTypeLabel, type Dictionary } from '../lib/i18n';
import { InvalidMediaTypeError, uploadImageFile } from '../lib/mediaService';
import {
  getMyVerificationRequest,
  logSecurityEvent,
  submitVerificationRequest,
  UsernameTakenError,
} from '../lib/postsService';
import {
  formatPostDate,
  getPostTitle,
  isSafeMediaUrl,
  isValidUsername,
  LIMITS,
  normalizeSocialUrl,
  normalizeUsername,
} from '../lib/validation';
import type {
  AccountRole,
  AppUser,
  Course,
  Locale,
  Post,
  UserCommentRef,
  VerificationRequestRecord,
  VerificationTier,
} from '../types';
import { FlagIcon } from './FlagIcon';
import { MediaAvatar } from './MediaAvatar';
import { PWAInstallButton } from './PWAInstallButton';
import { SafeImage } from './SafeImage';
import { getSocialPlatform, SocialLinkBadges } from './SocialLinks';
import { getBadgeDescription, getBadgeLabel, resolveVerificationTier, VerifiedBadge } from './VerifiedBadge';

interface ProfileViewProps {
  user: AppUser;
  myPosts: Post[];
  myCourses?: Course[];
  savedPosts: Post[];
  repostedPosts: Post[];
  myComments: UserCommentRef[];
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  t: Dictionary;
  onBackHome: () => void;
  onOpenPost: (post: Post) => void;
  onOpenPostById: (postId: string) => void;
  onOpenCourse?: (course: Course) => void;
  onCreateCourse?: () => void;
  onEditPost: (post: Post) => void;
  onDeletePost: (postId: string) => Promise<void>;
  onPublishClick: () => void;
  onOwnerVaultClick: () => void;
  ownerVaultUnlocked: boolean;
  pendingCount: number;
  onUpdateProfile: (patch: {
    displayName: string;
    username: string;
    bio: string;
    photoUrl: string;
    coverBgUrl: string;
    accountRole?: AccountRole;
    socialLinks?: string[];
  }) => Promise<void>;
  onOpenImage?: (url: string, caption: string) => void;
  onSignOut: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ProfileView({
  user,
  myPosts,
  myCourses = [],
  savedPosts,
  repostedPosts,
  myComments,
  locale,
  onLocaleChange,
  t,
  onBackHome,
  onOpenPost,
  onOpenPostById,
  onOpenCourse,
  onCreateCourse,
  onEditPost,
  onDeletePost,
  onPublishClick,
  onOwnerVaultClick,
  ownerVaultUnlocked,
  pendingCount,
  onUpdateProfile,
  onOpenImage,
  onSignOut,
  onNotify,
}: ProfileViewProps) {
  const km = locale === 'km';
  const directAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const directCoverInputRef = useRef<HTMLInputElement | null>(null);
  const modalAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const modalCoverInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'posts' | 'courses' | 'saved' | 'reposts' | 'comments'>('posts');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [managePostsOpen, setManagePostsOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [badgeInfoOpen, setBadgeInfoOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  const [draftName, setDraftName] = useState(user.displayName);
  const [draftUsername, setDraftUsername] = useState(user.username);
  const [draftBio, setDraftBio] = useState(user.bio);
  const [draftSocialLinks, setDraftSocialLinks] = useState<string[]>(user.socialLinks || []);
  const [draftAvatar, setDraftAvatar] = useState(user.photoUrl);
  const [draftCover, setDraftCover] = useState(user.coverBgUrl);
  const [draftRole, setDraftRole] = useState<AccountRole>(
    user.accountRole === 'teacher' ? 'teacher' : 'student',
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [verifyReq, setVerifyReq] = useState<VerificationRequestRecord | null>(null);
  const [reqTier, setReqTier] = useState<Exclude<VerificationTier, ''>>('team');
  const [reqReason, setReqReason] = useState('');
  const [submittingVerify, setSubmittingVerify] = useState(false);

  const activeBadgeTier = resolveVerificationTier(user.verificationTier, user.isOwner);
  const isTeacher = user.accountRole === 'teacher' || user.isAdmin;
  const totalLikes = myPosts
    .filter((p) => p.status === 'published')
    .reduce((sum, p) => sum + (p.likeCount || 0), 0);

  useEffect(() => {
    let active = true;
    getMyVerificationRequest(user.uid).then((req) => {
      if (active) setVerifyReq(req);
    });
    return () => {
      active = false;
    };
  }, [user.uid]);

  const openEditProfile = () => {
    setMenuOpen(false);
    setDraftName(user.displayName);
    setDraftUsername(user.username);
    setDraftBio(user.bio);
    setDraftSocialLinks(user.socialLinks || []);
    setDraftAvatar(user.photoUrl);
    setDraftCover(user.coverBgUrl);
    setDraftRole(user.accountRole === 'teacher' ? 'teacher' : 'student');
    setProfileErr('');
    setEditingProfile(true);
  };

  const handleQuickRoleSwitch = async (nextRole: AccountRole) => {
    if (user.accountRole === nextRole) return;
    setSwitchingRole(true);
    try {
      await onUpdateProfile({
        displayName: user.displayName,
        username: user.username,
        bio: user.bio,
        photoUrl: user.photoUrl,
        coverBgUrl: user.coverBgUrl,
        accountRole: nextRole,
      });
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleDirectAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const ref = await uploadImageFile(user, file, 640);
      await onUpdateProfile({
        displayName: user.displayName,
        username: user.username,
        bio: user.bio,
        photoUrl: ref,
        coverBgUrl: user.coverBgUrl,
        accountRole: user.accountRole,
      });
      onNotify(t.avatarUpdatedToast);
    } catch (err) {
      if (err instanceof InvalidMediaTypeError) {
        logSecurityEvent(user.uid, 'invalid_upload', 'low', 'Rejected invalid avatar upload attempt');
      }
      onNotify(isQuotaError(err) ? t.errQuotaExceeded : t.mediaUploadError, true);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleDirectCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingCover(true);
    try {
      const ref = await uploadImageFile(user, file, 1280);
      await onUpdateProfile({
        displayName: user.displayName,
        username: user.username,
        bio: user.bio,
        photoUrl: user.photoUrl,
        coverBgUrl: ref,
        accountRole: user.accountRole,
      });
      onNotify(t.coverUpdatedToast);
    } catch (err) {
      if (err instanceof InvalidMediaTypeError) {
        logSecurityEvent(user.uid, 'invalid_upload', 'low', 'Rejected invalid cover upload attempt');
      }
      onNotify(isQuotaError(err) ? t.errQuotaExceeded : t.mediaUploadError, true);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleModalUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProfileErr('');
    setUploadingAvatar(true);
    try {
      const ref = await uploadImageFile(user, file, 640);
      setDraftAvatar(ref);
    } catch (err) {
      if (err instanceof InvalidMediaTypeError) {
        logSecurityEvent(user.uid, 'invalid_upload', 'low', 'Rejected invalid modal avatar upload');
      }
      setProfileErr(isQuotaError(err) ? t.errQuotaExceeded : t.mediaUploadError);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleModalUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProfileErr('');
    setUploadingCover(true);
    try {
      const ref = await uploadImageFile(user, file, 1280);
      setDraftCover(ref);
    } catch (err) {
      if (err instanceof InvalidMediaTypeError) {
        logSecurityEvent(user.uid, 'invalid_upload', 'low', 'Rejected invalid modal cover upload');
      }
      setProfileErr(isQuotaError(err) ? t.errQuotaExceeded : t.mediaUploadError);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr('');
    const cleanName = draftName.trim();
    const cleanUser = normalizeUsername(draftUsername);

    if (!cleanName) {
      setProfileErr(t.errTitleRequired);
      return;
    }
    if (cleanUser && !isValidUsername(cleanUser)) {
      setProfileErr(t.profileUsernameInvalid);
      return;
    }
    if (!isSafeMediaUrl(draftAvatar.trim()) || !isSafeMediaUrl(draftCover.trim())) {
      setProfileErr(t.errInvalidImageUrl);
      return;
    }
    const enteredSocialLinks = draftSocialLinks.filter((link) => link.trim());
    const socialLinks = enteredSocialLinks.map(normalizeSocialUrl);
    if (enteredSocialLinks.length > LIMITS.socialLinks || socialLinks.some((link) => !link)) {
      setProfileErr(
        km
          ? 'សូមពិនិត្យ Social Media link ឱ្យជា URL ត្រឹមត្រូវ (HTTPS) និងកុំឱ្យលើស 12។'
          : 'Enter valid HTTPS links and use no more than 12 social links.',
      );
      return;
    }

    setSavingProfile(true);
    try {
      await onUpdateProfile({
        displayName: cleanName,
        username: cleanUser,
        bio: draftBio,
        photoUrl: draftAvatar.trim(),
        coverBgUrl: draftCover.trim(),
        accountRole: draftRole,
        socialLinks: socialLinks.filter((link): link is string => Boolean(link)),
      });
      setEditingProfile(false);
    } catch (err) {
      if (err instanceof UsernameTakenError) {
        setProfileErr(t.profileUsernameTaken);
      } else {
        setProfileErr(t.errSaveFailed);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubmitVerifyRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqReason.trim()) return;
    setSubmittingVerify(true);
    try {
      await submitVerificationRequest(user, reqTier, reqReason);
      const latest = await getMyVerificationRequest(user.uid);
      setVerifyReq(latest);
      setReqReason('');
      setVerifyModalOpen(false);
      onNotify(t.verifyRequestedToast);
    } catch {
      onNotify(t.errSaveFailed, true);
    } finally {
      setSubmittingVerify(false);
    }
  };

  const renderPostGrid = (list: Post[], emptyText: string, showEdit: boolean) => {
    const visiblePosts = list.filter(
      (post) => post.id !== 'seed_video_khmer_civilization' && (post.type !== 'video' || post.videoUrl.trim()),
    );
    if (visiblePosts.length === 0) {
      return (
        <div className="rounded-3xl surface-card py-12 px-4 text-center space-y-2">
          <Smile className="w-8 h-8 mx-auto text-sky-500" aria-hidden="true" />
          <p className="text-sm text-[var(--color-ink-muted)]">{emptyText}</p>
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {visiblePosts.map((post) => {
          const title = getPostTitle(post, locale);
          const statusStyle =
            post.status === 'pending'
              ? 'bg-amber-500 text-white'
              : post.status === 'rejected'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-900/70 text-white';
          return (
            <article
              key={post.id}
              onClick={() => onOpenPost(post)}
              className="group rounded-3xl surface-card p-3 flex flex-col gap-3 cursor-pointer hover:-translate-y-1 transition-all duration-200"
            >
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100">
                <SafeImage
                  src={post.coverImageUrl}
                  alt={title}
                  fallbackType={post.type}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                {post.type === 'video' && (
                  <span className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-slate-950/65 text-white flex items-center justify-center shadow-lg">
                    <Play className="w-4 h-4 fill-current translate-x-[1px]" aria-hidden="true" />
                  </span>
                )}
                {showEdit && post.status !== 'published' && (
                  <span
                    className={`absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow ${statusStyle}`}
                  >
                    {getStatusLabel(post.status, t)}
                  </span>
                )}
              </div>

              <div className="px-1 flex-1 flex flex-col gap-1.5">
                <div className="text-[11px] text-[var(--color-ink-muted)] flex items-center justify-between gap-2 tabular-nums">
                  <span className="font-semibold text-[var(--color-lapis)]">
                    {getTypeLabel(post.type, t)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                    {post.likeCount || 0}
                  </span>
                </div>

                <h3 className="editorial-display text-sm sm:text-[15px] font-bold text-[var(--color-ink)] line-clamp-2 leading-snug group-hover:text-[var(--color-lapis)] transition-colors">
                  {title}
                </h3>

                {showEdit && post.status === 'rejected' && (
                  <div className="mt-1 p-2 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-rose-800 line-clamp-1">
                      {post.reviewNote || t.rejectedNoticeTitle}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditPost(post);
                      }}
                      className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      {t.edit}
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-[100dvh] md:min-h-0 max-w-[1160px] mx-auto px-2.5 sm:px-5 md:px-8 pt-2.5 md:py-8 pb-24 md:pb-12 animate-fade-in">
      {/* Hidden direct-upload inputs */}
      <input
        ref={directAvatarInputRef}
        type="file"
        accept="image/*,.svg,.png,.jpg,.jpeg,.jfif,.webp,.gif,.heic,.heif,.avif,.bmp,.ico,.tiff,.tif"
        onChange={handleDirectAvatarUpload}
        className="hidden"
      />
      <input
        ref={directCoverInputRef}
        type="file"
        accept="image/*,.svg,.png,.jpg,.jpeg,.jfif,.webp,.gif,.heic,.heif,.avif,.bmp,.ico,.tiff,.tif"
        onChange={handleDirectCoverUpload}
        className="hidden"
      />

      {/* ORIGINAL MINDLY PLAYFUL "STUDIO PASS" PROFILE HEADER */}
      <section className="relative">
        {/* Full Panoramic Cover Photo (100% vivid & visible!) */}
        <div
          onClick={() => {
            if (user.coverBgUrl && onOpenImage) {
              onOpenImage(user.coverBgUrl, `${user.displayName} — Cover`);
            }
          }}
          className={`relative w-full h-44 sm:h-56 md:h-64 rounded-[22px] overflow-hidden bg-gradient-to-br from-sky-200 via-amber-100 to-rose-200 shadow-[0_18px_45px_-22px_rgba(15,23,42,0.28)] border border-white/80 ${
            user.coverBgUrl && onOpenImage ? 'cursor-pointer' : ''
          }`}
        >
          {user.coverBgUrl ? (
            <SafeImage
              src={user.coverBgUrl}
              alt="Profile background"
              fallbackType="photo"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-sky-200 via-indigo-100 to-amber-100 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-slate-600/80">
                <ImagePlus className="w-9 h-9" aria-hidden="true" />
                <span className="text-xs font-semibold">
                  {km ? 'ចុចប៊ូតុងខ្មៅដៃ ដើម្បីដាក់រូប Background ពេញស្អាត' : 'Tap edit to upload a cover photo'}
                </span>
              </div>
            </div>
          )}

          {/* Subtle top vignette only for floating buttons legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-slate-950/35 to-transparent pointer-events-none"
          />

          {/* Top Floating Controls */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-3.5 inset-x-3.5 sm:top-4 sm:inset-x-5 flex items-center justify-between gap-2 z-20"
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackHome}
                aria-label={t.back}
                className="md:hidden w-10 h-10 rounded-2xl bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              >
                <ArrowLeft className="w-4.5 h-4.5" />
              </button>
              <button
                type="button"
                disabled={uploadingCover}
                onClick={() => directCoverInputRef.current?.click()}
                aria-label={t.uploadDirectCoverBtn}
                title={t.uploadDirectCoverBtn}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-2xl bg-white/90 hover:bg-white text-slate-900 text-xs font-bold shadow-md cursor-pointer transition-transform active:scale-95"
              >
                {uploadingCover ? (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                ) : (
                  <ImagePlus className="w-4 h-4 text-blue-600" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {km ? 'ប្តូរ Background' : 'Change Cover'}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {user.isOwner && (
                <button
                  type="button"
                  onClick={onOwnerVaultClick}
                  aria-label={t.ownerVaultBtn}
                  className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-bold shadow-md cursor-pointer tabular-nums"
                >
                  {ownerVaultUnlocked ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  )}
                  {pendingCount > 0 && <span>{pendingCount}</span>}
                </button>
              )}

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={t.profileMenuTitle}
                className="w-10 h-10 rounded-2xl bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Floating Playful Identity Card (Unique Mindly Campus-Pass Design!) */}
        <div className="relative z-10 mx-0 -mt-0 rounded-none bg-white border-b border-[var(--color-line)] p-3 sm:p-5 md:p-6">
          <div className="relative flex flex-col gap-3">
            {/* Full Rounded-Squircle Avatar with Playful Offset Frame (NO badge inside image!) */}
            <div className="absolute right-2 sm:right-4 md:right-6 -top-[66px] sm:-top-[76px] md:-top-[84px] z-20 shrink-0">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-300 via-sky-300 to-rose-300 translate-x-1 translate-y-1 opacity-90"
              />
              <button
                type="button"
                onClick={() => {
                  if (user.photoUrl && onOpenImage) {
                    onOpenImage(user.photoUrl, user.displayName);
                  } else {
                    directAvatarInputRef.current?.click();
                  }
                }}
                aria-label={user.displayName}
                className="relative block w-[88px] h-[88px] sm:w-28 sm:h-28 rounded-full overflow-hidden border-[3px] border-white bg-slate-100 shadow-lg cursor-pointer transition-transform duration-200 hover:scale-[1.03]"
              >
                <MediaAvatar
                  src={user.photoUrl}
                  name={user.displayName}
                  sizeClass="w-full h-full"
                  textClass="text-4xl font-bold"
                  roundedClass="rounded-full"
                  className="w-full h-full"
                />
              </button>

              {/* Tilted playful camera button tucked outside bottom-right corner */}
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => directAvatarInputRef.current?.click()}
                aria-label={t.uploadDirectAvatarBtn}
                title={t.uploadDirectAvatarBtn}
                className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-sky-500 hover:bg-sky-600 text-white border-2 border-white shadow-md flex items-center justify-center cursor-pointer transition-colors"
              >
                {uploadingAvatar ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Center: Display Name, Badge, @username, Role Chip, Playful Bio Note */}
            <div className="min-w-0 pr-[104px] sm:pr-36 md:pr-40 text-left space-y-1.5 min-h-[76px] sm:min-h-[92px]">
              <div className="flex items-center justify-start gap-1.5 flex-wrap">
                <h1 className="editorial-display text-xl sm:text-2xl font-extrabold text-[var(--color-ink)] leading-tight break-words">
                  {user.displayName}
                </h1>
                {activeBadgeTier && (
                  <button
                    type="button"
                    onClick={() => setBadgeInfoOpen((v) => !v)}
                    className="inline-flex items-center cursor-pointer hover:scale-110 transition-transform"
                    aria-label={getBadgeLabel(activeBadgeTier, t)}
                  >
                    <VerifiedBadge tier={activeBadgeTier} size="lg" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-start gap-2 flex-wrap text-xs">
                {user.username ? (
                  <span className="font-semibold text-slate-600">@{user.username}</span>
                ) : (
                  <button
                    type="button"
                    onClick={openEditProfile}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-semibold cursor-pointer"
                  >
                    <AtSign className="w-3 h-3" aria-hidden="true" />
                    <span>{t.inboxNeedUsernameTitle}</span>
                  </button>
                )}
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  disabled={switchingRole}
                  onClick={() =>
                    handleQuickRoleSwitch(user.accountRole === 'teacher' ? 'student' : 'teacher')
                  }
                  title={km ? 'ចុចដើម្បីប្តូរតួនាទី សិស្ស / គ្រូ' : 'Click to switch Student / Instructor'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold cursor-pointer transition-all ${
                    isTeacher
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100'
                      : 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  {isTeacher ? (
                    <>
                      <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{km ? 'គ្រូបង្រៀន' : 'Instructor'}</span>
                    </>
                  ) : (
                    <>
                      <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{km ? 'សិស្ស / អ្នករៀន' : 'Student'}</span>
                    </>
                  )}
                </button>
              </div>

              {badgeInfoOpen && activeBadgeTier && (
                <div className="px-3.5 py-2 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-950 font-medium inline-flex items-center gap-2">
                  <VerifiedBadge tier={activeBadgeTier} size="md" />
                  <span>{getBadgeDescription(activeBadgeTier, t)}</span>
                </div>
              )}

              {user.bio ? (
                <p className="inline-block max-w-lg px-4 py-2 rounded-2xl bg-amber-50/75 border border-amber-200/70 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {user.bio}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={openEditProfile}
                  className="text-xs text-slate-400 hover:text-blue-600 cursor-pointer"
                >
                  {km ? '+ សរសេរពាក្យកំប្លែង ឬណែនាំខ្លួនខ្លីៗ...' : '+ Add a fun bio or motto...'}
                </button>
              )}
              <SocialLinkBadges links={user.socialLinks || []} />

              {/* Primary Action Row */}
              <div className="pt-1.5 flex items-center justify-start gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={openEditProfile}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.editProfileBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onPublishClick}
                  className="btn-hd-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.publishBtn}</span>
                </button>
                {isTeacher && onCreateCourse && (
                  <button
                    type="button"
                    onClick={onCreateCourse}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{km ? 'បង្កើតវគ្គសិក្សា' : 'New Course'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Compact profile metrics */}
            <div className="grid grid-cols-3 gap-1 border-y border-[var(--color-line)] py-2.5">
              <div className="text-center">
                <div className="text-sm font-extrabold text-[var(--color-ink)] tabular-nums leading-tight">
                  {user.followingCount || 0}
                </div>
                <div className="text-[10px] font-medium text-[var(--color-ink-muted)]">
                  {km ? 'កំពុងតាម' : 'Following'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm font-extrabold text-[var(--color-ink)] tabular-nums leading-tight">
                  {user.followerCount || 0}
                </div>
                <div className="text-[10px] font-medium text-[var(--color-ink-muted)]">
                  {t.followersLabel}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm font-extrabold text-[var(--color-ink)] tabular-nums leading-tight">
                  {totalLikes}
                </div>
                <div className="text-[10px] font-medium text-[var(--color-ink-muted)]">
                  {t.totalLikesLabel}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Playful Rounded Pill Tab Bar (NOT monochrome TikTok underline bar!) */}
      <div className="mt-5 sm:mt-6 flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 px-0.5">
        {(
          [
            { id: 'posts', icon: LayoutGrid, label: t.myPostsTab, count: myPosts.length },
            { id: 'courses', icon: Presentation, label: km ? 'វគ្គសិក្សា' : 'Courses', count: myCourses.length },
            { id: 'reposts', icon: Repeat2, label: t.repostsTab, count: repostedPosts.length },
            { id: 'saved', icon: Bookmark, label: t.savedTab, count: savedPosts.length },
            { id: 'comments', icon: MessageCircle, label: t.commentsTab, count: myComments.length },
          ] as const
        ).map(({ id, icon: Icon, label, count }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all tabular-nums ${
                active
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-white/85 border border-slate-200/80 text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
              <span className={active ? 'text-white/70' : 'text-slate-400'}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {tab === 'posts' && renderPostGrid(myPosts, t.mySpaceEmptyPosts, true)}

        {tab === 'courses' &&
          (myCourses.length === 0 ? (
            <div className="rounded-3xl surface-card py-12 px-4 text-center space-y-3">
              <Presentation className="w-9 h-9 mx-auto text-indigo-500" aria-hidden="true" />
              <p className="text-sm text-[var(--color-ink-muted)]">
                {km
                  ? 'អ្នកមិនទាន់បានបង្កើតវគ្គសិក្សាណាមួយទេ។'
                  : 'You have not created any courses yet.'}
              </p>
              {onCreateCourse && (
                <button
                  type="button"
                  onClick={() => {
                    if (!isTeacher) handleQuickRoleSwitch('teacher');
                    onCreateCourse();
                  }}
                  className="btn-hd-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{km ? 'បង្កើតវគ្គសិក្សា' : 'Create Course'}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {myCourses.map((course) => (
                <article
                  key={course.id}
                  onClick={() => onOpenCourse?.(course)}
                  className="rounded-3xl surface-card p-3 flex flex-col gap-3 cursor-pointer hover:-translate-y-1 transition-all"
                >
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900">
                    {course.thumbnailUrl ? (
                      <SafeImage
                        src={course.thumbnailUrl}
                        alt={getCourseTitle(course, locale)}
                        fallbackType="video"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-800 to-blue-900 flex items-center justify-center text-white">
                        <Play className="w-8 h-8" />
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-950/75 text-white text-[10px] font-bold">
                      {getStatusLabel(course.status, t)}
                    </span>
                  </div>
                  <div className="px-1">
                    <h3 className="editorial-display text-sm font-bold text-[var(--color-ink)] line-clamp-2">
                      {getCourseTitle(course, locale)}
                    </h3>
                    <p className="text-[11px] text-[var(--color-ink-muted)] mt-1 tabular-nums">
                      {course.episodes.length} {km ? 'វគ្គ' : 'episodes'} ·{' '}
                      {course.isFree ? (km ? 'ឥតគិតថ្លៃ' : 'Free') : `$${course.priceUsd.toFixed(2)}`}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ))}

        {tab === 'saved' && renderPostGrid(savedPosts, t.mySpaceEmptySaved, false)}
        {tab === 'reposts' && renderPostGrid(repostedPosts, t.mySpaceEmptyReposts, false)}

        {tab === 'comments' &&
          (myComments.length === 0 ? (
            <div className="rounded-3xl surface-card py-12 px-4 text-center text-sm text-[var(--color-ink-muted)]">
              {t.mySpaceEmptyComments}
            </div>
          ) : (
            <div className="space-y-3">
              {myComments.map((cmt) => (
                <button
                  key={cmt.id}
                  type="button"
                  onClick={() => onOpenPostById(cmt.postId)}
                  className="w-full text-left rounded-3xl surface-card p-4 sm:p-5 hover:border-blue-200 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)] mb-1.5">
                    <span className="font-semibold text-[var(--color-lapis)] truncate">
                      {cmt.postTitle || 'Mindly'}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {formatPostDate(cmt.createdAt, locale)}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-ink)] leading-relaxed whitespace-pre-line">
                    {cmt.text}
                  </p>
                </button>
              ))}
            </div>
          ))}
      </div>

      {/* Settings & Account Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.profileMenuTitle}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] animate-fade-backdrop cursor-pointer"
          />
          <aside className="relative z-10 m-2.5 sm:m-4 w-[min(86vw,340px)] max-h-[calc(100dvh-1.25rem)] rounded-[32px] bg-white/95 backdrop-blur-2xl border border-white/95 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.38)] flex flex-col p-4 overflow-y-auto animate-slide-in-right">
            <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-slate-100">
              <h2 className="editorial-display text-lg font-bold text-[var(--color-ink)]">
                {t.profileMenuTitle}
              </h2>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t.close}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 space-y-2">
              <button
                type="button"
                onClick={openEditProfile}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[var(--color-ink)] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-blue-50 text-[var(--color-lapis)] flex items-center justify-center">
                  <Pencil className="w-4 h-4" />
                </span>
                <span>{t.editProfileBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  directAvatarInputRef.current?.click();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[var(--color-ink)] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-sky-50 text-sky-700 flex items-center justify-center">
                  <Camera className="w-4 h-4" />
                </span>
                <span>{t.uploadDirectAvatarBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  directCoverInputRef.current?.click();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[var(--color-ink)] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <ImagePlus className="w-4 h-4" />
                </span>
                <span>{t.uploadDirectCoverBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setManagePostsOpen(true);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[var(--color-ink)] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Trash2 className="w-4 h-4" />
                </span>
                <span>{t.profileManagePosts}</span>
              </button>

              {!user.isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setVerifyModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-2xl text-sm font-semibold text-[var(--color-ink)] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <BadgeCheck className="w-4 h-4" />
                    </span>
                    <span>{t.requestVerifyTitle}</span>
                  </span>
                  {verifyReq?.status === 'pending' && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      {t.statusPending}
                    </span>
                  )}
                </button>
              )}

              {user.isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOwnerVaultClick();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </span>
                  <span>{t.ownerConsoleTitle}</span>
                </button>
              )}

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onLocaleChange('km')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer ${
                    locale === 'km'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-[var(--color-ink-secondary)]'
                  }`}
                >
                  <FlagIcon country="km" className="w-5 h-3.5" />
                  <span>ខ្មែរ</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLocaleChange('en')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer ${
                    locale === 'en'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-[var(--color-ink-secondary)]'
                  }`}
                >
                  <FlagIcon country="en" className="w-5 h-3.5" />
                  <span>English</span>
                </button>
              </div>

              <PWAInstallButton t={t} variant="menu-item" onAction={() => setMenuOpen(false)} />
            </div>

            <div className="pt-3 mt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOut}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Manage / Delete My Posts Modal */}
      {managePostsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setManagePostsOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[85dvh] rounded-[32px] surface-card bg-white/95 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="editorial-display text-lg font-bold">{t.profileManagePosts}</h2>
              <button
                type="button"
                onClick={() => setManagePostsOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {myPosts.length === 0 ? (
                <p className="text-sm text-center py-8 text-[var(--color-ink-muted)]">
                  {t.mySpaceEmptyPosts}
                </p>
              ) : (
                myPosts.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-[var(--color-paper)] border border-[var(--color-line)] p-3 flex items-center gap-3"
                  >
                    <div className="w-14 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <SafeImage
                        src={p.coverImageUrl}
                        alt={getPostTitle(p, locale)}
                        fallbackType={p.type}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[var(--color-ink)] truncate">
                        {getPostTitle(p, locale)}
                      </p>
                      <p className="text-[11px] text-[var(--color-ink-muted)]">
                        {getTypeLabel(p.type, t)} · {getStatusLabel(p.status, t)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === p.id}
                      onClick={async () => {
                        setDeletingId(p.id);
                        try {
                          await onDeletePost(p.id);
                        } finally {
                          setDeletingId(null);
                        }
                      }}
                      className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-semibold cursor-pointer shrink-0"
                    >
                      {deletingId === p.id ? '...' : t.delete}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Request 4-Tier Verification Badge Modal */}
      {verifyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setVerifyModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[32px] surface-card bg-white/95 p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="editorial-display text-lg font-bold text-[var(--color-ink)]">
                {t.requestVerifyTitle}
              </h2>
              <button
                type="button"
                onClick={() => setVerifyModalOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {verifyReq?.status === 'pending' && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
                {t.requestVerifyPending}
              </div>
            )}
            {verifyReq?.status === 'approved' && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 flex items-center gap-2">
                <VerifiedBadge tier={verifyReq.grantedTier} size="md" />
                <span>{t.requestVerifyApproved}</span>
              </div>
            )}
            {verifyReq?.status === 'rejected' && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 space-y-1">
                <p className="font-bold">{t.requestVerifyRejected}</p>
                {verifyReq.reviewNote && <p>{verifyReq.reviewNote}</p>}
              </div>
            )}

            <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
              {t.requestVerifyDesc}
            </p>

            <form onSubmit={handleSubmitVerifyRequest} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {(['team', 'staff', 'creator', 'owner'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setReqTier(tier)}
                    className={`p-2.5 rounded-2xl border text-left flex items-center gap-2 cursor-pointer transition-all ${
                      reqTier === tier
                        ? 'border-blue-500 bg-blue-50 shadow-sm'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <VerifiedBadge tier={tier} size="md" />
                    <span className="text-[11px] font-semibold text-[var(--color-ink)] leading-tight">
                      {getBadgeLabel(tier, t)}
                    </span>
                  </button>
                ))}
              </div>

              <label className="block">
                <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                  {t.requestVerifyReasonLabel}
                </span>
                <textarea
                  rows={3}
                  required
                  maxLength={400}
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  placeholder={t.requestVerifyReasonPlaceholder}
                  className="w-full px-4 py-2.5 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none resize-none"
                />
              </label>

              <button
                type="submit"
                disabled={submittingVerify || !reqReason.trim()}
                className="btn-hd-primary w-full py-2.5 rounded-full text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {submittingVerify ? t.loading : t.requestVerifySubmitBtn}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal (NO sample preset covers — real user uploads only!) */}
      {editingProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.editProfileBtn}
          onClick={() => setEditingProfile(false)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <input
            ref={modalAvatarInputRef}
            type="file"
            accept="image/*,.svg,.png,.jpg,.jpeg,.jfif,.webp,.gif,.heic,.heif,.avif,.bmp,.ico,.tiff,.tif"
            onChange={handleModalUploadAvatar}
            className="hidden"
          />
          <input
            ref={modalCoverInputRef}
            type="file"
            accept="image/*,.svg,.png,.jpg,.jpeg,.jfif,.webp,.gif,.heic,.heif,.avif,.bmp,.ico,.tiff,.tif"
            onChange={handleModalUploadCover}
            className="hidden"
          />
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl surface-card bg-white/95 overflow-hidden max-h-[92vh] overflow-y-auto animate-fade-in"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="editorial-display text-lg font-bold text-[var(--color-ink)]">
                {t.editProfileBtn}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                aria-label={t.close}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-sky-200 via-amber-100 to-rose-200 h-36">
                {draftCover && (
                  <SafeImage
                    src={draftCover}
                    alt="Cover preview"
                    fallbackType="photo"
                    className="w-full h-full object-cover"
                  />
                )}
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => modalCoverInputRef.current?.click()}
                  className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/65 hover:bg-slate-950/85 text-white text-[11px] font-semibold cursor-pointer"
                >
                  {uploadingCover ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="w-3.5 h-3.5" />
                  )}
                  <span>{t.uploadPhotoBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => modalAvatarInputRef.current?.click()}
                  className="absolute bottom-2.5 left-3 rounded-2xl cursor-pointer"
                >
                  <MediaAvatar
                    src={draftAvatar}
                    name={draftName}
                    sizeClass="w-16 h-16"
                    textClass="text-xl"
                    roundedClass="rounded-2xl"
                    className="border-2 border-white shadow-lg"
                  />
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-xl bg-blue-600 text-white flex items-center justify-center border border-white">
                    {uploadingAvatar ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Camera className="w-3 h-3" />
                    )}
                  </span>
                </button>
              </div>

              {profileErr && (
                <div
                  role="alert"
                  className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-[var(--color-crimson)]"
                >
                  {profileErr}
                </div>
              )}

              {/* Account Role Selector: Student vs Instructor */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--color-ink-secondary)]">
                  {km ? 'តួនាទីគណនី' : 'Account Role'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftRole('student')}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      draftRole === 'student'
                        ? 'bg-sky-50 border-sky-400 text-sky-900'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    <span>{km ? 'សិស្ស / អ្នកលេងធម្មតា' : 'Student / Member'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftRole('teacher')}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      draftRole === 'teacher'
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-900'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <Presentation className="w-4 h-4" aria-hidden="true" />
                    <span>{km ? 'គ្រូបង្រៀន' : 'Instructor'}</span>
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                  {t.profileUsernameLabel}
                </span>
                <div className="relative">
                  <AtSign
                    className="w-4 h-4 text-[var(--color-lapis)] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={draftUsername}
                    onChange={(e) => setDraftUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())}
                    maxLength={LIMITS.usernameMax}
                    placeholder="sokha_kh"
                    className="w-full pl-9 pr-4 py-2.5 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                  {t.profileDisplayNameLabel}
                </span>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={LIMITS.authorName}
                  className="w-full px-4 py-2.5 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                  {t.profileBioLabel}
                </span>
                <textarea
                  rows={2}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  maxLength={LIMITS.bio}
                  className="w-full px-4 py-2.5 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none resize-none"
                />
              </label>

              <section className="space-y-2.5" aria-label={km ? 'តំណភ្ជាប់បណ្ដាញសង្គម' : 'Social media links'}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--color-ink-secondary)]">
                      {km ? 'តំណភ្ជាប់បណ្ដាញសង្គម' : 'Social media links'}
                    </h3>
                    <p className="mt-0.5 text-[10px] text-[var(--color-ink-muted)]">
                      {km ? 'ដាក់ URL ហើយប្រព័ន្ធនឹងស្គាល់ platform ដោយស្វ័យប្រវត្តិ។' : 'Paste a URL to detect its platform automatically.'}
                    </p>
                  </div>
                  <span className="text-[10px] text-[var(--color-ink-muted)] tabular-nums">
                    {draftSocialLinks.length}/{LIMITS.socialLinks}
                  </span>
                </div>
                {draftSocialLinks.map((link, index) => {
                  const { name, Icon, color } = getSocialPlatform(link);
                  return (
                    <div key={`social-${index}`} className="flex items-center gap-2">
                      <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0" title={name}>
                        <Icon className={`w-4 h-4 ${color}`} aria-hidden="true" />
                      </span>
                      <input
                        type="text"
                        inputMode="url"
                        value={link}
                        onChange={(event) =>
                          setDraftSocialLinks((items) => items.map((item, i) => i === index ? event.target.value : item))
                        }
                        placeholder={km ? 'https://www.tiktok.com/@username' : 'https://www.instagram.com/username'}
                        aria-label={`${name} ${km ? 'តំណភ្ជាប់' : 'link'} ${index + 1}`}
                        className="min-w-0 flex-1 px-3.5 py-2.5 rounded-2xl text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none"
                      />
                      <span className="hidden sm:block w-20 text-[11px] font-medium text-[var(--color-ink-muted)] truncate">
                        {name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDraftSocialLinks((items) => items.filter((_, i) => i !== index))}
                        aria-label={km ? `លុបតំណភ្ជាប់ ${index + 1}` : `Remove link ${index + 1}`}
                        className="w-9 h-9 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
                <button
                  type="button"
                  disabled={draftSocialLinks.length >= LIMITS.socialLinks}
                  onClick={() => setDraftSocialLinks((items) => [...items, ''])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{km ? 'បន្ថែម Social Media' : 'Add social link'}</span>
                </button>
              </section>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="btn-hd-soft px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingProfile || uploadingAvatar || uploadingCover}
                  className="btn-hd-primary px-6 py-2.5 rounded-full text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {savingProfile ? t.loading : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
