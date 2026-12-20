import { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Loader2,
  ShieldAlert,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { isQuotaError } from '../lib/firebase';
import { type Dictionary } from '../lib/i18n';
import {
  MediaTooLargeError,
  uploadImageFile,
  uploadVideoFile,
} from '../lib/mediaService';
import { estimateReadTimeMinutes, LIMITS, validatePostPayload } from '../lib/validation';
import type {
  AppUser,
  AttachmentType,
  DifficultyLevel,
  Locale,
  Post,
  PostCategory,
  PostPayload,
  PostStatus,
  PostType,
} from '../types';
import { RichContent } from './RichContent';
import { SafeImage } from './SafeImage';
import { VideoPlayer } from './VideoPlayer';

interface PublishModalProps {
  user: AppUser;
  initialPost?: Post | null;
  defaultType?: PostType;
  isOwnerOrAdmin: boolean;
  locale: Locale;
  t: Dictionary;
  onClose: () => void;
  onSubmit: (payload: PostPayload, existingPostId?: string) => Promise<void>;
}

export function PublishModal({
  user,
  initialPost,
  defaultType = 'lesson',
  isOwnerOrAdmin,
  locale,
  t,
  onClose,
  onSubmit,
}: PublishModalProps) {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [showMore, setShowMore] = useState(Boolean(initialPost?.attachmentUrl || initialPost?.titleEn));

  const [type, setType] = useState<PostType>(initialPost?.type ?? defaultType);
  const [category, setCategory] = useState<PostCategory>(initialPost?.category ?? 'culture');
  const [titleKm, setTitleKm] = useState(initialPost?.titleKm ?? '');
  const [titleEn, setTitleEn] = useState(initialPost?.titleEn ?? '');
  const [summaryKm, setSummaryKm] = useState(initialPost?.summaryKm ?? '');
  const [summaryEn, setSummaryEn] = useState(initialPost?.summaryEn ?? '');
  const [body, setBody] = useState(initialPost?.body ?? '');
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialPost?.coverImageUrl ?? '',
  );
  const [videoUrl, setVideoUrl] = useState(initialPost?.videoUrl ?? '');
  const [galleryUrls, setGalleryUrls] = useState<string[]>(initialPost?.galleryUrls ?? []);
  const [attachmentUrl, setAttachmentUrl] = useState(initialPost?.attachmentUrl ?? '');
  const [attachmentName, setAttachmentName] = useState(initialPost?.attachmentName ?? '');
  const [attachmentType, setAttachmentType] = useState<AttachmentType>(
    initialPost?.attachmentType && initialPost.attachmentType !== 'NONE'
      ? initialPost.attachmentType
      : 'PDF',
  );
  const [attachmentSizeLabel, setAttachmentSizeLabel] = useState(
    initialPost?.attachmentSizeLabel ?? '',
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    initialPost?.difficulty ?? 'beginner',
  );
  const [readTimeMinutes, setReadTimeMinutes] = useState<number>(
    initialPost?.readTimeMinutes ?? 3,
  );
  const [status, setStatus] = useState<PostStatus>(
    isOwnerOrAdmin
      ? initialPost?.status ?? 'published'
      : initialPost?.status === 'draft'
        ? 'draft'
        : 'pending',
  );

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoUploadPct, setVideoUploadPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [videoHintMsg, setVideoHintMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePickPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setErrorMsg('');
    setUploadingPhoto(true);
    try {
      const remaining = Math.max(0, LIMITS.galleryMax - galleryUrls.length);
      const selected = files.slice(0, Math.max(1, remaining));
      const uploadedRefs: string[] = [];

      for (const file of selected) {
        const ref = await uploadImageFile(user, file, 960);
        uploadedRefs.push(ref);
      }

      if (uploadedRefs.length > 0) {
        if (!coverImageUrl) {
          setCoverImageUrl(uploadedRefs[0]);
          const extras = uploadedRefs.slice(1);
          if (extras.length > 0) {
            setGalleryUrls((prev) => [...prev, ...extras].slice(0, LIMITS.galleryMax));
          }
        } else {
          setGalleryUrls((prev) => [...prev, ...uploadedRefs].slice(0, LIMITS.galleryMax));
        }
      }
    } catch (err) {
      setErrorMsg(isQuotaError(err) ? t.errQuotaExceeded : t.mediaUploadError);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePickVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg('');
    setVideoHintMsg('');
    setUploadingVideo(true);
    setVideoUploadPct(0);
    try {
      const ref = await uploadVideoFile(user, file, (pct) => {
        setVideoUploadPct(pct);
      });
      setVideoUrl(ref);
      setType('video');
    } catch (err) {
      if (err instanceof MediaTooLargeError) {
        setVideoHintMsg(
          locale === 'km'
            ? 'វីដេអូនេះធំជាង 120 MB — សូមបិទភ្ជាប់តំណ YouTube / Vimeo ឬ MP4 ខាងក្រោមដើម្បីបង្ហោះបាន។'
            : 'This video is over 120 MB — paste a YouTube, Vimeo, or direct MP4 link below to publish.',
        );
        setType('video');
      } else if (isQuotaError(err)) {
        setErrorMsg(t.errQuotaExceeded);
      } else {
        setErrorMsg(t.mediaUploadError);
      }
    } finally {
      setUploadingVideo(false);
      setVideoUploadPct(0);
    }
  };

  const handleBodyChange = (val: string) => {
    setBody(val);
    if (!initialPost) {
      setReadTimeMinutes(estimateReadTimeMinutes(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (type === 'video' && !coverImageUrl.trim()) {
      setErrorMsg(
        locale === 'km'
          ? 'សូមបន្ថែមរូបភាពគម្រប ដើម្បីបង្ហាញវីដេអូរបស់អ្នក។'
          : 'Add a cover image so people can preview your video.',
      );
      return;
    }

    const payload: PostPayload = {
      type,
      category,
      titleKm,
      titleEn,
      summaryKm,
      summaryEn,
      body: body.trim() || titleKm.trim() || titleEn.trim(),
      coverImageUrl: coverImageUrl.trim(),
      videoUrl,
      galleryUrls,
      attachmentUrl,
      attachmentName,
      attachmentType: attachmentUrl.trim() ? attachmentType : 'NONE',
      attachmentSizeLabel,
      difficulty: type === 'lesson' ? difficulty : 'none',
      readTimeMinutes: Number(readTimeMinutes) || 1,
      status: isOwnerOrAdmin ? status : status === 'draft' ? 'draft' : 'pending',
    };

    const validation = validatePostPayload(payload);
    if (!validation.valid) {
      const key = validation.errorKey as keyof Dictionary;
      setErrorMsg(String(t[key] || t.errSaveFailed));
      return;
    }

    setSaving(true);
    try {
      await onSubmit(payload, initialPost?.id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.errSaveFailed;
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  const previewTitle = (locale === 'km' ? titleKm || titleEn : titleEn || titleKm) || '—';
  const previewSummary = locale === 'km' ? summaryKm || summaryEn : summaryEn || summaryKm;

  const inputClass =
    'w-full px-4 py-2.5 rounded-2xl text-[16px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] text-[var(--color-ink)] focus:border-blue-500 focus:outline-none transition-colors';

  const typeOptions: Array<{ value: PostType; label: string }> = [
    { value: 'video', label: t.typeVideo },
    { value: 'photo', label: t.typePhoto },
    { value: 'lesson', label: t.typeLesson },
    { value: 'document', label: t.typeDocument },
    { value: 'article', label: t.typeArticle },
  ];

  const categoryOptions: Array<{ value: PostCategory; label: string }> = [
    { value: 'culture', label: t.catCulture },
    { value: 'general', label: t.catGeneral },
    { value: 'it', label: t.catIt },
    { value: 'school', label: t.catSchool },
    { value: 'community', label: t.catCommunity },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={initialPost ? t.modalEditTitle : t.modalCreateTitle}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-start justify-center overflow-y-auto p-0 sm:p-6 md:p-10"
    >
      <div className="rounded-t-[32px] sm:rounded-[32px] surface-card bg-white/95 w-full max-w-2xl sm:my-auto max-h-[95dvh] flex flex-col overflow-hidden animate-slide-up-sheet sm:animate-fade-in">
        {/* Hidden real phone gallery pickers */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*,.svg,.png,.jpg,.jpeg,.jfif,.webp,.gif,.heic,.heif,.avif,.bmp,.ico,.tiff,.tif"
          multiple
          onChange={handlePickPhotos}
          className="hidden"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*,.mp4,.m4v,.mov,.webm,.ogv,.ogg,.3gp,.mkv,.avi"
          onChange={handlePickVideo}
          className="hidden"
        />

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[var(--color-line)] flex items-center justify-between gap-4 shrink-0">
          <h2 className="editorial-display text-lg sm:text-xl font-bold text-[var(--color-ink)]">
            {initialPost ? t.modalEditTitle : t.modalCreateTitle}
          </h2>
          <div className="flex items-center gap-2">
            <div className="inline-flex bg-slate-100 rounded-full p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTab('write')}
                className={`px-3.5 py-1.5 rounded-full cursor-pointer transition-all ${
                  tab === 'write' ? 'bg-white text-[var(--color-lapis)] shadow-sm' : 'text-slate-600'
                }`}
              >
                {t.tabWrite}
              </button>
              <button
                type="button"
                onClick={() => setTab('preview')}
                className={`px-3.5 py-1.5 rounded-full cursor-pointer transition-all ${
                  tab === 'preview' ? 'bg-white text-[var(--color-lapis)] shadow-sm' : 'text-slate-600'
                }`}
              >
                {t.tabPreview}
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-[var(--color-ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'preview' ? (
            <div className="p-5 sm:p-7 space-y-4">
              {videoUrl.trim() ? (
                <VideoPlayer url={videoUrl} title={previewTitle} />
              ) : (
                coverImageUrl && (
                  <div className="aspect-[16/9] w-full rounded-3xl overflow-hidden bg-[var(--color-paper-muted)]">
                    <SafeImage
                      src={coverImageUrl}
                      alt={previewTitle}
                      fallbackType={type}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )
              )}
              <h3 className="editorial-display text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
                {previewTitle}
              </h3>
              {previewSummary && (
                <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                  {previewSummary}
                </p>
              )}
              <div className="pt-4 border-t border-[var(--color-line)]">
                <RichContent content={body || '—'} />
              </div>
            </div>
          ) : (
            <form id="publish-form" onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
              {!isOwnerOrAdmin && (
                <div className="rounded-2xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-sky-950 leading-relaxed">
                  <ShieldAlert className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t.pendingNotice}</span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-2xl text-xs sm:text-sm text-[var(--color-crimson)] bg-rose-50 border border-rose-200"
                >
                  {errorMsg}
                </div>
              )}

              {/* Simple Type Pills */}
              <div className="flex overflow-x-auto scrollbar-none gap-1.5 pb-0.5">
                {typeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setType(opt.value)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      type === opt.value ? 'btn-hd-primary' : 'btn-hd-soft'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Simple Category Pills */}
              <div className="flex overflow-x-auto scrollbar-none gap-1.5 pb-0.5">
                {categoryOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCategory(opt.value)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                      category === opt.value
                        ? 'bg-blue-50 text-[var(--color-lapis)] border-blue-300'
                        : 'bg-white text-[var(--color-ink-secondary)] border-[var(--color-line)] hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* TikTok-style Direct Phone Photo & Video Picker */}
              <div className="rounded-3xl bg-gradient-to-br from-slate-50 via-sky-50/60 to-blue-50/60 border border-sky-200/80 p-3.5 sm:p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => photoInputRef.current?.click()}
                    className="rounded-2xl bg-white hover:bg-blue-50/70 border border-sky-200 px-3 py-4 flex flex-col items-center justify-center gap-1.5 text-center shadow-sm transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60"
                  >
                    {uploadingPhoto ? (
                      <Loader2 className="w-6 h-6 text-[var(--color-lapis)] animate-spin" />
                    ) : (
                      <ImagePlus className="w-6 h-6 text-[var(--color-lapis)]" aria-hidden="true" />
                    )}
                    <span className="text-xs font-bold text-[var(--color-ink)]">
                      {uploadingPhoto ? t.mediaUploading : t.pickPhotosFromPhone}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={uploadingVideo}
                    onClick={() => videoInputRef.current?.click()}
                    className="rounded-2xl bg-white hover:bg-blue-50/70 border border-sky-200 px-3 py-4 flex flex-col items-center justify-center gap-1.5 text-center shadow-sm transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60"
                  >
                    {uploadingVideo ? (
                      <Loader2 className="w-6 h-6 text-[var(--color-lapis)] animate-spin" />
                    ) : (
                      <Video className="w-6 h-6 text-[var(--color-lapis)]" aria-hidden="true" />
                    )}
                    <span className="text-xs font-bold text-[var(--color-ink)]">
                      {uploadingVideo
                        ? `${t.mediaUploading} ${videoUploadPct}%`
                        : t.pickVideoFromPhone}
                    </span>
                  </button>
                </div>

                {uploadingVideo && (
                  <div className="space-y-1">
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-200"
                        style={{ width: `${Math.max(4, videoUploadPct)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-center font-semibold text-blue-700 tabular-nums">
                      {locale === 'km'
                        ? `កំពុងផ្ទុកវីដេអូឡើង ${videoUploadPct}% — សូមកុំបិទផ្ទាំងនេះ`
                        : `Uploading video ${videoUploadPct}% — please keep this window open`}
                    </p>
                  </div>
                )}

                <p className="text-[11px] text-[var(--color-ink-muted)] text-center leading-relaxed">
                  {t.galleryPermissionHint}
                </p>

                {videoHintMsg && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950 leading-relaxed">
                    {videoHintMsg}
                  </div>
                )}

                {/* Selected Video Preview / Link */}
                {(type === 'video' || videoUrl) && (
                  <div className="space-y-2">
                    {videoUrl && (
                      <div className="relative">
                        <VideoPlayer url={videoUrl} title={previewTitle} />
                        <button
                          type="button"
                          onClick={() => setVideoUrl('')}
                          aria-label={t.delete}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-slate-950/70 text-white flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <input
                      type="text"
                      value={videoUrl.startsWith('sastra-media://') ? '' : videoUrl}
                      onChange={(e) => {
                        setVideoUrl(e.target.value);
                        setVideoHintMsg('');
                      }}
                      maxLength={LIMITS.url}
                      placeholder={`${t.orPasteLinkLabel}: https://youtube.com/... or .mp4`}
                      className={inputClass}
                    />
                  </div>
                )}

                {/* Selected Photos Visual Thumbnail Strip */}
                {(coverImageUrl || galleryUrls.length > 0) && (
                  <div className="flex gap-2 overflow-x-auto scrollbar-none pt-1">
                    {coverImageUrl && (
                      <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-blue-500 shrink-0 bg-white">
                        <SafeImage
                          src={coverImageUrl}
                          alt="Cover"
                          fallbackType="photo"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setCoverImageUrl('')}
                          aria-label={t.delete}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-950/70 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {galleryUrls.map((url, idx) => (
                      <div
                        key={`${url}_${idx}`}
                        className="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-white"
                      >
                        <SafeImage
                          src={url}
                          alt={`Gallery ${idx + 1}`}
                          fallbackType="photo"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={t.delete}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-950/70 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* No sample/test preset images — users upload real thumbnails/photos */}
              </div>

              {/* Clean Title & Caption (no noisy toolbar!) */}
              <input
                type="text"
                value={titleKm}
                onChange={(e) => setTitleKm(e.target.value)}
                maxLength={LIMITS.titleKm}
                placeholder={t.titleQuickPlaceholder}
                aria-label={t.fieldTitleKm}
                className={`${inputClass} font-semibold`}
              />

              <div>
                <textarea
                  rows={4}
                  value={body}
                  onChange={(e) => handleBodyChange(e.target.value)}
                  maxLength={LIMITS.body}
                  placeholder={t.captionPlaceholder}
                  aria-label={t.fieldBody}
                  className={`${inputClass} leading-relaxed resize-y`}
                />
                <div className="mt-1 px-1 flex items-center justify-between gap-2 text-[11px] text-[var(--color-ink-muted)]">
                  <span>{t.pasteRichHint}</span>
                  <span className="tabular-nums shrink-0">
                    {body.length}/{LIMITS.body}
                  </span>
                </div>
              </div>

              {/* Collapsible More Options (keeps publishing effortless!) */}
              <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)]/60 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowMore((prev) => !prev)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
                >
                  <span>{t.moreOptionsLabel}</span>
                  {showMore ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showMore && (
                  <div className="px-4 pb-4 pt-1 space-y-3.5 border-t border-[var(--color-line)]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                          {t.fieldTitleEn}
                        </span>
                        <input
                          type="text"
                          value={titleEn}
                          onChange={(e) => setTitleEn(e.target.value)}
                          maxLength={LIMITS.titleEn}
                          className={inputClass}
                        />
                      </label>

                      <label className="block">
                        <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                          {t.fieldStatus}
                        </span>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as PostStatus)}
                          className={inputClass}
                        >
                          {isOwnerOrAdmin ? (
                            <>
                              <option value="published">{t.statusPublished}</option>
                              <option value="pending">{t.statusPending}</option>
                              <option value="draft">{t.statusDraft}</option>
                            </>
                          ) : (
                            <>
                              <option value="pending">{t.statusPending}</option>
                              <option value="draft">{t.statusDraft}</option>
                            </>
                          )}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                          {t.fieldSummaryKm}
                        </span>
                        <textarea
                          rows={2}
                          value={summaryKm}
                          onChange={(e) => setSummaryKm(e.target.value)}
                          maxLength={LIMITS.summaryKm}
                          className={`${inputClass} resize-none`}
                        />
                      </label>

                      <label className="block">
                        <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                          {t.fieldSummaryEn}
                        </span>
                        <textarea
                          rows={2}
                          value={summaryEn}
                          onChange={(e) => setSummaryEn(e.target.value)}
                          maxLength={LIMITS.summaryEn}
                          className={`${inputClass} resize-none`}
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block sm:col-span-2">
                        <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                          {t.fieldAttachmentUrl}
                        </span>
                        <input
                          type="text"
                          value={attachmentUrl}
                          onChange={(e) => setAttachmentUrl(e.target.value)}
                          maxLength={LIMITS.url}
                          placeholder="https://drive.google.com/..."
                          className={inputClass}
                        />
                      </label>

                      <label className="block">
                        <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                          {t.fieldAttachmentName}
                        </span>
                        <input
                          type="text"
                          value={attachmentName}
                          onChange={(e) => setAttachmentName(e.target.value)}
                          maxLength={LIMITS.attachmentName}
                          className={inputClass}
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                            {t.fieldAttachmentType}
                          </span>
                          <select
                            value={attachmentType}
                            onChange={(e) => setAttachmentType(e.target.value as AttachmentType)}
                            className={inputClass}
                          >
                            <option value="PDF">PDF</option>
                            <option value="DOCX">DOCX</option>
                            <option value="SLIDES">SLIDES</option>
                            <option value="LINK">LINK</option>
                          </select>
                        </label>
                        <label className="block">
                          <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                            {t.fieldAttachmentSize}
                          </span>
                          <input
                            type="text"
                            value={attachmentSizeLabel}
                            onChange={(e) => setAttachmentSizeLabel(e.target.value)}
                            maxLength={LIMITS.attachmentSizeLabel}
                            placeholder="2.4 MB"
                            className={`${inputClass} tabular-nums`}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {type === 'lesson' && (
                        <label className="block">
                          <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                            {t.fieldDifficulty}
                          </span>
                          <select
                            value={difficulty}
                            onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                            className={inputClass}
                          >
                            <option value="beginner">{t.diffBeginner}</option>
                            <option value="intermediate">{t.diffIntermediate}</option>
                            <option value="advanced">{t.diffAdvanced}</option>
                          </select>
                        </label>
                      )}
                      <label className="block">
                        <span className="block text-[11px] font-semibold text-[var(--color-ink-secondary)] mb-1">
                          {t.fieldReadTime}
                        </span>
                        <input
                          type="number"
                          min={LIMITS.readTimeMin}
                          max={LIMITS.readTimeMax}
                          value={readTimeMinutes}
                          onChange={(e) => setReadTimeMinutes(Number(e.target.value))}
                          className={`${inputClass} tabular-nums`}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Sticky Footer HD Action Bar */}
        <div className="px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[var(--color-line)] bg-white/95 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-hd-soft px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            form="publish-form"
            disabled={saving || uploadingPhoto || uploadingVideo}
            className="btn-hd-primary px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            {saving
              ? t.loading
              : initialPost
                ? t.saveChanges
                : isOwnerOrAdmin && status === 'published'
                  ? t.publishSubmit
                  : t.submitForReview}
          </button>
        </div>
      </div>
    </div>
  );
}
