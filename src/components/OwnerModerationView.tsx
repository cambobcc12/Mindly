import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  KeyRound,
  Lock,
  Megaphone,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { getCategoryLabel, getTypeLabel, type Dictionary } from '../lib/i18n';
import {
  deleteSecurityEvent,
  findProfileByUsername,
  listAllPublicProfilesForOwner,
  listVerificationRequestsForOwner,
  publishAppRelease,
  reviewVerificationRequestByOwner,
  setUserVerificationTierByOwner,
  subscribeSecurityEventsForOwner,
} from '../lib/postsService';
import { formatPostDate, getPostSummary, getPostTitle } from '../lib/validation';
import type {
  AppUser,
  Locale,
  Post,
  PublicProfileSummary,
  SecurityEventRecord,
  VerificationRequestRecord,
  VerificationTier,
} from '../types';
import { MediaAvatar } from './MediaAvatar';
import { getBadgeLabel, VerifiedBadge } from './VerifiedBadge';
import { SafeImage } from './SafeImage';
import { VideoPlayer } from './VideoPlayer';

interface OwnerModerationViewProps {
  owner: AppUser;
  allPosts: Post[];
  locale: Locale;
  t: Dictionary;
  onApprove: (postId: string) => Promise<void>;
  onReject: (postId: string, note: string) => Promise<void>;
  onDelete: (postId: string) => Promise<void>;
  onOpenPost: (post: Post) => void;
  onRotatePasscode: () => void;
  onLockVault: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const BADGE_TIERS: Array<Exclude<VerificationTier, ''>> = ['owner', 'team', 'staff', 'creator'];

export function OwnerModerationView({
  owner,
  allPosts,
  locale,
  t,
  onApprove,
  onReject,
  onDelete,
  onOpenPost,
  onRotatePasscode,
  onLockVault,
  onNotify,
}: OwnerModerationViewProps) {
  const [section, setSection] = useState<'moderation' | 'verify' | 'security' | 'updates'>(
    'moderation',
  );
  const [tab, setTab] = useState<'pending' | 'published' | 'rejected'>('pending');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Verify Badges State
  const [verifyRequests, setVerifyRequests] = useState<VerificationRequestRecord[]>([]);
  const [allMembers, setAllMembers] = useState<PublicProfileSummary[]>([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberLookupLoading, setMemberLookupLoading] = useState(false);
  const [memberLookupDone, setMemberLookupDone] = useState(false);
  const [selectedTierByReq, setSelectedTierByReq] = useState<Record<string, VerificationTier>>({});
  const [loadingVerify, setLoadingVerify] = useState(false);

  // Admin-Only Security Shield Monitor State
  const [securityEvents, setSecurityEvents] = useState<SecurityEventRecord[]>([]);

  // Push App Update State
  const [relVersion, setRelVersion] = useState('1.1.0');
  const [relNotesKm, setRelNotesKm] = useState('');
  const [relNotesEn, setRelNotesEn] = useState('');
  const [publishingRel, setPublishingRel] = useState(false);

  // Subscribe to Admin-only security events (ONLY mounted inside Owner console!)
  useEffect(() => {
    const unsub = subscribeSecurityEventsForOwner(setSecurityEvents);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (section !== 'verify') return;
    setLoadingVerify(true);
    Promise.all([listVerificationRequestsForOwner(), listAllPublicProfilesForOwner()])
      .then(([reqs, members]) => {
        setVerifyRequests(reqs);
        setAllMembers(members);
      })
      .finally(() => setLoadingVerify(false));
  }, [section]);

  useEffect(() => {
    const username = memberSearch.trim().replace(/^@/, '');
    if (section !== 'verify' || username.length < 3) {
      setMemberLookupLoading(false);
      setMemberLookupDone(false);
      return;
    }

    let active = true;
    const timer = window.setTimeout(async () => {
      setMemberLookupLoading(true);
      const profile = await findProfileByUsername(username);
      if (active) {
        if (profile) {
          setAllMembers((members) => [
            profile,
            ...members.filter((member) => member.uid !== profile.uid),
          ]);
        }
        setMemberLookupLoading(false);
        setMemberLookupDone(true);
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [memberSearch, section]);

  const pendingList = allPosts.filter((p) => p.status === 'pending');
  const publishedList = allPosts.filter((p) => p.status === 'published');
  const rejectedList = allPosts.filter((p) => p.status === 'rejected');
  const currentList =
    tab === 'pending' ? pendingList : tab === 'published' ? publishedList : rejectedList;

  const filteredMembers = allMembers.filter((m) => {
    const q = memberSearch.trim().replace(/^@+/, '').toLowerCase();
    if (!q) return true;
    return (
      m.displayName.toLowerCase().includes(q) || (m.username || '').toLowerCase().includes(q)
    );
  });

  const handleApprove = async (id: string) => {
    setBusyId(id);
    try {
      await onApprove(id);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmReject = async (id: string) => {
    setBusyId(id);
    try {
      await onReject(id, rejectNote);
      setRejectingId(null);
      setRejectNote('');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await onDelete(id);
    } finally {
      setBusyId(null);
    }
  };

  const handleReviewVerify = async (
    req: VerificationRequestRecord,
    decision: 'approved' | 'rejected',
  ) => {
    const chosenTier = selectedTierByReq[req.userId] || req.requestedTier || 'team';
    setBusyId(req.userId);
    try {
      await reviewVerificationRequestByOwner(req.userId, decision, chosenTier, '');
      setVerifyRequests((prev) =>
        prev.map((r) =>
          r.userId === req.userId
            ? { ...r, status: decision, grantedTier: decision === 'approved' ? chosenTier : '' }
            : r,
        ),
      );
      if (decision === 'approved') {
        setAllMembers((prev) =>
          prev.map((m) =>
            m.uid === req.userId ? { ...m, verificationTier: chosenTier } : m,
          ),
        );
      }
      onNotify(t.verifyUpdatedToast);
    } catch {
      onNotify(t.errSaveFailed, true);
    } finally {
      setBusyId(null);
    }
  };

  const handleDirectGrantTier = async (targetUid: string, tier: VerificationTier) => {
    setBusyId(targetUid);
    try {
      await setUserVerificationTierByOwner(targetUid, tier);
      setAllMembers((prev) =>
        prev.map((m) => (m.uid === targetUid ? { ...m, verificationTier: tier } : m)),
      );
      onNotify(t.verifyUpdatedToast);
    } catch {
      onNotify(t.errSaveFailed, true);
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!relVersion.trim()) return;
    setPublishingRel(true);
    try {
      await publishAppRelease(owner, relVersion, relNotesKm, relNotesEn);
      onNotify(t.ownerUpdatesSentToast);
      setRelNotesKm('');
      setRelNotesEn('');
    } catch {
      onNotify(t.errSaveFailed, true);
    } finally {
      setPublishingRel(false);
    }
  };

  const highAlertsCount = securityEvents.filter((e) => e.severity === 'high').length;

  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-5 md:px-10 py-4 sm:py-8 md:py-12 animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-3xl surface-card p-4 sm:p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-lapis)] mb-2">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{t.ownerVerifiedLabel}</span>
            <VerifiedBadge tier="owner" size="md" />
          </div>
          <h1 className="editorial-display text-xl sm:text-3xl font-bold text-[var(--color-ink)]">
            {t.ownerConsoleTitle}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[var(--color-ink-secondary)] max-w-2xl leading-relaxed">
            {t.modDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRotatePasscode}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold btn-hd-soft cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.vaultRotateBtn}</span>
          </button>
          <button
            type="button"
            onClick={onLockVault}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold btn-hd-primary cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.vaultLockBtn}</span>
          </button>
        </div>
      </div>

      {/* Main Command Console Tabs */}
      <div className="mt-5 flex overflow-x-auto scrollbar-none gap-2 pb-1">
        <button
          type="button"
          onClick={() => setSection('moderation')}
          className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            section === 'moderation' ? 'btn-hd-primary' : 'btn-hd-soft'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {t.modPendingTab} ({pendingList.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSection('verify')}
          className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            section === 'verify' ? 'btn-hd-primary' : 'btn-hd-soft'
          }`}
        >
          <BadgeCheck className="w-4 h-4" />
          <span>{t.ownerVerifyTab}</span>
        </button>

        <button
          type="button"
          onClick={() => setSection('security')}
          className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            section === 'security' ? 'bg-slate-900 text-white shadow-lg' : 'btn-hd-soft'
          }`}
        >
          <ShieldAlert className={`w-4 h-4 ${highAlertsCount > 0 ? 'text-rose-500' : ''}`} />
          <span>
            {t.ownerSecurityTab}
            {securityEvents.length > 0 ? ` (${securityEvents.length})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSection('updates')}
          className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            section === 'updates' ? 'btn-hd-primary' : 'btn-hd-soft'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>{t.ownerUpdatesTab}</span>
        </button>
      </div>

      {/* SECTION 1: Post & Video Moderation */}
      {section === 'moderation' && (
        <>
          <div className="mt-5 flex overflow-x-auto scrollbar-none sm:inline-flex items-center gap-1.5 p-1.5 rounded-full surface-card max-w-full">
            {(
              [
                ['pending', t.modPendingTab, pendingList.length],
                ['published', t.modPublishedTab, publishedList.length],
                ['rejected', t.modRejectedTab, rejectedList.length],
              ] as const
            ).map(([key, label, count]) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap shrink-0 ${
                    active
                      ? 'btn-hd-primary'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-muted)]'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-5">
            {currentList.length === 0 ? (
              <div className="rounded-3xl surface-card p-10 text-center text-sm text-[var(--color-ink-muted)]">
                {tab === 'pending' ? t.modEmptyPending : t.modEmptyRejected}
              </div>
            ) : (
              currentList.map((post) => {
                const title = getPostTitle(post, locale);
                const summary = getPostSummary(post, locale);
                const isBusy = busyId === post.id;
                const isRejectOpen = rejectingId === post.id;

                return (
                  <div
                    key={post.id}
                    className="rounded-3xl surface-card p-4 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                  >
                    <div className="lg:col-span-5">
                      {post.videoUrl ? (
                        <VideoPlayer url={post.videoUrl} title={title} />
                      ) : (
                        <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[var(--color-paper-muted)]">
                          <SafeImage
                            src={post.coverImageUrl}
                            alt={title}
                            fallbackType={post.type}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)] tabular-nums mb-2">
                          <span className="font-semibold text-[var(--color-lapis]">
                            {getTypeLabel(post.type, t)}
                          </span>
                          <span>·</span>
                          <span>{getCategoryLabel(post.category, t)}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 font-medium text-[var(--color-ink)]">
                            {post.authorName}
                            <VerifiedBadge
                              tier={post.authorVerificationTier}
                              isOwnerFallback={post.authorIsOwner}
                              size="sm"
                            />
                          </span>
                          <span>·</span>
                          <span>{formatPostDate(post.createdAt, locale)}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenPost(post)}
                          className="text-left cursor-pointer group"
                        >
                          <h2 className="editorial-display text-xl sm:text-2xl font-bold text-[var(--color-ink)] group-hover:text-[var(--color-lapis)]">
                            {title}
                          </h2>
                        </button>

                        {summary && (
                          <p className="mt-2 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                            {summary}
                          </p>
                        )}
                        <p className="mt-3 text-sm text-[var(--color-ink)] line-clamp-3 leading-relaxed">
                          {post.body}
                        </p>

                        {post.reviewNote && (
                          <div className="mt-3 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                            <span className="font-semibold">{t.reviewNoteLabel}:</span>{' '}
                            {post.reviewNote}
                          </div>
                        )}
                      </div>

                      <div className="space-y-3 pt-4 border-t border-[var(--color-line)]">
                        <div className="flex flex-wrap items-center gap-3">
                          {post.status !== 'published' && (
                            <button
                              type="button"
                              onClick={() => handleApprove(post.id)}
                              disabled={isBusy}
                              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold btn-hd-primary disabled:opacity-50 cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>{t.modApproveBtn}</span>
                            </button>
                          )}

                          {post.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => {
                                setRejectingId(isRejectOpen ? null : post.id);
                                setRejectNote('');
                              }}
                              disabled={isBusy}
                              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold btn-hd-soft text-[var(--color-crimson)] disabled:opacity-50 cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>{t.modRejectBtn}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(post.id)}
                            disabled={isBusy}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold btn-hd-soft text-[var(--color-ink-secondary)] hover:text-[var(--color-crimson)] ml-auto cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.delete}</span>
                          </button>
                        </div>

                        {isRejectOpen && (
                          <div className="pt-2 space-y-2.5">
                            <div className="flex flex-wrap gap-1.5">
                              {(locale === 'km'
                                ? [
                                    'ខ្លឹមសារមិនសមរម្យ',
                                    'គុណភាពរូបភាព/វីដេអូមិនច្បាស់',
                                    'ខ្វះប្រភពយោង ឬចំណងជើង',
                                    'មាតិកាស្ទួន',
                                  ]
                                : [
                                    'Inappropriate content',
                                    'Low image/video quality',
                                    'Missing title or source',
                                    'Duplicate post',
                                  ]
                              ).map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setRejectNote(preset)}
                                  className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer border ${
                                    rejectNote === preset
                                      ? 'bg-rose-600 text-white border-rose-600'
                                      : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                                  }`}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2.5">
                              <input
                                type="text"
                                value={rejectNote}
                                onChange={(e) => setRejectNote(e.target.value)}
                                placeholder={t.modRejectNotePlaceholder}
                                className="flex-1 px-4 py-2.5 sm:py-2 rounded-full text-[16px] sm:text-xs bg-[var(--color-paper)] border border-rose-300 focus:border-rose-500 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (!rejectNote.trim()) return;
                                  handleConfirmReject(post.id);
                                }}
                                disabled={isBusy || !rejectNote.trim()}
                                className="px-5 py-2 rounded-full text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                              >
                                {t.modConfirmReject}
                              </button>
                            </div>
                            {!rejectNote.trim() && (
                              <p className="text-[11px] text-rose-700 px-1">
                                {t.modRejectReasonRequired}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* SECTION 2: 4-Tier Verification Requests & Direct Member Badge Management */}
      {section === 'verify' && (
        <div className="mt-6 space-y-6">
          {/* 4 Badge Legend */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {BADGE_TIERS.map((tier) => (
              <div key={tier} className="rounded-3xl surface-card p-4 flex items-center gap-3">
                <VerifiedBadge tier={tier} size="xl" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--color-ink)] truncate">
                    {getBadgeLabel(tier, t)}
                  </p>
                  <p className="text-[10px] text-[var(--color-ink-muted)] truncate">{tier}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Direct username lookup for individual verification */}
          <div className="rounded-3xl surface-card p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                <Search className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="editorial-display text-lg font-bold">
                  {locale === 'km' ? 'ផ្ទៀងផ្ទាត់សមាជិកតាម Username' : 'Verify a member by username'}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                  {locale === 'km'
                    ? 'ស្វែងរក username រួចជ្រើសសញ្ញាផ្ទៀងផ្ទាត់ដែលត្រូវផ្តល់។'
                    : 'Find a profile, then choose the verification badge to grant.'}
                </p>
              </div>
            </div>
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-[var(--color-ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={memberSearch}
                onChange={(event) => setMemberSearch(event.target.value)}
                placeholder={locale === 'km' ? 'វាយ username ឧ. nisha_g' : 'Enter a username, e.g. nisha_g'}
                aria-label={locale === 'km' ? 'ស្វែងរក username' : 'Search username'}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:outline-none focus:border-sky-500"
              />
            </div>
            {memberLookupLoading && (
              <p role="status" className="text-xs text-[var(--color-ink-muted)]">{t.loading}</p>
            )}
            {memberLookupDone && !filteredMembers.length && !memberLookupLoading && (
              <p role="status" className="text-xs text-[var(--color-ink-muted)]">
                {locale === 'km' ? 'រកមិនឃើញ username នេះទេ។' : 'No profile found for that username.'}
              </p>
            )}
          </div>

          {/* Pending Requests */}
          <div className="rounded-3xl surface-card p-5 space-y-4">
            <h2 className="editorial-display text-lg font-bold">{t.requestVerifyTitle}</h2>
            {loadingVerify ? (
              <p className="text-sm text-[var(--color-ink-muted)]">{t.loading}</p>
            ) : verifyRequests.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-muted)]">{t.inboxEmpty}</p>
            ) : (
              <div className="space-y-3">
                {verifyRequests.map((req) => {
                  const chosen = selectedTierByReq[req.userId] || req.requestedTier || 'team';
                  return (
                    <div
                      key={req.userId}
                      className="rounded-2xl bg-[var(--color-paper)] border border-[var(--color-line)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <MediaAvatar src={req.photoUrl} name={req.displayName} sizeClass="w-11 h-11" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--color-ink)]">
                            {req.displayName}
                            {req.username && (
                              <span className="ml-1.5 text-xs font-semibold text-[var(--color-lapis)]">
                                @{req.username}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5 leading-relaxed">
                            {req.reason}
                          </p>
                          <p className="text-[11px] text-[var(--color-ink-muted)] mt-1">
                            {req.status === 'pending'
                              ? t.statusPending
                              : req.status === 'approved'
                                ? `${t.statusPublished} (${getBadgeLabel(req.grantedTier, t)})`
                                : t.statusRejected}
                          </p>
                        </div>
                      </div>

                      {req.status === 'pending' && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <div className="flex items-center gap-1 p-1 rounded-full bg-white border border-slate-200">
                            {BADGE_TIERS.map((tier) => (
                              <button
                                key={tier}
                                type="button"
                                onClick={() =>
                                  setSelectedTierByReq((prev) => ({ ...prev, [req.userId]: tier }))
                                }
                                title={getBadgeLabel(tier, t)}
                                className={`p-1.5 rounded-full cursor-pointer transition-all ${
                                  chosen === tier ? 'bg-blue-100 ring-2 ring-blue-500' : 'opacity-55 hover:opacity-100'
                                }`}
                              >
                                <VerifiedBadge tier={tier} size="md" />
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            disabled={busyId === req.userId}
                            onClick={() => handleReviewVerify(req, 'approved')}
                            className="btn-hd-primary px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                          >
                            {t.modApproveBtn}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === req.userId}
                            onClick={() => handleReviewVerify(req, 'rejected')}
                            className="btn-hd-soft text-rose-700 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                          >
                            {t.modRejectBtn}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Direct Grant / Change / Revoke on Any Member */}
          <div className="rounded-3xl surface-card p-5 space-y-4">
            <h2 className="editorial-display text-lg font-bold">{t.ownerVerifyMembersTitle}</h2>

            <div className="space-y-2.5">
              {filteredMembers.map((m) => (
                <div
                  key={m.uid}
                  className="rounded-2xl bg-[var(--color-paper)] border border-[var(--color-line)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MediaAvatar src={m.photoUrl} name={m.displayName} sizeClass="w-10 h-10" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold truncate">{m.displayName}</span>
                        <VerifiedBadge
                          tier={m.verificationTier}
                          isOwnerFallback={m.isOwner}
                          size="md"
                        />
                      </div>
                      <p className="text-xs text-[var(--color-ink-muted)] truncate">
                        {m.username ? `@${m.username}` : m.uid.slice(0, 10)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {BADGE_TIERS.map((tier) => {
                      const active = m.verificationTier === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          disabled={busyId === m.uid}
                          onClick={() => handleDirectGrantTier(m.uid, tier)}
                          title={getBadgeLabel(tier, t)}
                          className={`p-1.5 rounded-full border cursor-pointer transition-all ${
                            active
                              ? 'bg-blue-100 border-blue-500 scale-105'
                              : 'bg-white border-slate-200 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <VerifiedBadge tier={tier} size="md" />
                        </button>
                      );
                    })}
                    {m.verificationTier && !m.isOwner && (
                      <button
                        type="button"
                        disabled={busyId === m.uid}
                        onClick={() => handleDirectGrantTier(m.uid, '')}
                        className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        {t.ownerRevokeBadgeBtn}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: Admin-Only Cybersecurity & Shield Monitor */}
      {section === 'security' && (
        <div className="mt-6 space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-xs font-bold mb-3">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t.ownerSecurityShieldActive}</span>
                </div>
                <h2 className="editorial-display text-xl sm:text-2xl font-bold">
                  {t.ownerSecurityTitle}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-white/75 max-w-2xl leading-relaxed">
                  {t.ownerSecurityDesc}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-5 py-3 text-center">
                <div className="text-2xl font-extrabold tabular-nums">
                  {securityEvents.length}
                </div>
                <div className="text-[11px] text-white/75">{t.ownerSecurityTab}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
              {[
                'Firestore Rules Strict Deny',
                'Verified Gmail Owner Gate',
                'SVG / HTML / XSS Upload Block',
                'Owner Vault Brute-Force Lockout',
              ].map((shield) => (
                <div
                  key={shield}
                  className="rounded-2xl bg-white/8 border border-white/15 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-sky-100"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{shield}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl surface-card p-5 space-y-3">
            {securityEvents.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <ShieldCheck className="w-10 h-10 mx-auto text-emerald-600" />
                <p className="text-sm text-[var(--color-ink-secondary)]">
                  {t.ownerSecurityNoEvents}
                </p>
              </div>
            ) : (
              securityEvents.map((evt) => (
                <div
                  key={evt.id}
                  className={`rounded-2xl border p-4 flex items-start justify-between gap-3 ${
                    evt.severity === 'high'
                      ? 'bg-rose-50 border-rose-200 text-rose-950'
                      : evt.severity === 'medium'
                        ? 'bg-amber-50 border-amber-200 text-amber-950'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold uppercase tracking-wide">
                          {evt.eventType}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold">
                          {evt.severity}
                        </span>
                        <span className="text-[11px] opacity-75 tabular-nums">
                          {formatPostDate(evt.createdAt, locale)}
                        </span>
                      </div>
                      <p className="text-xs mt-1 leading-relaxed break-words">{evt.detail}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSecurityEvent(evt.id)}
                    aria-label={t.ownerSecurityClearBtn}
                    className="px-3 py-1 rounded-full bg-white/85 hover:bg-white text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    {t.close}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SECTION 4: Push App Update Broadcast to All Users */}
      {section === 'updates' && (
        <div className="mt-6 rounded-3xl surface-card p-6 max-w-xl space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl btn-hd-primary flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5" />
            </span>
            <div>
              <h2 className="editorial-display text-lg font-bold">{t.ownerUpdatesTitle}</h2>
              <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5">
                {t.ownerUpdatesDesc}
              </p>
            </div>
          </div>

          <form onSubmit={handlePublishUpdate} className="space-y-3 pt-2">
            <label className="block">
              <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                {t.ownerUpdatesVersionLabel}
              </span>
              <input
                type="text"
                required
                maxLength={24}
                value={relVersion}
                onChange={(e) => setRelVersion(e.target.value)}
                placeholder="1.2.0"
                className="w-full px-4 py-2.5 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                {t.ownerUpdatesNotesKmLabel}
              </span>
              <textarea
                rows={2}
                maxLength={400}
                value={relNotesKm}
                onChange={(e) => setRelNotesKm(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none resize-none"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                {t.ownerUpdatesNotesEnLabel}
              </span>
              <textarea
                rows={2}
                maxLength={400}
                value={relNotesEn}
                onChange={(e) => setRelNotesEn(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none resize-none"
              />
            </label>

            <button
              type="submit"
              disabled={publishingRel || !relVersion.trim()}
              className="btn-hd-primary w-full py-3 rounded-full text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {publishingRel ? t.loading : t.ownerUpdatesPublishBtn}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
