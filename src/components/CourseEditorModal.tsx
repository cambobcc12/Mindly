import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { isQuotaError } from '../lib/firebase';
import type { Dictionary } from '../lib/i18n';
import {
  MediaTooLargeError,
  uploadImageFile,
  uploadVideoFile,
} from '../lib/mediaService';
import { generateSafeId, LIMITS } from '../lib/validation';
import type {
  AppUser,
  Course,
  CourseEpisode,
  CoursePayload,
  Locale,
  PostCategory,
  PostStatus,
} from '../types';
import { SafeImage } from './SafeImage';

interface CourseEditorModalProps {
  user: AppUser;
  initialCourse?: Course | null;
  locale: Locale;
  t: Dictionary;
  onClose: () => void;
  onSave: (payload: CoursePayload, existingId?: string) => Promise<void>;
}

export function CourseEditorModal({
  user,
  initialCourse,
  locale,
  t,
  onClose,
  onSave,
}: CourseEditorModalProps) {
  const km = locale === 'km';
  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  const epVideoInputRef = useRef<HTMLInputElement | null>(null);
  const [activeUploadEpIdx, setActiveUploadEpIdx] = useState<number | null>(null);

  const [titleKm, setTitleKm] = useState(initialCourse?.titleKm ?? '');
  const [titleEn, setTitleEn] = useState(initialCourse?.titleEn ?? '');
  const [summaryKm, setSummaryKm] = useState(initialCourse?.summaryKm ?? '');
  const [summaryEn, setSummaryEn] = useState(initialCourse?.summaryEn ?? '');
  const [category, setCategory] = useState<PostCategory>(initialCourse?.category ?? 'general');
  const [thumbnailUrl, setThumbnailUrl] = useState(initialCourse?.thumbnailUrl ?? '');
  const [isFree, setIsFree] = useState(initialCourse ? initialCourse.isFree : true);
  const [priceUsd, setPriceUsd] = useState<string>(
    initialCourse && initialCourse.priceUsd > 0 ? String(initialCourse.priceUsd) : '',
  );
  const [status, setStatus] = useState<PostStatus>(
    user.isAdmin
      ? initialCourse?.status ?? 'published'
      : initialCourse?.status === 'draft'
        ? 'draft'
        : 'pending',
  );
  const [episodes, setEpisodes] = useState<CourseEpisode[]>(
    initialCourse?.episodes?.length
      ? initialCourse.episodes
      : [
          {
            id: generateSafeId('ep'),
            order: 1,
            title: '',
            summary: '',
            videoUrl: '',
            durationLabel: '',
            isFree: true,
          },
        ],
  );

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingEpIdx, setUploadingEpIdx] = useState<number | null>(null);
  const [epUploadPct, setEpUploadPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg('');
    setUploadingThumb(true);
    try {
      const ref = await uploadImageFile(user, file, 1280);
      setThumbnailUrl(ref);
    } catch (err) {
      setErrorMsg(isQuotaError(err) ? t.errQuotaExceeded : t.mediaUploadError);
    } finally {
      setUploadingThumb(false);
    }
  };

  const triggerEpisodeVideoUpload = (idx: number) => {
    setActiveUploadEpIdx(idx);
    epVideoInputRef.current?.click();
  };

  const handleUploadEpVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetIdx = activeUploadEpIdx;
    e.target.value = '';
    if (!file || targetIdx === null) return;
    setErrorMsg('');
    setUploadingEpIdx(targetIdx);
    setEpUploadPct(0);
    try {
      const ref = await uploadVideoFile(user, file, (pct) => setEpUploadPct(pct));
      setEpisodes((prev) =>
        prev.map((ep, i) => (i === targetIdx ? { ...ep, videoUrl: ref } : ep)),
      );
    } catch (err) {
      if (err instanceof MediaTooLargeError) {
        setErrorMsg(
          km
            ? 'វីដេអូធំជាង 120 MB — សូមបិទភ្ជាប់តំណ YouTube ឬ MP4 សម្រាប់វគ្គនេះ។'
            : 'Video exceeds 120 MB — paste a YouTube or direct MP4 link instead.',
        );
      } else if (isQuotaError(err)) {
        setErrorMsg(t.errQuotaExceeded);
      } else {
        setErrorMsg(t.mediaUploadError);
      }
    } finally {
      setUploadingEpIdx(null);
      setEpUploadPct(0);
      setActiveUploadEpIdx(null);
    }
  };

  const addEpisode = () => {
    if (episodes.length >= 40) return;
    setEpisodes((prev) => [
      ...prev,
      {
        id: generateSafeId('ep'),
        order: prev.length + 1,
        title: '',
        summary: '',
        videoUrl: '',
        durationLabel: '',
        isFree: isFree,
      },
    ]);
  };

  const updateEpisode = (idx: number, patch: Partial<CourseEpisode>) => {
    setEpisodes((prev) => prev.map((ep, i) => (i === idx ? { ...ep, ...patch } : ep)));
  };

  const removeEpisode = (idx: number) => {
    setEpisodes((prev) =>
      prev.filter((_, i) => i !== idx).map((ep, i) => ({ ...ep, order: i + 1 })),
    );
  };

  const moveEpisode = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= episodes.length) return;
    setEpisodes((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy.map((ep, i) => ({ ...ep, order: i + 1 }));
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!titleKm.trim() && !titleEn.trim()) {
      setErrorMsg(km ? 'សូមបញ្ចូលឈ្មោះវគ្គសិក្សា។' : 'Please enter a course title.');
      return;
    }

    const numericPrice = isFree ? 0 : Math.max(0, Number(priceUsd) || 0);
    if (!isFree && numericPrice <= 0) {
      setErrorMsg(km ? 'សូមបញ្ចូលតម្លៃវគ្គសិក្សា ឬជ្រើសរើសឥតគិតថ្លៃ។' : 'Enter a valid price or mark Free.');
      return;
    }

    const payload: CoursePayload = {
      titleKm: titleKm.trim(),
      titleEn: titleEn.trim(),
      summaryKm: summaryKm.trim(),
      summaryEn: summaryEn.trim(),
      category,
      thumbnailUrl: thumbnailUrl.trim(),
      priceUsd: numericPrice,
      isFree,
      episodes: episodes.map((ep, i) => ({ ...ep, order: i + 1 })),
      status: user.isAdmin ? status : status === 'draft' ? 'draft' : 'pending',
    };

    setSaving(true);
    try {
      await onSave(payload, initialCourse?.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errSaveFailed);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-2xl text-[15px] sm:text-sm bg-[var(--color-paper)] border border-[var(--color-line-strong)] text-[var(--color-ink)] focus:border-blue-500 focus:outline-none';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-start justify-center overflow-y-auto p-0 sm:p-6"
    >
      <div className="rounded-t-[32px] sm:rounded-[32px] surface-card bg-white w-full max-w-3xl sm:my-auto max-h-[95dvh] flex flex-col overflow-hidden">
        <input
          ref={thumbInputRef}
          type="file"
          accept="image/*,.svg,.png,.jpg,.jpeg,.webp,.gif,.heic,.heif,.avif,.bmp"
          onChange={handleUploadThumbnail}
          className="hidden"
        />
        <input
          ref={epVideoInputRef}
          type="file"
          accept="video/*,.mp4,.m4v,.mov,.webm,.ogv,.ogg,.3gp,.mkv"
          onChange={handleUploadEpVideo}
          className="hidden"
        />

        <div className="px-5 py-4 border-b border-[var(--color-line)] flex items-center justify-between">
          <h2 className="editorial-display text-lg font-bold text-[var(--color-ink)]">
            {initialCourse
              ? km
                ? 'កែសម្រួលវគ្គសិក្សា'
                : 'Edit Course'
              : km
                ? 'បង្កើតវគ្គសិក្សាថ្មី'
                : 'Create New Course'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {!user.isAdmin && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 text-xs text-sky-950">
              {km
                ? 'វគ្គសិក្សារបស់គ្រូបង្រៀន នឹងផ្ញើទៅម្ចាស់កម្មវិធីពិនិត្យមុនបង្ហាញជាសាធារណៈ។'
                : 'Instructor courses are reviewed by the owner before appearing publicly.'}
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {errorMsg}
            </div>
          )}

          {/* YouTube-Style 16:9 Thumbnail Upload */}
          <div className="space-y-2">
            <span className="block text-xs font-bold text-[var(--color-ink)]">
              {km ? 'រូបផ្ទាំងមុខវគ្គសិក្សា (16:9 ដូច YouTube)' : 'Course Thumbnail (16:9)'}
            </span>
            <button
              type="button"
              disabled={uploadingThumb}
              onClick={() => thumbInputRef.current?.click()}
              className="relative aspect-video w-full rounded-2xl border-2 border-dashed border-sky-300 bg-slate-50 hover:bg-sky-50/60 overflow-hidden flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              {thumbnailUrl ? (
                <>
                  <SafeImage
                    src={thumbnailUrl}
                    alt="Thumbnail preview"
                    fallbackType="video"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-slate-950/70 text-white text-xs font-semibold">
                    {uploadingThumb ? t.mediaUploading : km ? 'ប្តូររូបភាព' : 'Change Thumbnail'}
                  </span>
                </>
              ) : (
                <>
                  {uploadingThumb ? (
                    <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
                  ) : (
                    <ImagePlus className="w-7 h-7 text-blue-600" aria-hidden="true" />
                  )}
                  <span className="text-xs font-semibold text-[var(--color-ink)]">
                    {uploadingThumb
                      ? t.mediaUploading
                      : km
                        ? 'ចុចជ្រើសរើសរូបភាពផ្ទាំងមុខពីទូរសព្ទ ឬកុំព្យូទ័រ'
                        : 'Upload 16:9 thumbnail image'}
                  </span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                {km ? 'ឈ្មោះវគ្គសិក្សា (ខ្មែរ)' : 'Course Title (Khmer)'}
              </span>
              <input
                type="text"
                value={titleKm}
                onChange={(e) => setTitleKm(e.target.value)}
                maxLength={LIMITS.titleKm}
                placeholder={km ? 'ឧ. មេរៀនរចនារូបភាពពីដំបូង' : 'Khmer title'}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                {km ? 'ឈ្មោះវគ្គសិក្សា (English)' : 'Course Title (English)'}
              </span>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                maxLength={LIMITS.titleEn}
                placeholder="Optional English title"
                className={inputClass}
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
              {km ? 'សេចក្តីសង្ខេបវគ្គសិក្សា' : 'Course Summary'}
            </span>
            <textarea
              rows={2}
              value={summaryKm}
              onChange={(e) => {
                setSummaryKm(e.target.value);
                if (!summaryEn) setSummaryEn('');
              }}
              maxLength={600}
              placeholder={km ? 'សិស្សនឹងរៀនបានអ្វីខ្លះពីវគ្គនេះ...' : 'What will students learn...'}
              className={`${inputClass} resize-none`}
            />
          </label>

          {/* Category + Pricing + Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <label className="block">
              <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                {km ? 'ប្រភេទមុខវិជ្ជា' : 'Category'}
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PostCategory)}
                className={inputClass}
              >
                <option value="general">{t.catGeneral}</option>
                <option value="it">{t.catIt}</option>
                <option value="school">{t.catSchool}</option>
                <option value="culture">{t.catCulture}</option>
                <option value="community">{t.catCommunity}</option>
              </select>
            </label>

            <div className="space-y-1">
              <span className="block text-xs font-semibold text-[var(--color-ink-secondary)]">
                {km ? 'តម្លៃវគ្គសិក្សា' : 'Pricing'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFree(true)}
                  className={`flex-1 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer ${
                    isFree ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {km ? 'ឥតគិតថ្លៃ' : 'Free'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFree(false)}
                  className={`flex-1 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer ${
                    !isFree ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {km ? 'គិតថ្លៃ' : 'Paid'}
                </button>
              </div>
              {!isFree && (
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  placeholder="USD (e.g. 9.99)"
                  className={`${inputClass} mt-1.5`}
                />
              )}
            </div>

            {user.isAdmin && (
              <label className="block">
                <span className="block text-xs font-semibold text-[var(--color-ink-secondary)] mb-1">
                  {t.fieldStatus}
                </span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PostStatus)}
                  className={inputClass}
                >
                  <option value="published">{t.statusPublished}</option>
                  <option value="draft">{t.statusDraft}</option>
                  <option value="pending">{t.statusPending}</option>
                </select>
              </label>
            )}
          </div>

          {/* Episodes / Lessons Builder */}
          <div className="space-y-3 pt-2 border-t border-[var(--color-line)]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="editorial-display text-base font-bold text-[var(--color-ink)]">
                {km ? 'បញ្ជីវគ្គមេរៀន (វគ្គ ១, វគ្គ ២, ...)' : 'Course Episodes'} ({episodes.length})
              </h3>
              <button
                type="button"
                onClick={addEpisode}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full btn-hd-soft text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{km ? 'បន្ថែមវគ្គ' : 'Add Episode'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {episodes.map((ep, idx) => (
                <div
                  key={ep.id}
                  className="rounded-2xl bg-[var(--color-paper)] border border-[var(--color-line)] p-3.5 sm:p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--color-lapis)] tabular-nums">
                      {km ? `វគ្គទី ${idx + 1}` : `Episode ${idx + 1}`}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateEpisode(idx, { isFree: !ep.isFree })}
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer ${
                          ep.isFree
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {ep.isFree
                          ? km
                            ? 'មើលឥតគិតថ្លៃ'
                            : 'Free Preview'
                          : km
                            ? 'សម្រាប់ទិញ'
                            : 'Paid'}
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveEpisode(idx, -1)}
                        aria-label="Move up"
                        className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === episodes.length - 1}
                        onClick={() => moveEpisode(idx, 1)}
                        aria-label="Move down"
                        className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {episodes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeEpisode(idx)}
                          aria-label={t.delete}
                          className="w-7 h-7 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={ep.title}
                      onChange={(e) => updateEpisode(idx, { title: e.target.value })}
                      maxLength={160}
                      placeholder={km ? `ឈ្មោះមេរៀនទី ${idx + 1}` : `Lesson ${idx + 1} title`}
                      className={`${inputClass} sm:col-span-2 bg-white`}
                    />
                    <input
                      type="text"
                      value={ep.durationLabel}
                      onChange={(e) => updateEpisode(idx, { durationLabel: e.target.value })}
                      maxLength={24}
                      placeholder={km ? 'រយៈពេល (12:30)' : 'Duration (12:30)'}
                      className={`${inputClass} bg-white`}
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={ep.summary}
                    onChange={(e) => updateEpisode(idx, { summary: e.target.value })}
                    maxLength={600}
                    placeholder={km ? 'សេចក្តីសង្ខេបខ្លីក្រោមវីដេអូវគ្គនេះ...' : 'Short summary shown below this episode video...'}
                    className={`${inputClass} bg-white resize-none`}
                  />

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      disabled={uploadingEpIdx !== null}
                      onClick={() => triggerEpisodeVideoUpload(idx)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl bg-white border border-sky-200 hover:bg-sky-50 text-xs font-semibold text-blue-700 cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      {uploadingEpIdx === idx ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span className="tabular-nums">{epUploadPct}%</span>
                        </>
                      ) : (
                        <>
                          <Video className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{km ? 'ផ្ទុកវីដេអូឡើង' : 'Upload Video'}</span>
                        </>
                      )}
                    </button>
                    <input
                      type="text"
                      value={ep.videoUrl.startsWith('sastra-media://') ? '' : ep.videoUrl}
                      onChange={(e) => updateEpisode(idx, { videoUrl: e.target.value })}
                      maxLength={LIMITS.url}
                      placeholder={
                        ep.videoUrl.startsWith('sastra-media://')
                          ? km
                            ? 'វីដេអូត្រូវបានផ្ទុកឡើងរួចរាល់'
                            : 'Video uploaded'
                          : km
                            ? 'ឬបិទភ្ជាប់តំណ YouTube / MP4'
                            : 'Or paste YouTube / MP4 link'
                      }
                      className={`${inputClass} bg-white flex-1`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--color-line)] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="btn-hd-soft px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving || uploadingThumb || uploadingEpIdx !== null}
              className="btn-hd-primary px-6 py-2.5 rounded-full text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving
                ? t.loading
                : user.isAdmin
                  ? km
                    ? 'រក្សាទុក & បោះពុម្ព'
                    : 'Save & Publish'
                  : km
                    ? 'ផ្ញើពិនិត្យ'
                    : 'Submit for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
