import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Lock,
  Pencil,
  Play,
  X,
} from 'lucide-react';
import { getCourseSummary, getCourseTitle } from '../lib/coursesService';
import { getCategoryLabel, type Dictionary } from '../lib/i18n';
import type { AppUser, Course, CourseEpisode, CourseProgress, Locale } from '../types';
import { MediaAvatar } from './MediaAvatar';
import { SafeImage } from './SafeImage';
import { VerifiedBadge } from './VerifiedBadge';
import { VideoPlayer } from './VideoPlayer';

interface CourseDetailViewProps {
  course: Course;
  progress: CourseProgress | null;
  user: AppUser | null;
  locale: Locale;
  t: Dictionary;
  onBack: () => void;
  onEditCourse: (course: Course) => void;
  onMarkEpisodeWatched: (courseId: string, episodeId: string, markComplete: boolean) => Promise<void>;
  onViewProfile: (uid: string) => void;
}

export function CourseDetailView({
  course,
  progress,
  user,
  locale,
  t,
  onBack,
  onEditCourse,
  onMarkEpisodeWatched,
  onViewProfile,
}: CourseDetailViewProps) {
  const km = locale === 'km';
  const episodes = course.episodes;
  const isOwnerOrTeacher = Boolean(
    user && (user.uid === course.teacherId || user.isAdmin),
  );

  // Default to last watched episode or first episode
  const initialEp = useMemo(() => {
    if (progress?.lastEpisodeId) {
      const found = episodes.find((e) => e.id === progress.lastEpisodeId);
      if (found) return found;
    }
    return episodes[0] || null;
  }, [episodes, progress?.lastEpisodeId]);

  const [selectedEpId, setSelectedEpId] = useState<string>(initialEp?.id || '');
  const [lockedModalEp, setLockedModalEp] = useState<CourseEpisode | null>(null);
  const [savingProgress, setSavingProgress] = useState(false);

  useEffect(() => {
    if (episodes.length > 0 && !episodes.some((e) => e.id === selectedEpId)) {
      setSelectedEpId(initialEp?.id || episodes[0].id);
    }
  }, [episodes, initialEp, selectedEpId]);

  const activeEp = episodes.find((e) => e.id === selectedEpId) || episodes[0] || null;
  const activeIdx = activeEp ? episodes.findIndex((e) => e.id === activeEp.id) : -1;
  const completedSet = useMemo(
    () => new Set(progress?.completedEpisodeIds || []),
    [progress?.completedEpisodeIds],
  );
  const lastWatchedId = progress?.lastEpisodeId || '';
  const completedCount = episodes.filter((ep) => completedSet.has(ep.id)).length;
  const progressPct =
    episodes.length > 0 ? Math.round((completedCount / episodes.length) * 100) : 0;

  const courseTitle = getCourseTitle(course, locale);
  const courseSummary = getCourseSummary(course, locale);

  const canWatchEpisode = (ep: CourseEpisode) => {
    if (isOwnerOrTeacher) return true;
    if (course.isFree || ep.isFree) return true;
    return false;
  };

  const handleSelectEpisode = async (ep: CourseEpisode) => {
    if (!canWatchEpisode(ep)) {
      setLockedModalEp(ep);
      return;
    }
    setSelectedEpId(ep.id);
    if (user) {
      try {
        await onMarkEpisodeWatched(course.id, ep.id, false);
      } catch {
        // non-blocking
      }
    }
  };

  const handleToggleCompleted = async (ep: CourseEpisode) => {
    if (!user) return;
    setSavingProgress(true);
    try {
      await onMarkEpisodeWatched(course.id, ep.id, !completedSet.has(ep.id));
    } finally {
      setSavingProgress(false);
    }
  };

  const handleNextEpisode = () => {
    if (activeIdx < 0 || activeIdx + 1 >= episodes.length) return;
    handleSelectEpisode(episodes[activeIdx + 1]);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-5 md:px-10 py-4 sm:py-6 md:py-8 space-y-5 animate-fade-in">
      {/* Top Action Row */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-hd-soft text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{km ? 'ត្រឡប់ទៅវគ្គសិក្សា' : 'Back to Courses'}</span>
        </button>

        {isOwnerOrTeacher && (
          <button
            type="button"
            onClick={() => onEditCourse(course)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-hd-soft text-xs font-semibold cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.edit}</span>
          </button>
        )}
      </div>

      {/* Main Split: Video + Summary on Left, Ordered Episodes ONLY for this course on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Active Episode Full Video Player */}
          <div className="rounded-3xl overflow-hidden bg-slate-950 shadow-[0_18px_50px_-20px_rgba(15,23,42,0.45)]">
            {activeEp && canWatchEpisode(activeEp) ? (
              activeEp.videoUrl ? (
                <VideoPlayer
                  url={activeEp.videoUrl}
                  title={activeEp.title || courseTitle}
                />
              ) : (
                <div className="relative aspect-video w-full bg-slate-900 flex items-center justify-center">
                  {course.thumbnailUrl && (
                    <SafeImage
                      src={course.thumbnailUrl}
                      alt={courseTitle}
                      fallbackType="video"
                      className="w-full h-full object-cover opacity-70"
                    />
                  )}
                  <span className="absolute px-4 py-2 rounded-full bg-black/60 text-white text-xs font-semibold">
                    {km ? 'មិនទាន់មានវីដេអូសម្រាប់វគ្គនេះទេ' : 'No video attached to this episode yet'}
                  </span>
                </div>
              )
            ) : activeEp ? (
              <div className="relative aspect-video w-full bg-slate-900 overflow-hidden flex items-center justify-center">
                {course.thumbnailUrl && (
                  <SafeImage
                    src={course.thumbnailUrl}
                    alt={courseTitle}
                    fallbackType="video"
                    className="w-full h-full object-cover opacity-45 blur-[2px] scale-105"
                  />
                )}
                <div className="relative z-10 text-center px-6 py-5 space-y-3">
                  <span className="w-14 h-14 mx-auto rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center">
                    <Lock className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {km ? 'វគ្គនេះសម្រាប់សមាជិកដែលបានទិញ' : 'This lesson is part of the paid course'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setLockedModalEp(activeEp)}
                    className="btn-hd-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {km
                        ? `ដោះសោវគ្គ ($${course.priceUsd.toFixed(2)})`
                        : `Unlock Course ($${course.priceUsd.toFixed(2)})`}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="aspect-video w-full bg-slate-900 flex items-center justify-center text-white/70 text-sm">
                {km ? 'មិនទាន់មានវគ្គមេរៀនទេ' : 'No episodes added yet'}
              </div>
            )}
          </div>

          {/* Episode Title + Summary Directly Below Video */}
          <div className="rounded-3xl surface-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)] tabular-nums">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-[var(--color-lapis)]">
                  {getCategoryLabel(course.category, t)}
                </span>
                {activeEp && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[var(--color-ink)]">
                      {km ? `វគ្គទី ${activeIdx + 1}` : `Episode ${activeIdx + 1}`} / {episodes.length}
                    </span>
                  </>
                )}
                {activeEp?.durationLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {activeEp.durationLabel}
                    </span>
                  </>
                )}
              </div>

              {activeEp && lastWatchedId === activeEp.id && (
                <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                  {km ? 'ទើបតែបានមើលអម្បាញ់មិញ' : 'Just watched'}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <h1 className="editorial-display text-xl sm:text-2xl font-bold text-[var(--color-ink)] leading-snug">
                {activeEp ? activeEp.title || courseTitle : courseTitle}
              </h1>
              <p className="text-xs text-[var(--color-ink-muted)] font-medium">
                {courseTitle}
              </p>
            </div>

            {/* Summary below video */}
            <div className="pt-3 border-t border-[var(--color-line)] space-y-2">
              <h2 className="text-xs font-bold text-[var(--color-ink)]">
                {km ? 'សេចក្តីសង្ខេបវីដេអូ' : 'Lesson Summary'}
              </h2>
              <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed whitespace-pre-line">
                {activeEp?.summary || courseSummary || (km ? 'គ្មានសេចក្តីសង្ខេបបន្ថែមទេ។' : 'No summary provided.')}
              </p>
            </div>

            {/* Actions: Mark Completed & Next Episode */}
            {activeEp && canWatchEpisode(activeEp) && (
              <div className="pt-3 border-t border-[var(--color-line)] flex flex-wrap items-center justify-between gap-2.5">
                {user ? (
                  <button
                    type="button"
                    disabled={savingProgress}
                    onClick={() => handleToggleCompleted(activeEp)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                      completedSet.has(activeEp.id)
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'btn-hd-soft'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {completedSet.has(activeEp.id)
                        ? km
                          ? 'បានរៀនចប់វគ្គនេះ'
                          : 'Completed'
                        : km
                          ? 'កត់ចំណាំថារៀនរួច'
                          : 'Mark as Watched'}
                    </span>
                  </button>
                ) : (
                  <span className="text-xs text-[var(--color-ink-muted)]">
                    {km ? 'ចូលគណនីដើម្បីរក្សាទុកវគ្គដែលបានមើល' : 'Sign in to track watched lessons'}
                  </span>
                )}

                {activeIdx >= 0 && activeIdx + 1 < episodes.length && (
                  <button
                    type="button"
                    onClick={handleNextEpisode}
                    className="btn-hd-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    <span>{km ? 'មើលវគ្គបន្ទាប់' : 'Next Episode'}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            {/* Teacher Info Row */}
            <div className="pt-3 border-t border-[var(--color-line)] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onViewProfile(course.teacherId)}
                className="flex items-center gap-2.5 cursor-pointer hover:opacity-80"
              >
                <MediaAvatar
                  src={course.teacherPhotoUrl}
                  name={course.teacherName}
                  sizeClass="w-9 h-9"
                  textClass="text-sm"
                />
                <div className="text-left">
                  <div className="text-xs font-bold text-[var(--color-ink)] inline-flex items-center gap-1">
                    <span>{course.teacherName}</span>
                    <VerifiedBadge
                      tier={course.teacherVerificationTier}
                      isOwnerFallback={course.teacherIsOwner}
                      size="sm"
                    />
                  </div>
                  <div className="text-[11px] text-[var(--color-ink-muted)]">
                    {km ? 'គ្រូបង្រៀន' : 'Instructor'}
                  </div>
                </div>
              </button>

              <span className="text-xs font-bold text-[var(--color-ink)] tabular-nums">
                {course.isFree
                  ? km
                    ? 'ឥតគិតថ្លៃ'
                    : 'Free'
                  : `$${course.priceUsd.toFixed(2)}`}
              </span>
            </div>
          </div>
        </div>

        {/* Right Panel: Ordered Episodes ONLY for this single course */}
        <aside className="lg:col-span-4 rounded-3xl surface-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[var(--color-line)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="editorial-display text-base font-bold text-[var(--color-ink)]">
                {km ? 'បញ្ជីវគ្គមេរៀន' : 'Course Episodes'}
              </h2>
              <span className="text-xs font-semibold text-[var(--color-ink-muted)] tabular-nums">
                {completedCount}/{episodes.length}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {lastWatchedId && (
              <p className="text-[11px] text-amber-800 font-medium">
                {km
                  ? 'វគ្គដែលអ្នកទើបតែបានមើលអម្បាញ់មិញ ត្រូវបានសម្គាល់ពណ៌លឿង។'
                  : 'Your most recently watched lesson is highlighted below.'}
              </p>
            )}
          </div>

          <div className="divide-y divide-[var(--color-line)] max-h-[540px] overflow-y-auto">
            {episodes.length === 0 ? (
              <p className="p-6 text-center text-xs text-[var(--color-ink-muted)]">
                {km ? 'មិនទាន់មានវគ្គមេរៀនទេ។' : 'No episodes yet.'}
              </p>
            ) : (
              episodes.map((ep, idx) => {
                const isSelected = activeEp?.id === ep.id;
                const isDone = completedSet.has(ep.id);
                const isJustWatched = lastWatchedId === ep.id;
                const unlocked = canWatchEpisode(ep);

                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => handleSelectEpisode(ep)}
                    className={`w-full text-left px-4 py-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-50/90'
                        : isJustWatched
                          ? 'bg-amber-50/70 hover:bg-amber-50'
                          : 'hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold tabular-nums ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : isDone
                            ? 'bg-emerald-100 text-emerald-700'
                            : unlocked
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {!unlocked ? (
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : isDone && !isSelected ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : isSelected ? (
                        <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" aria-hidden="true" />
                      ) : (
                        idx + 1
                      )}
                    </span>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-bold text-[var(--color-lapis)] tabular-nums">
                          {km ? `វគ្គទី ${idx + 1}` : `Ep ${idx + 1}`}
                        </span>
                        {ep.isFree || course.isFree ? (
                          <span className="text-[10px] font-semibold text-emerald-700">
                            · {km ? 'ឥតគិតថ្លៃ' : 'Free'}
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-500">
                            · {km ? 'ទិញ' : 'Paid'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-[13px] font-semibold text-[var(--color-ink)] line-clamp-2 leading-snug">
                        {ep.title || `${km ? 'មេរៀនទី' : 'Lesson'} ${idx + 1}`}
                      </p>
                      <div className="flex items-center gap-2 text-[10.5px] text-[var(--color-ink-muted)] tabular-nums">
                        {ep.durationLabel && <span>{ep.durationLabel}</span>}
                        {isJustWatched && (
                          <span className="font-bold text-amber-700">
                            {km ? '• ទើបតែបានមើលអម្បាញ់មិញ' : '• Just watched'}
                          </span>
                        )}
                        {!isJustWatched && isDone && (
                          <span className="font-semibold text-emerald-700">
                            {km ? '• រៀនរួច' : '• Done'}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      </div>

      {/* Upcoming Payment Modal for Locked Paid Episodes */}
      {lockedModalEp && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLockedModalEp(null)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl surface-card bg-white p-6 space-y-4 text-center"
          >
            <div className="flex justify-end -mt-1 -mr-1">
              <button
                type="button"
                onClick={() => setLockedModalEp(null)}
                aria-label={t.close}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <CreditCard className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="editorial-display text-lg font-bold text-[var(--color-ink)]">
              {km ? 'ប្រព័ន្ធទូទាត់នឹងមកដល់ឆាប់ៗ' : 'Checkout Coming Soon'}
            </h3>
            <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
              {km
                ? `វគ្គសិក្សា «${courseTitle}» មានតម្លៃ $${course.priceUsd.toFixed(2)}។ ប្រព័ន្ធទូទាត់ (KHQR / កាតធនាគារ) នឹងត្រូវបានបើកដំណើរការនៅជំហានបន្ទាប់។`
                : `“${courseTitle}” is priced at $${course.priceUsd.toFixed(2)}. Payment checkout (KHQR / Card) will be connected in the next step.`}
            </p>
            <button
              type="button"
              onClick={() => setLockedModalEp(null)}
              className="btn-hd-primary w-full py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              {km ? 'យល់ព្រម' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
