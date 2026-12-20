import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  Lock,
  Pencil,
  Play,
  Plus,
  Presentation,
  Trash2,
} from 'lucide-react';
import { getCourseSummary, getCourseTitle } from '../lib/coursesService';
import { getCategoryLabel, getStatusLabel, type Dictionary } from '../lib/i18n';
import type {
  AccountRole,
  AppUser,
  Course,
  CourseProgress,
  Locale,
  PostCategory,
} from '../types';
import { MediaAvatar } from './MediaAvatar';
import { SafeImage } from './SafeImage';
import { VerifiedBadge } from './VerifiedBadge';

interface CoursesViewProps {
  courses: Course[];
  myCourses: Course[];
  progressMap: Record<string, CourseProgress>;
  user: AppUser | null;
  selectedCategory: PostCategory | 'all';
  searchQuery: string;
  locale: Locale;
  t: Dictionary;
  onOpenCourse: (course: Course) => void;
  onCreateCourse: () => void;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => Promise<void>;
  onSwitchRole: (role: AccountRole) => Promise<void>;
  onRequireAuth: () => void;
  onViewProfile: (uid: string) => void;
}

export function CoursesView({
  courses,
  myCourses,
  progressMap,
  user,
  selectedCategory,
  searchQuery,
  locale,
  t,
  onOpenCourse,
  onCreateCourse,
  onEditCourse,
  onDeleteCourse,
  onSwitchRole,
  onRequireAuth,
  onViewProfile,
}: CoursesViewProps) {
  const [viewTab, setViewTab] = useState<'explore' | 'mine'>('explore');
  const [busyRole, setBusyRole] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isTeacherOrAdmin = Boolean(user?.accountRole === 'teacher' || user?.isAdmin);
  const km = locale === 'km';

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
      if (q) {
        const hay = `${c.titleKm} ${c.titleEn} ${c.summaryKm} ${c.summaryEn} ${c.teacherName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, searchQuery, selectedCategory]);

  const handleChooseRole = async (role: AccountRole) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    if (user.accountRole === role) return;
    setBusyRole(true);
    try {
      await onSwitchRole(role);
    } finally {
      setBusyRole(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-5 md:px-10 py-4 sm:py-6 md:py-10 space-y-6 animate-fade-in">
      {/* Studio Banner */}
      <section className="rounded-3xl sm:rounded-[32px] surface-card p-5 sm:p-7 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-lapis)]">
            <Presentation className="w-4 h-4" aria-hidden="true" />
            <span>{km ? 'វគ្គសិក្សា Mindly' : 'Mindly Courses'}</span>
          </div>
          <h1 className="editorial-display text-2xl sm:text-3xl font-bold text-[var(--color-ink)] leading-snug text-balance">
            {km
              ? 'រៀនតាមវគ្គជាមួយគ្រូជំនាញ ឬបើកវគ្គបង្រៀនផ្ទាល់ខ្លួន'
              : 'Learn step-by-step from instructors or launch your own course'}
          </h1>
          <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
            {km
              ? 'ជ្រើសរើសវគ្គសិក្សាជាវីដេអូតាមលំដាប់មេរៀន កត់ចំណាំវគ្គដែលបានមើលរួច និងតាមដានការរៀនរបស់អ្នកបានយ៉ាងងាយ។'
              : 'Follow structured video lessons episode by episode with automatic watched progress tracking.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
          {/* Student / Teacher Role Switcher */}
          <div className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/80">
            <button
              type="button"
              disabled={busyRole}
              onClick={() => handleChooseRole('student')}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                user?.accountRole !== 'teacher'
                  ? 'bg-white text-[var(--color-ink)] shadow-sm'
                  : 'text-slate-600 hover:text-[var(--color-ink)]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{km ? 'សិស្ស / អ្នករៀន' : 'Student'}</span>
            </button>
            <button
              type="button"
              disabled={busyRole}
              onClick={() => handleChooseRole('teacher')}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                user?.accountRole === 'teacher'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-[var(--color-ink)]'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{km ? 'គ្រូបង្រៀន' : 'Instructor'}</span>
            </button>
          </div>

          {isTeacherOrAdmin ? (
            <button
              type="button"
              onClick={onCreateCourse}
              className="btn-hd-primary inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{km ? 'បង្កើតវគ្គសិក្សាថ្មី' : 'Create New Course'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => (user ? handleChooseRole('teacher') : onRequireAuth())}
              className="btn-hd-soft inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Presentation className="w-3.5 h-3.5 text-[var(--color-lapis)]" aria-hidden="true" />
              <span>{km ? 'ចុះឈ្មោះជាគ្រូដើម្បីបង្រៀន' : 'Become an Instructor'}</span>
            </button>
          )}
        </div>
      </section>

      {/* Explore vs My Courses Tabs */}
      {isTeacherOrAdmin && (
        <div className="flex items-center gap-2 border-b border-[var(--color-line)] pb-2.5 px-1">
          <button
            type="button"
            onClick={() => setViewTab('explore')}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
              viewTab === 'explore'
                ? 'bg-slate-900 text-white'
                : 'text-[var(--color-ink-secondary)] hover:bg-white'
            }`}
          >
            {km ? 'វគ្គសិក្សាទាំងអស់' : 'All Courses'} ({filteredCourses.length})
          </button>
          <button
            type="button"
            onClick={() => setViewTab('mine')}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
              viewTab === 'mine'
                ? 'bg-slate-900 text-white'
                : 'text-[var(--color-ink-secondary)] hover:bg-white'
            }`}
          >
            {km ? 'វគ្គបង្រៀនរបស់ខ្ញុំ' : 'My Courses'} ({myCourses.length})
          </button>
        </div>
      )}

      {/* Teacher's Own Courses Management Tab */}
      {viewTab === 'mine' && isTeacherOrAdmin ? (
        myCourses.length === 0 ? (
          <div className="rounded-3xl surface-card p-10 text-center space-y-4">
            <Presentation className="w-10 h-10 mx-auto text-[var(--color-lapis)]" aria-hidden="true" />
            <p className="text-sm text-[var(--color-ink-secondary)]">
              {km
                ? 'អ្នកមិនទាន់បានបង្កើតវគ្គសិក្សាណាមួយនៅឡើយទេ។'
                : 'You have not created any courses yet.'}
            </p>
            <button
              type="button"
              onClick={onCreateCourse}
              className="btn-hd-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{km ? 'បង្កើតវគ្គដំបូង' : 'Create First Course'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {myCourses.map((course) => {
              const title = getCourseTitle(course, locale);
              const summary = getCourseSummary(course, locale);
              return (
                <article
                  key={course.id}
                  className="rounded-3xl surface-card overflow-hidden flex flex-col h-full"
                >
                  <button
                    type="button"
                    onClick={() => onOpenCourse(course)}
                    className="relative aspect-video w-full bg-slate-900 overflow-hidden cursor-pointer group"
                  >
                    {course.thumbnailUrl ? (
                      <SafeImage
                        src={course.thumbnailUrl}
                        alt={title}
                        fallbackType="video"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-800 via-blue-900 to-sky-700 flex items-center justify-center text-white/85">
                        <Play className="w-10 h-10" aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 text-[11px] font-semibold text-white tabular-nums">
                      {course.episodes.length} {km ? 'វគ្គ' : 'episodes'}
                    </span>
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-slate-950/75 text-white text-[10px] font-bold">
                      {getStatusLabel(course.status, t)}
                    </span>
                  </button>

                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <div className="text-[11px] text-[var(--color-ink-muted)] flex items-center gap-1.5 tabular-nums">
                      <span>{getCategoryLabel(course.category, t)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--color-ink)]">
                        {course.isFree
                          ? km
                            ? 'ឥតគិតថ្លៃ'
                            : 'Free'
                          : `$${course.priceUsd.toFixed(2)}`}
                      </span>
                    </div>
                    <h2 className="editorial-display text-base font-bold text-[var(--color-ink)] line-clamp-2 leading-snug">
                      {title}
                    </h2>
                    {summary && (
                      <p className="text-xs text-[var(--color-ink-secondary)] line-clamp-2 flex-1">
                        {summary}
                      </p>
                    )}

                    {course.status === 'rejected' && course.reviewNote && (
                      <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                        {course.reviewNote}
                      </p>
                    )}

                    <div className="pt-2.5 mt-1 border-t border-[var(--color-line)] flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditCourse(course)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full btn-hd-soft text-xs font-semibold cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.edit}</span>
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === course.id}
                        onClick={async () => {
                          setDeletingId(course.id);
                          try {
                            await onDeleteCourse(course.id);
                          } finally {
                            setDeletingId(null);
                          }
                        }}
                        className="px-3.5 py-2 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{deletingId === course.id ? '...' : t.delete}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : filteredCourses.length === 0 ? (
        <div className="rounded-3xl surface-card p-12 text-center space-y-4">
          <Presentation className="w-10 h-10 mx-auto text-[var(--color-lapis)]" aria-hidden="true" />
          <p className="text-sm text-[var(--color-ink-secondary)]">
            {km
              ? 'មិនទាន់មានវគ្គសិក្សាដែលបានបោះពុម្ពផ្សាយនៅឡើយទេ។'
              : 'No published courses available yet.'}
          </p>
          {isTeacherOrAdmin && (
            <button
              type="button"
              onClick={onCreateCourse}
              className="btn-hd-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{km ? 'បង្កើតវគ្គសិក្សាដំបូង' : 'Publish First Course'}</span>
            </button>
          )}
        </div>
      ) : (
        /* YouTube-Style 16:9 Course Thumbnail Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {filteredCourses.map((course) => {
            const title = getCourseTitle(course, locale);
            const summary = getCourseSummary(course, locale);
            const prog = progressMap[course.id];
            const completedCount = prog
              ? course.episodes.filter((ep) => prog.completedEpisodeIds.includes(ep.id)).length
              : 0;
            const totalEp = course.episodes.length;
            const progressPct = totalEp > 0 ? Math.round((completedCount / totalEp) * 100) : 0;

            return (
              <article
                key={course.id}
                onClick={() => onOpenCourse(course)}
                className="rounded-3xl surface-card overflow-hidden flex flex-col h-full cursor-pointer group hover:-translate-y-1 transition-all duration-200"
              >
                {/* Big Crisp YouTube-Style 16:9 Cover Thumbnail */}
                <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                  {course.thumbnailUrl ? (
                    <SafeImage
                      src={course.thumbnailUrl}
                      alt={title}
                      fallbackType="video"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-800 via-blue-900 to-sky-700 flex items-center justify-center text-white/80">
                      <Play className="w-12 h-12" aria-hidden="true" />
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                  />
                  {/* Centered Play Hint on Hover */}
                  <span className="w-12 h-12 rounded-full bg-white/90 text-slate-950 flex items-center justify-center absolute inset-0 m-auto shadow-lg opacity-90 group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-current translate-x-[1px]" aria-hidden="true" />
                  </span>

                  {/* Subtle bottom overlay: episode count + price */}
                  <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-white text-[11px] font-semibold tabular-nums">
                    <span>
                      {totalEp} {km ? 'វគ្គ' : totalEp === 1 ? 'lesson' : 'lessons'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {!course.isFree && <Lock className="w-3 h-3" aria-hidden="true" />}
                      {course.isFree
                        ? km
                          ? 'ឥតគិតថ្លៃ'
                          : 'Free'
                        : `$${course.priceUsd.toFixed(2)}`}
                    </span>
                  </div>

                  {/* Thin Progress Bar if student already started */}
                  {progressPct > 0 && (
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-white/30">
                      <div
                        className="h-full bg-emerald-400"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Clean Text Metadata & Title Below Thumbnail */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col">
                  <div className="text-[11px] text-[var(--color-ink-muted)] flex items-center gap-1.5 mb-1.5 tabular-nums">
                    <span className="font-semibold text-[var(--color-lapis)]">
                      {getCategoryLabel(course.category, t)}
                    </span>
                    {completedCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          {completedCount}/{totalEp}
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="editorial-display text-base sm:text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-lapis)] transition-colors leading-snug line-clamp-2">
                    {title}
                  </h2>

                  {summary && (
                    <p className="mt-1.5 text-xs sm:text-sm text-[var(--color-ink-secondary)] line-clamp-2 leading-relaxed flex-1">
                      {summary}
                    </p>
                  )}

                  {/* Teacher Attribution (Verify Badge strictly beside name, NEVER on avatar) */}
                  <div className="mt-4 pt-3 border-t border-[var(--color-line)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewProfile(course.teacherId);
                      }}
                      className="flex items-center gap-2 min-w-0 cursor-pointer hover:opacity-80"
                    >
                      <MediaAvatar
                        src={course.teacherPhotoUrl}
                        name={course.teacherName}
                        sizeClass="w-7 h-7"
                        textClass="text-[11px]"
                      />
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-ink)] truncate">
                        <span className="truncate">{course.teacherName}</span>
                        <VerifiedBadge
                          tier={course.teacherVerificationTier}
                          isOwnerFallback={course.teacherIsOwner}
                          size="sm"
                        />
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
