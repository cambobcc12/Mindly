import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  Bell,
  CheckCircle2,
  Clock,
  Inbox,
  MessageSquare,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { isQuotaError } from '../lib/firebase';
import { getCategoryLabel, getStatusLabel, getTypeLabel, type Dictionary } from '../lib/i18n';
import { uploadAudioBlob, uploadImageFile } from '../lib/mediaService';
import {
  claimUsername,
  ensureConversation,
  searchPublicProfiles,
  sendChatMessage,
  subscribeConversations,
  subscribeMessages,
  UsernameTakenError,
} from '../lib/postsService';
import { formatPostDate, getPostTitle, isValidUsername, LIMITS, normalizeUsername } from '../lib/validation';
import type {
  AppUser,
  ChatMessage,
  ConversationRecord,
  Locale,
  Post,
  PublicProfileSummary,
} from '../types';
import { GlassCommentBox, type UnifiedComposePayload } from './GlassCommentBox';
import { MediaAvatar } from './MediaAvatar';
import { SafeImage } from './SafeImage';
import { VerifiedBadge } from './VerifiedBadge';
import { VoiceAudioPlayer } from './VoiceAudioPlayer';

interface InboxViewProps {
  user: AppUser;
  myPosts: Post[];
  pendingCount: number;
  locale: Locale;
  t: Dictionary;
  initialChatTarget: PublicProfileSummary | null;
  onClearInitialChatTarget: () => void;
  onOpenPost: (post: Post) => void;
  onViewProfile: (uid: string) => void;
  onOpenImage: (url: string, caption: string) => void;
  onOwnerVaultClick: () => void;
  onUsernameClaimed: (username: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function InboxView({
  user,
  myPosts,
  pendingCount,
  locale,
  t,
  initialChatTarget,
  onClearInitialChatTarget,
  onOpenPost,
  onViewProfile,
  onOpenImage,
  onOwnerVaultClick,
  onUsernameClaimed,
  onNotify,
}: InboxViewProps) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [tab, setTab] = useState<'messages' | 'updates'>('updates');
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [msgText, setMsgText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  // Username search
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<PublicProfileSummary[] | null>(null);

  // Mandatory @username onboarding for Inbox chat
  const [newUsername, setNewUsername] = useState('');
  const [usernameErr, setUsernameErr] = useState('');
  const [savingUsername, setSavingUsername] = useState(false);

  const statusItems = useMemo(
    () =>
      myPosts.filter(
        (p) => p.status === 'pending' || p.status === 'published' || p.status === 'rejected',
      ),
    [myPosts],
  );

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeConvId) || null,
    [activeConvId, conversations],
  );

  // Subscribe to conversations list
  useEffect(() => {
    const unsub = subscribeConversations(user.uid, setConversations);
    return () => unsub();
  }, [user.uid]);

  // Subscribe to active chat thread messages
  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }
    const unsub = subscribeMessages(activeConvId, setMessages);
    return () => unsub();
  }, [activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Handle opening chat directly from a user's PublicProfileModal
  useEffect(() => {
    if (!initialChatTarget) return;
    setTab('messages');
    if (!user.username) {
      return;
    }
    ensureConversation(user, initialChatTarget)
      .then((convId) => {
        setActiveConvId(convId);
        onClearInitialChatTarget();
      })
      .catch(() => {
        onNotify(t.errSaveFailed, true);
        onClearInitialChatTarget();
      });
  }, [initialChatTarget, onClearInitialChatTarget, onNotify, t.errSaveFailed, user]);

  const handleClaimUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setUsernameErr('');
    const clean = normalizeUsername(newUsername);
    if (!isValidUsername(clean)) {
      setUsernameErr(t.profileUsernameInvalid);
      return;
    }
    setSavingUsername(true);
    try {
      const saved = await claimUsername(user, clean);
      onUsernameClaimed(saved);
      onNotify(t.profileUsernameSaved);
    } catch (err) {
      if (err instanceof UsernameTakenError) {
        setUsernameErr(t.profileUsernameTaken);
      } else {
        setUsernameErr(t.errSaveFailed);
      }
    } finally {
      setSavingUsername(false);
    }
  };

  const handleSearchUsers = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const list = await searchPublicProfiles(q);
      setSearchResults(list.filter((p) => p.uid !== user.uid));
    } finally {
      setSearching(false);
    }
  };

  const handleOpenChatWithProfile = async (profile: PublicProfileSummary) => {
    try {
      const convId = await ensureConversation(user, profile);
      setActiveConvId(convId);
      setSearchResults(null);
      setSearchQuery('');
    } catch {
      onNotify(t.errSaveFailed, true);
    }
  };

  const handleSendChat = async (payload: UnifiedComposePayload) => {
    if (!activeConv) return;
    setSendingMsg(true);
    try {
      let imageUrl = '';
      let audioUrl = '';
      if (payload.imageFile) {
        imageUrl = await uploadImageFile(user, payload.imageFile, 900);
      }
      if (payload.audioBlob) {
        audioUrl = await uploadAudioBlob(user, payload.audioBlob);
      }
      await sendChatMessage(activeConv, user, {
        text: payload.text,
        imageUrl,
        audioUrl,
        audioDurationSec: payload.audioDurationSec,
      });
      setMsgText('');
    } catch (err) {
      onNotify(isQuotaError(err) ? t.errQuotaExceeded : t.mediaUploadError, true);
    } finally {
      setSendingMsg(false);
    }
  };

  const getPeer = (conv: ConversationRecord) => {
    const meIsA = conv.peerAId === user.uid;
    return {
      uid: meIsA ? conv.peerBId : conv.peerAId,
      name: meIsA ? conv.peerBName : conv.peerAName,
      username: meIsA ? conv.peerBUsername : conv.peerAUsername,
      photo: meIsA ? conv.peerBPhoto : conv.peerAPhoto,
      isOwner: meIsA ? conv.peerBOwner : conv.peerAOwner,
    };
  };

  const rejectedCount = myPosts.filter((p) => p.status === 'rejected').length;

  return (
    <div className="max-w-[960px] mx-auto px-2.5 sm:px-5 md:px-10 py-4 sm:py-6 md:py-10 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="rounded-3xl surface-card px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl btn-hd-primary flex items-center justify-center shrink-0">
            <Inbox className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="editorial-display text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
              {t.inboxTitle}
            </h1>
            {user.username && (
              <p className="text-xs font-semibold text-[var(--color-lapis)]">@{user.username}</p>
            )}
          </div>
        </div>
        {user.isOwner && <VerifiedBadge size="md" title={t.ownerVerifiedLabel} />}
      </div>

      {/* Unified Inbox Pill Tabs: Post Updates vs Study Messages */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-full surface-card max-w-md">
        <button
          type="button"
          onClick={() => {
            setTab('updates');
            setActiveConvId(null);
          }}
          className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            tab === 'updates' ? 'btn-hd-primary' : 'text-[var(--color-ink-secondary)] hover:bg-slate-100'
          }`}
        >
          <Bell className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.inboxUpdatesTab}</span>
          {(pendingCount > 0 && user.isOwner) || rejectedCount > 0 ? (
            <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold tabular-nums leading-none">
              {user.isOwner ? pendingCount : rejectedCount}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={() => setTab('messages')}
          className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            tab === 'messages' ? 'btn-hd-primary' : 'text-[var(--color-ink-secondary)] hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.inboxMessagesTab}</span>
        </button>
      </div>

      {/* TAB 1: POST STATUS UPDATES (Pending / Approved / Rejected + Reason) */}
      {tab === 'updates' && (
        <div className="space-y-4">
          {user.isOwner && (
            <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-5 sm:p-6 shadow-[0_18px_40px_-14px_rgba(29,78,216,0.65)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-100">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{t.ownerVerifiedLabel}</span>
                </div>
                <h2 className="editorial-display text-lg font-bold">
                  {t.inboxOwnerQueueTitle} ({pendingCount})
                </h2>
                <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
                  {t.inboxOwnerQueueDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onOwnerVaultClick}
                className="glass-send-orb px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.inboxOpenQueueBtn}
              </button>
            </div>
          )}

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[var(--color-ink-secondary)] px-1">
              {t.inboxYourUpdatesTitle}
            </h2>

            {statusItems.length === 0 ? (
              <div className="rounded-3xl surface-card py-14 px-4 text-center text-sm text-[var(--color-ink-muted)]">
                {t.inboxEmpty}
              </div>
            ) : (
              statusItems.map((post) => {
                const title = getPostTitle(post, locale);
                const StatusIcon =
                  post.status === 'published'
                    ? CheckCircle2
                    : post.status === 'rejected'
                      ? XCircle
                      : Clock;
                const iconStyle =
                  post.status === 'published'
                    ? 'bg-emerald-50 text-emerald-700'
                    : post.status === 'rejected'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-amber-50 text-amber-700';
                const statusBadgeStyle =
                  post.status === 'published'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : post.status === 'rejected'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-amber-50 text-amber-800 border-amber-200';

                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => onOpenPost(post)}
                    className={`w-full text-left rounded-3xl surface-card p-4 sm:p-5 flex items-start gap-3.5 transition-colors cursor-pointer ${
                      post.status === 'rejected'
                        ? 'border-rose-200 hover:border-rose-300'
                        : 'hover:border-blue-200'
                    }`}
                  >
                    <span
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${iconStyle}`}
                    >
                      <StatusIcon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadgeStyle}`}
                          >
                            {getStatusLabel(post.status, t)}
                          </span>
                          <span className="font-semibold text-[var(--color-lapis)]">
                            {getTypeLabel(post.type, t)} · {getCategoryLabel(post.category, t)}
                          </span>
                        </div>
                        <span className="text-[var(--color-ink-muted)] shrink-0">
                          {formatPostDate(post.createdAt, locale)}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-[var(--color-ink)] line-clamp-2 leading-relaxed">
                        {title}
                      </h3>

                      {post.status === 'pending' && (
                        <p className="text-xs text-amber-800 leading-relaxed">
                          {t.pendingNotice}
                        </p>
                      )}

                      {post.status === 'published' && (
                        <p className="text-xs text-emerald-700 leading-relaxed">
                          {t.approvedNotice}
                        </p>
                      )}

                      {post.status === 'rejected' && (
                        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-950 space-y-0.5">
                          <div className="font-bold text-rose-700">
                            {t.rejectedNoticeTitle}
                          </div>
                          {post.reviewNote && (
                            <p className="leading-relaxed">
                              <strong className="font-semibold">{t.reviewNoteLabel}:</strong>{' '}
                              {post.reviewNote}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STUDY CHAT MESSAGES (Requires unique @username!) */}
      {tab === 'messages' && (
        <>
          {!user.username ? (
            <div className="rounded-3xl surface-card p-6 sm:p-8 max-w-md mx-auto text-center space-y-4">
              <span className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 text-[var(--color-lapis)] flex items-center justify-center">
                <AtSign className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="space-y-1.5">
                <h2 className="editorial-display text-lg font-bold text-[var(--color-ink)]">
                  {t.inboxNeedUsernameTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                  {t.inboxNeedUsernameDesc}
                </p>
              </div>
              {usernameErr && (
                <div
                  role="alert"
                  className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-[var(--color-crimson)]"
                >
                  {usernameErr}
                </div>
              )}
              <form onSubmit={handleClaimUsername} className="space-y-3">
                <div className="relative">
                  <AtSign
                    className="w-4 h-4 text-[var(--color-lapis)] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) =>
                      setNewUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())
                    }
                    maxLength={LIMITS.usernameMax}
                    placeholder="sokha_kh"
                    className="w-full pl-9 pr-4 py-3 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingUsername || newUsername.length < LIMITS.usernameMin}
                  className="btn-hd-primary w-full py-3 rounded-full text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {savingUsername ? t.loading : t.inboxSetUsernameBtn}
                </button>
              </form>
            </div>
          ) : activeConv ? (
            /* Active 1-on-1 Chat Thread */
            <div className="rounded-[32px] surface-card overflow-hidden flex flex-col h-[calc(100dvh-230px)] min-h-[460px]">
              {(() => {
                const peer = getPeer(activeConv);
                return (
                  <div className="px-4 py-3 border-b border-[var(--color-line)] flex items-center justify-between gap-3 bg-white/80">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => setActiveConvId(null)}
                        aria-label={t.back}
                        className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewProfile(peer.uid)}
                        className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
                      >
                        <MediaAvatar src={peer.photo} name={peer.name} sizeClass="w-9 h-9" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 font-bold text-sm text-[var(--color-ink)] truncate">
                            <span className="truncate">{peer.name}</span>
                            {peer.isOwner && (
                              <VerifiedBadge size="sm" title={t.ownerVerifiedLabel} />
                            )}
                          </div>
                          {peer.username && (
                            <div className="text-[11px] font-medium text-[var(--color-lapis)] truncate">
                              @{peer.username}
                            </div>
                          )}
                        </div>
                      </button>
                    </div>
                  </div>
                );
              })()}

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[var(--color-paper)]/50">
                {messages.map((m) => {
                  const mine = m.senderId === user.uid;
                  return (
                    <div
                      key={m.id}
                      className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
                    >
                      {!mine && (
                        <button
                          type="button"
                          onClick={() => onViewProfile(m.senderId)}
                          className="cursor-pointer shrink-0"
                        >
                          <MediaAvatar
                            src={m.senderPhotoUrl}
                            name={m.senderName}
                            sizeClass="w-7 h-7"
                          />
                        </button>
                      )}
                      <div
                        className={`max-w-[78%] rounded-3xl px-3.5 py-2.5 space-y-1.5 shadow-sm ${
                          mine
                            ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-br-lg'
                            : 'bg-white border border-slate-200 text-[var(--color-ink)] rounded-bl-lg'
                        }`}
                      >
                        {m.text && (
                          <p className="text-sm leading-relaxed whitespace-pre-line break-words">
                            {m.text}
                          </p>
                        )}
                        {m.imageUrl && (
                          <button
                            type="button"
                            onClick={() => onOpenImage(m.imageUrl, m.senderName)}
                            className="block rounded-2xl overflow-hidden max-w-[220px] cursor-pointer"
                          >
                            <SafeImage
                              src={m.imageUrl}
                              alt={m.senderName}
                              fallbackType="photo"
                              className="w-full max-h-52 object-cover"
                            />
                          </button>
                        )}
                        {m.audioUrl && (
                          <VoiceAudioPlayer
                            src={m.audioUrl}
                            durationSec={m.audioDurationSec}
                            variant={mine ? 'dark' : 'light'}
                          />
                        )}
                        <div
                          className={`text-[10px] tabular-nums ${
                            mine ? 'text-sky-100/80 text-right' : 'text-[var(--color-ink-muted)]'
                          }`}
                        >
                          {formatPostDate(m.createdAt, locale)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-2.5 sm:p-3 bg-white/95 border-t border-[var(--color-line)]">
                <GlassCommentBox
                  value={msgText}
                  onChange={setMsgText}
                  onSend={handleSendChat}
                  submitting={sendingMsg}
                  locale={locale}
                  t={t}
                  maxLength={LIMITS.chatText}
                  placeholder={t.inboxMessagePlaceholder}
                  onNotify={onNotify}
                  compact
                />
              </div>
            </div>
          ) : (
            /* Conversation List + Search by @username */
            <div className="space-y-4">
              <form onSubmit={handleSearchUsers} className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[var(--color-ink-muted)] absolute left-4 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.inboxSearchUsernamePlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-full text-[16px] sm:text-sm surface-card focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="btn-hd-primary px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer shrink-0"
                >
                  {searching ? t.loading : t.inboxSearchBtn}
                </button>
              </form>

              {searchResults !== null && (
                <div className="rounded-3xl surface-card p-3 space-y-2">
                  {searchResults.length === 0 ? (
                    <p className="text-xs text-[var(--color-ink-muted)] text-center py-4">
                      {t.inboxNoUserFound}
                    </p>
                  ) : (
                    searchResults.map((p) => (
                      <div
                        key={p.uid}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => onViewProfile(p.uid)}
                          className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
                        >
                          <MediaAvatar src={p.photoUrl} name={p.displayName} sizeClass="w-10 h-10" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1 text-sm font-bold text-[var(--color-ink)] truncate">
                              <span className="truncate">{p.displayName}</span>
                              {p.isOwner && (
                                <VerifiedBadge size="sm" title={t.ownerVerifiedLabel} />
                              )}
                            </div>
                            {p.username && (
                              <div className="text-xs text-[var(--color-lapis)] font-medium">
                                @{p.username}
                              </div>
                            )}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenChatWithProfile(p)}
                          className="btn-hd-soft px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer shrink-0"
                        >
                          {t.sendMessageBtn}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {conversations.length === 0 ? (
                <div className="rounded-3xl surface-card py-14 px-5 text-center text-sm text-[var(--color-ink-muted)] leading-relaxed">
                  {t.inboxNoConversations}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {conversations.map((conv) => {
                    const peer = getPeer(conv);
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => setActiveConvId(conv.id)}
                        className="w-full text-left rounded-3xl surface-card p-3.5 sm:p-4 flex items-center gap-3 hover:border-blue-200 transition-colors cursor-pointer"
                      >
                        <MediaAvatar src={peer.photo} name={peer.name} sizeClass="w-11 h-11" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-sm font-bold text-[var(--color-ink)] truncate">
                              <span className="truncate">{peer.name}</span>
                              {peer.isOwner && (
                                <VerifiedBadge size="sm" title={t.ownerVerifiedLabel} />
                              )}
                            </span>
                            <span className="text-[11px] text-[var(--color-ink-muted)] shrink-0 tabular-nums">
                              {formatPostDate(conv.updatedAt, locale)}
                            </span>
                          </div>
                          {peer.username && (
                            <span className="text-[11px] font-medium text-[var(--color-lapis)]">
                              @{peer.username}
                            </span>
                          )}
                          <p className="text-xs text-[var(--color-ink-secondary)] truncate mt-0.5">
                            {conv.lastMessageText || t.inboxMessagePlaceholder}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
