import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import type {
  AppUser,
  Course,
  CourseEpisode,
  CoursePayload,
  CourseProgress,
  Locale,
  PostStatus,
  VerificationTier,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { generateSafeId, isSafeMediaUrl, isSafeVideoUrl, LIMITS } from './validation';

function mapCourse(snap: QueryDocumentSnapshot<DocumentData>): Course {
  const data = snap.data();
  const rawEpisodes = Array.isArray(data.episodes) ? data.episodes : [];
  const episodes: CourseEpisode[] = rawEpisodes
    .filter((ep): ep is Record<string, unknown> => Boolean(ep && typeof ep === 'object'))
    .map((ep, idx) => ({
      id: typeof ep.id === 'string' && ep.id.trim() ? ep.id : `ep_${idx + 1}`,
      order: typeof ep.order === 'number' ? ep.order : idx + 1,
      title: typeof ep.title === 'string' ? ep.title : '',
      summary: typeof ep.summary === 'string' ? ep.summary : '',
      videoUrl: typeof ep.videoUrl === 'string' ? ep.videoUrl : '',
      durationLabel: typeof ep.durationLabel === 'string' ? ep.durationLabel : '',
      isFree: ep.isFree === true,
    }))
    .sort((a, b) => a.order - b.order);

  return {
    id: snap.id,
    titleKm: data.titleKm ?? '',
    titleEn: data.titleEn ?? '',
    summaryKm: data.summaryKm ?? '',
    summaryEn: data.summaryEn ?? '',
    category: data.category ?? 'general',
    thumbnailUrl: data.thumbnailUrl ?? '',
    priceUsd: typeof data.priceUsd === 'number' ? Math.max(0, data.priceUsd) : 0,
    isFree: data.isFree === true || !data.priceUsd,
    episodes,
    teacherId: data.teacherId ?? '',
    teacherName: data.teacherName ?? 'Instructor',
    teacherPhotoUrl: data.teacherPhotoUrl ?? '',
    teacherIsOwner: data.teacherIsOwner === true,
    teacherVerificationTier:
      typeof data.teacherVerificationTier === 'string'
        ? (data.teacherVerificationTier as VerificationTier)
        : data.teacherIsOwner === true
          ? 'owner'
          : '',
    status: (data.status as PostStatus) ?? 'published',
    reviewNote: data.reviewNote ?? '',
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  };
}

function sortCoursesDesc(items: Course[]): Course[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

function sanitizeEpisodes(episodes: CourseEpisode[]): CourseEpisode[] {
  return episodes.slice(0, 40).map((ep, idx) => ({
    id: (ep.id || generateSafeId('ep')).slice(0, 64),
    order: idx + 1,
    title: ep.title.trim().slice(0, 160),
    summary: ep.summary.trim().slice(0, 600),
    videoUrl: isSafeVideoUrl(ep.videoUrl.trim()) ? ep.videoUrl.trim().slice(0, LIMITS.url) : '',
    durationLabel: ep.durationLabel.trim().slice(0, 24),
    isFree: ep.isFree === true,
  }));
}

export function getCourseTitle(course: Course, locale: Locale): string {
  if (locale === 'km') return course.titleKm || course.titleEn;
  return course.titleEn || course.titleKm;
}

export function getCourseSummary(course: Course, locale: Locale): string {
  if (locale === 'km') return course.summaryKm || course.summaryEn;
  return course.summaryEn || course.summaryKm;
}

export async function listPublishedCourses(maxCount = 50): Promise<Course[]> {
  const path = 'courses';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(maxCount));
    const snap = await getDocs(q);
    return sortCoursesDesc(snap.docs.map(mapCourse));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listTeacherCourses(teacherId: string, maxCount = 50): Promise<Course[]> {
  const path = 'courses';
  try {
    const q = query(collection(db, path), where('teacherId', '==', teacherId), limit(maxCount));
    const snap = await getDocs(q);
    return sortCoursesDesc(snap.docs.map(mapCourse));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllCoursesForOwner(maxCount = 100): Promise<Course[]> {
  const path = 'courses';
  try {
    const q = query(collection(db, path), limit(maxCount));
    const snap = await getDocs(q);
    return sortCoursesDesc(snap.docs.map(mapCourse));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCourse(
  user: AppUser,
  raw: CoursePayload,
): Promise<{ id: string; status: PostStatus }> {
  const courseId = generateSafeId('crs');
  const path = `courses/${courseId}`;
  const priceUsd = raw.isFree ? 0 : Math.max(0, Math.min(10000, Number(raw.priceUsd) || 0));
  const enforcedStatus: PostStatus = user.isAdmin
    ? raw.status
    : raw.status === 'draft'
      ? 'draft'
      : 'pending';

  try {
    await setDoc(doc(db, 'courses', courseId), {
      titleKm: raw.titleKm.trim().slice(0, LIMITS.titleKm),
      titleEn: raw.titleEn.trim().slice(0, LIMITS.titleEn),
      summaryKm: raw.summaryKm.trim().slice(0, 600),
      summaryEn: raw.summaryEn.trim().slice(0, 600),
      category: raw.category,
      thumbnailUrl: isSafeMediaUrl(raw.thumbnailUrl.trim())
        ? raw.thumbnailUrl.trim().slice(0, LIMITS.url)
        : '',
      priceUsd,
      isFree: raw.isFree || priceUsd === 0,
      episodes: sanitizeEpisodes(raw.episodes),
      teacherId: user.uid,
      teacherName: (user.displayName || 'Instructor').trim().slice(0, LIMITS.authorName),
      teacherPhotoUrl: isSafeMediaUrl(user.photoUrl || '') ? (user.photoUrl || '').slice(0, LIMITS.url) : '',
      teacherIsOwner: user.isOwner,
      teacherVerificationTier: user.verificationTier || (user.isOwner ? 'owner' : ''),
      status: enforcedStatus,
      reviewNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: courseId, status: enforcedStatus };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCourse(
  courseId: string,
  user: AppUser,
  raw: CoursePayload,
): Promise<PostStatus> {
  const path = `courses/${courseId}`;
  const priceUsd = raw.isFree ? 0 : Math.max(0, Math.min(10000, Number(raw.priceUsd) || 0));
  const enforcedStatus: PostStatus = user.isAdmin
    ? raw.status
    : raw.status === 'draft'
      ? 'draft'
      : 'pending';

  try {
    await updateDoc(doc(db, 'courses', courseId), {
      titleKm: raw.titleKm.trim().slice(0, LIMITS.titleKm),
      titleEn: raw.titleEn.trim().slice(0, LIMITS.titleEn),
      summaryKm: raw.summaryKm.trim().slice(0, 600),
      summaryEn: raw.summaryEn.trim().slice(0, 600),
      category: raw.category,
      thumbnailUrl: isSafeMediaUrl(raw.thumbnailUrl.trim())
        ? raw.thumbnailUrl.trim().slice(0, LIMITS.url)
        : '',
      priceUsd,
      isFree: raw.isFree || priceUsd === 0,
      episodes: sanitizeEpisodes(raw.episodes),
      teacherName: (user.displayName || 'Instructor').trim().slice(0, LIMITS.authorName),
      teacherPhotoUrl: isSafeMediaUrl(user.photoUrl || '') ? (user.photoUrl || '').slice(0, LIMITS.url) : '',
      status: enforcedStatus,
      reviewNote: '',
      updatedAt: serverTimestamp(),
    });
    return enforcedStatus;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moderateCourse(
  courseId: string,
  decision: 'published' | 'rejected',
  reviewNote = '',
): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await updateDoc(doc(db, 'courses', courseId), {
      status: decision,
      reviewNote: reviewNote.trim().slice(0, LIMITS.reviewNote),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCourse(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getCourseProgress(
  uid: string,
  courseId: string,
): Promise<CourseProgress | null> {
  if (!uid || !courseId) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'courseProgress', courseId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      courseId: typeof d.courseId === 'string' ? d.courseId : courseId,
      completedEpisodeIds: Array.isArray(d.completedEpisodeIds)
        ? d.completedEpisodeIds.filter((x): x is string => typeof x === 'string')
        : [],
      lastEpisodeId: typeof d.lastEpisodeId === 'string' ? d.lastEpisodeId : '',
      lastWatchedAt: d.lastWatchedAt ?? null,
    };
  } catch {
    return null;
  }
}

export async function listAllCourseProgress(uid: string): Promise<Record<string, CourseProgress>> {
  const result: Record<string, CourseProgress> = {};
  if (!uid) return result;
  try {
    const q = query(collection(db, 'users', uid, 'courseProgress'), limit(100));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      const data = d.data();
      result[d.id] = {
        courseId: typeof data.courseId === 'string' ? data.courseId : d.id,
        completedEpisodeIds: Array.isArray(data.completedEpisodeIds)
          ? data.completedEpisodeIds.filter((x): x is string => typeof x === 'string')
          : [],
        lastEpisodeId: typeof data.lastEpisodeId === 'string' ? data.lastEpisodeId : '',
        lastWatchedAt: data.lastWatchedAt ?? null,
      };
    }
  } catch {
    // non-fatal
  }
  return result;
}

export async function saveCourseProgress(
  uid: string,
  courseId: string,
  lastEpisodeId: string,
  completedEpisodeIds: string[],
): Promise<void> {
  if (!uid || !courseId) return;
  const path = `users/${uid}/courseProgress/${courseId}`;
  const uniqueIds = Array.from(new Set(completedEpisodeIds)).slice(0, 100);
  try {
    await setDoc(doc(db, 'users', uid, 'courseProgress', courseId), {
      courseId,
      completedEpisodeIds: uniqueIds,
      lastEpisodeId: lastEpisodeId.slice(0, 128),
      lastWatchedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateAccountRole(
  uid: string,
  role: 'student' | 'teacher',
): Promise<void> {
  const path = `publicProfiles/${uid}`;
  try {
    await updateDoc(doc(db, 'publicProfiles', uid), {
      accountRole: role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
