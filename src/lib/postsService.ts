import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { SEED_POSTS } from '../data/seedPosts';
import type {
  AccountRole,
  AppReleaseRecord,
  AppUser,
  BookmarkRecord,
  ChatMessage,
  CommentItem,
  ConversationRecord,
  Locale,
  Post,
  PostPayload,
  PostStatus,
  PublicProfileSummary,
  SecurityEventRecord,
  SecurityEventType,
  UserCommentRef,
  UserProfile,
  VerificationRequestRecord,
  VerificationTier,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { isOwnerEmail } from './ownerVault';
import {
  generateSafeId,
  isSafeAudioUrl,
  isSafeMediaUrl,
  isValidUsername,
  LIMITS,
  normalizeUsername,
  sanitizeSocialLinks,
  sanitizePostPayload,
} from './validation';

function mapPost(snap: QueryDocumentSnapshot<DocumentData>): Post {
  const data = snap.data();
  return {
    id: snap.id,
    type: data.type ?? 'article',
    category: data.category ?? 'general',
    titleKm: data.titleKm ?? '',
    titleEn: data.titleEn ?? '',
    summaryKm: data.summaryKm ?? '',
    summaryEn: data.summaryEn ?? '',
    body: data.body ?? '',
    coverImageUrl: data.coverImageUrl ?? '',
    videoUrl: data.videoUrl ?? '',
    galleryUrls: Array.isArray(data.galleryUrls) ? data.galleryUrls : [],
    attachmentUrl: data.attachmentUrl ?? '',
    attachmentName: data.attachmentName ?? '',
    attachmentType: data.attachmentType ?? 'NONE',
    attachmentSizeLabel: data.attachmentSizeLabel ?? '',
    difficulty: data.difficulty ?? 'none',
    readTimeMinutes: typeof data.readTimeMinutes === 'number' ? data.readTimeMinutes : 3,
    authorId: data.authorId ?? '',
    authorName: data.authorName ?? 'Contributor',
    authorPhotoUrl: data.authorPhotoUrl ?? '',
    authorIsOwner: data.authorIsOwner === true,
    authorVerificationTier:
      typeof data.authorVerificationTier === 'string'
        ? (data.authorVerificationTier as VerificationTier)
        : data.authorIsOwner === true
          ? 'owner'
          : '',
    status: (data.status as PostStatus) ?? 'published',
    reviewNote: data.reviewNote ?? '',
    commentCount: typeof data.commentCount === 'number' ? data.commentCount : 0,
    likeCount: typeof data.likeCount === 'number' ? data.likeCount : 0,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  };
}

function sortByCreatedDesc<T extends { createdAt: { toMillis?: () => number } | null }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

function sanitizeAvatar(photoUrl: string | null | undefined): string {
  const raw = (photoUrl || '').trim().slice(0, LIMITS.url);
  return isSafeMediaUrl(raw) ? raw : '';
}

function sanitizeAudio(audioUrl: string | null | undefined): string {
  const raw = (audioUrl || '').trim().slice(0, LIMITS.url);
  return isSafeAudioUrl(raw) ? raw : '';
}

function sanitizeAuthorName(name: string | null | undefined): string {
  const clean = (name || 'Contributor').trim().slice(0, LIMITS.authorName);
  return clean.length >= 1 ? clean : 'Contributor';
}

export async function listPublishedPosts(maxCount = 50): Promise<Post[]> {
  const path = 'posts';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(maxCount));
    const snap = await getDocs(q);
    return sortByCreatedDesc(snap.docs.map(mapPost));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listPublishedPostsByAuthor(authorId: string, maxCount = 30): Promise<Post[]> {
  const path = 'posts';
  try {
    const q = query(
      collection(db, path),
      where('authorId', '==', authorId),
      where('status', '==', 'published'),
      limit(maxCount),
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(snap.docs.map(mapPost));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllPostsForOwner(maxCount = 100): Promise<Post[]> {
  const path = 'posts';
  try {
    const q = query(collection(db, path), limit(maxCount));
    const snap = await getDocs(q);
    return sortByCreatedDesc(snap.docs.map(mapPost));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listUserPosts(uid: string, maxCount = 50): Promise<Post[]> {
  const path = 'posts';
  try {
    const q = query(collection(db, path), where('authorId', '==', uid), limit(maxCount));
    const snap = await getDocs(q);
    return sortByCreatedDesc(snap.docs.map(mapPost));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeUserPosts(
  uid: string,
  onUpdate: (posts: Post[]) => void,
): Unsubscribe {
  const q = query(collection(db, 'posts'), where('authorId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      onUpdate(sortByCreatedDesc(snap.docs.map(mapPost)));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'posts');
      } catch {
        // swallow listener error after logging
      }
    },
  );
}

export async function getPostById(postId: string): Promise<Post | null> {
  const path = `posts/${postId}`;
  try {
    const snap = await getDoc(doc(db, 'posts', postId));
    if (!snap.exists()) return null;
    return mapPost(snap as QueryDocumentSnapshot<DocumentData>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createPost(
  user: AppUser,
  rawPayload: PostPayload,
): Promise<{ id: string; status: PostStatus }> {
  const postId = generateSafeId(rawPayload.type);
  const path = `posts/${postId}`;
  const clean = sanitizePostPayload(rawPayload);

  // Regular users MUST submit as pending or draft; Owner can publish directly.
  const enforcedStatus: PostStatus = user.isAdmin
    ? clean.status
    : clean.status === 'draft'
      ? 'draft'
      : 'pending';

  try {
    await setDoc(doc(db, 'posts', postId), {
      ...clean,
      status: enforcedStatus,
      reviewNote: '',
      authorId: user.uid,
      authorName: sanitizeAuthorName(user.displayName),
      authorPhotoUrl: sanitizeAvatar(user.photoUrl),
      authorIsOwner: user.isOwner,
      authorVerificationTier: user.verificationTier || (user.isOwner ? 'owner' : ''),
      commentCount: 0,
      likeCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: postId, status: enforcedStatus };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePost(
  postId: string,
  user: AppUser,
  rawPayload: PostPayload,
): Promise<PostStatus> {
  const path = `posts/${postId}`;
  const clean = sanitizePostPayload(rawPayload);

  const enforcedStatus: PostStatus = user.isAdmin
    ? clean.status
    : clean.status === 'draft'
      ? 'draft'
      : 'pending';

  try {
    await updateDoc(doc(db, 'posts', postId), {
      ...clean,
      status: enforcedStatus,
      reviewNote: '',
      authorName: sanitizeAuthorName(user.displayName),
      authorPhotoUrl: sanitizeAvatar(user.photoUrl),
      updatedAt: serverTimestamp(),
    });
    return enforcedStatus;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moderatePost(
  postId: string,
  decision: 'published' | 'rejected',
  reviewNote = '',
): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await updateDoc(doc(db, 'posts', postId), {
      status: decision,
      reviewNote: reviewNote.trim().slice(0, LIMITS.reviewNote),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePost(postId: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listComments(postId: string, maxCount = 80): Promise<CommentItem[]> {
  const path = `posts/${postId}/comments`;
  try {
    const q = query(collection(db, 'posts', postId, 'comments'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorId: data.authorId ?? '',
        authorName: data.authorName ?? 'Reader',
        authorUsername: data.authorUsername ?? '',
        authorPhotoUrl: data.authorPhotoUrl ?? '',
        authorIsOwner: data.authorIsOwner === true,
        text: data.text ?? '',
        imageUrl: data.imageUrl ?? '',
        audioUrl: data.audioUrl ?? '',
        audioDurationSec: typeof data.audioDurationSec === 'number' ? data.audioDurationSec : 0,
        parentCommentId: data.parentCommentId ?? '',
        replyToName: data.replyToName ?? '',
        likeCount: typeof data.likeCount === 'number' ? data.likeCount : 0,
        createdAt: data.createdAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listMyCommentReactionIds(
  postId: string,
  commentIds: string[],
  uid: string,
): Promise<Set<string>> {
  const liked = new Set<string>();
  await Promise.all(
    commentIds.slice(0, 60).map(async (cid) => {
      try {
        const snap = await getDoc(doc(db, 'posts', postId, 'comments', cid, 'reactions', uid));
        if (snap.exists()) liked.add(cid);
      } catch {
        // ignore individual lookup errors
      }
    }),
  );
  return liked;
}

export async function toggleCommentLike(
  postId: string,
  commentId: string,
  uid: string,
  shouldLike: boolean,
): Promise<void> {
  const path = `posts/${postId}/comments/${commentId}/reactions/${uid}`;
  try {
    const batch = writeBatch(db);
    const reactionRef = doc(db, 'posts', postId, 'comments', commentId, 'reactions', uid);
    const commentRef = doc(db, 'posts', postId, 'comments', commentId);
    if (shouldLike) {
      batch.set(reactionRef, {
        userId: uid,
        createdAt: serverTimestamp(),
      });
      batch.update(commentRef, {
        likeCount: increment(1),
      });
    } else {
      batch.delete(reactionRef);
      batch.update(commentRef, {
        likeCount: increment(-1),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addComment(
  postId: string,
  user: AppUser,
  options: {
    text: string;
    imageUrl?: string;
    audioUrl?: string;
    audioDurationSec?: number;
    parentCommentId?: string;
    replyToName?: string;
    postTitle?: string;
  },
): Promise<CommentItem> {
  const text = (options.text || '').trim().slice(0, LIMITS.commentText);
  const imageUrl = sanitizeAvatar(options.imageUrl || '');
  const audioUrl = sanitizeAudio(options.audioUrl || '');
  const audioDurationSec = Math.min(120, Math.max(0, Math.round(options.audioDurationSec || 0)));
  const parentCommentId = (options.parentCommentId || '').trim().slice(0, 128);
  const replyToName = (options.replyToName || '').trim().slice(0, LIMITS.authorName);
  const safeTitle = (options.postTitle || '').trim().slice(0, 200);
  const commentId = generateSafeId('cmt');
  const path = `posts/${postId}/comments/${commentId}`;

  const previewText =
    text ||
    (imageUrl && audioUrl
      ? '📷 🎤'
      : imageUrl
        ? '📷 Photo'
        : audioUrl
          ? '🎤 Voice message'
          : '');

  try {
    const batch = writeBatch(db);
    const commentRef = doc(db, 'posts', postId, 'comments', commentId);
    const postRef = doc(db, 'posts', postId);
    const myCommentRef = doc(db, 'users', user.uid, 'myComments', commentId);

    batch.set(commentRef, {
      authorId: user.uid,
      authorName: sanitizeAuthorName(user.displayName),
      authorUsername: (user.username || '').slice(0, 30),
      authorPhotoUrl: sanitizeAvatar(user.photoUrl),
      authorIsOwner: user.isOwner,
      text,
      imageUrl,
      audioUrl,
      audioDurationSec,
      parentCommentId,
      replyToName,
      likeCount: 0,
      createdAt: serverTimestamp(),
    });
    batch.set(myCommentRef, {
      postId,
      commentId,
      postTitle: safeTitle,
      text: previewText.slice(0, LIMITS.commentText) || '•',
      createdAt: serverTimestamp(),
    });
    batch.update(postRef, {
      commentCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      id: commentId,
      authorId: user.uid,
      authorName: sanitizeAuthorName(user.displayName),
      authorUsername: (user.username || '').slice(0, 30),
      authorPhotoUrl: sanitizeAvatar(user.photoUrl),
      authorIsOwner: user.isOwner,
      text,
      imageUrl,
      audioUrl,
      audioDurationSec,
      parentCommentId,
      replyToName,
      likeCount: 0,
      createdAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteComment(
  postId: string,
  commentId: string,
  authorId?: string,
  currentUid?: string,
): Promise<void> {
  const path = `posts/${postId}/comments/${commentId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'posts', postId, 'comments', commentId));
    if (authorId && currentUid && authorId === currentUid) {
      batch.delete(doc(db, 'users', currentUid, 'myComments', commentId));
    }
    batch.update(doc(db, 'posts', postId), {
      commentCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listUserComments(uid: string): Promise<UserCommentRef[]> {
  const path = `users/${uid}/myComments`;
  try {
    const q = query(collection(db, 'users', uid, 'myComments'), limit(50));
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          postId: data.postId ?? '',
          commentId: data.commentId ?? d.id,
          postTitle: data.postTitle ?? '',
          text: data.text ?? '',
          createdAt: data.createdAt ?? null,
        };
      }),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listBookmarks(uid: string): Promise<BookmarkRecord[]> {
  const path = `users/${uid}/bookmarks`;
  try {
    const q = query(collection(db, 'users', uid, 'bookmarks'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        postId: data.postId ?? d.id,
        createdAt: data.createdAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleBookmark(
  uid: string,
  postId: string,
  shouldSave: boolean,
): Promise<void> {
  const path = `users/${uid}/bookmarks/${postId}`;
  const ref = doc(db, 'users', uid, 'bookmarks', postId);
  try {
    if (shouldSave) {
      await setDoc(ref, {
        postId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, shouldSave ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function listReposts(uid: string): Promise<BookmarkRecord[]> {
  const path = `users/${uid}/reposts`;
  try {
    const q = query(collection(db, 'users', uid, 'reposts'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        postId: data.postId ?? d.id,
        createdAt: data.createdAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleRepost(
  uid: string,
  postId: string,
  shouldRepost: boolean,
): Promise<void> {
  const path = `users/${uid}/reposts/${postId}`;
  const ref = doc(db, 'users', uid, 'reposts', postId);
  try {
    if (shouldRepost) {
      await setDoc(ref, {
        postId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, shouldRepost ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function checkIsAdmin(
  uid: string,
  email: string,
  emailVerified: boolean,
): Promise<boolean> {
  if (isOwnerEmail(email, emailVerified)) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function getPublicProfile(uid: string): Promise<PublicProfileSummary | null> {
  const path = `publicProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'publicProfiles', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: snap.id,
      displayName: sanitizeAuthorName(data.displayName),
      username: typeof data.username === 'string' ? data.username : '',
      photoUrl: sanitizeAvatar(data.photoUrl),
      coverBgUrl: sanitizeAvatar(data.coverBgUrl),
      bio: typeof data.bio === 'string' ? data.bio : '',
      socialLinks: sanitizeSocialLinks(data.socialLinks),
      isOwner: data.isOwner === true,
      verificationTier:
        typeof data.verificationTier === 'string'
          ? (data.verificationTier as VerificationTier)
          : data.isOwner === true
            ? 'owner'
            : '',
      accountRole: data.accountRole === 'teacher' ? 'teacher' : 'student',
      followerCount: typeof data.followerCount === 'number' ? data.followerCount : 0,
      followingCount: typeof data.followingCount === 'number' ? data.followingCount : 0,
    };
  } catch {
    return null;
  }
}

export async function findProfileByUsername(rawUsername: string): Promise<PublicProfileSummary | null> {
  const username = normalizeUsername(rawUsername);
  if (!isValidUsername(username)) return null;
  try {
    const uSnap = await getDoc(doc(db, 'usernames', username));
    if (uSnap.exists()) {
      const uid = String(uSnap.data()?.uid || '');
      if (uid) return getPublicProfile(uid);
    }
    // Fallback query on publicProfiles
    const q = query(collection(db, 'publicProfiles'), where('username', '==', username), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    const data = d.data();
    return {
      uid: d.id,
      displayName: sanitizeAuthorName(data.displayName),
      username: typeof data.username === 'string' ? data.username : '',
      photoUrl: sanitizeAvatar(data.photoUrl),
      coverBgUrl: sanitizeAvatar(data.coverBgUrl),
      bio: typeof data.bio === 'string' ? data.bio : '',
      socialLinks: sanitizeSocialLinks(data.socialLinks),
      isOwner: data.isOwner === true,
      verificationTier:
        typeof data.verificationTier === 'string'
          ? (data.verificationTier as VerificationTier)
          : data.isOwner === true
            ? 'owner'
            : '',
      accountRole: data.accountRole === 'teacher' ? 'teacher' : 'student',
      followerCount: typeof data.followerCount === 'number' ? data.followerCount : 0,
      followingCount: typeof data.followingCount === 'number' ? data.followingCount : 0,
    };
  } catch {
    return null;
  }
}

export async function searchPublicProfiles(rawQuery: string): Promise<PublicProfileSummary[]> {
  const cleaned = normalizeUsername(rawQuery);
  try {
    const exact = cleaned && isValidUsername(cleaned) ? await findProfileByUsername(cleaned) : null;
    const q = query(collection(db, 'publicProfiles'), limit(25));
    const snap = await getDocs(q);
    const list: PublicProfileSummary[] = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          displayName: sanitizeAuthorName(data.displayName),
          username: typeof data.username === 'string' ? data.username : '',
          photoUrl: sanitizeAvatar(data.photoUrl),
          coverBgUrl: sanitizeAvatar(data.coverBgUrl),
          bio: typeof data.bio === 'string' ? data.bio : '',
          socialLinks: sanitizeSocialLinks(data.socialLinks),
          isOwner: data.isOwner === true,
          verificationTier:
            typeof data.verificationTier === 'string'
              ? (data.verificationTier as VerificationTier)
              : data.isOwner === true
                ? 'owner'
                : '',
          followerCount: typeof data.followerCount === 'number' ? data.followerCount : 0,
          followingCount: typeof data.followingCount === 'number' ? data.followingCount : 0,
        };
      })
      .filter((p) => {
        if (!cleaned) return Boolean(p.username);
        return (
          p.username.toLowerCase().includes(cleaned) ||
          p.displayName.toLowerCase().includes(rawQuery.trim().toLowerCase())
        );
      });

    if (exact && !list.some((p) => p.uid === exact.uid)) {
      list.unshift(exact);
    }
    return list;
  } catch {
    return [];
  }
}

export async function syncUserProfileAndPrefs(
  user: AppUser,
  locale: Locale,
): Promise<{ locale: Locale | null; profile: UserProfile | null }> {
  if (!user.emailVerified) return { locale: null, profile: null };
  const profilePath = `publicProfiles/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;
  let profile: UserProfile | null = null;

  try {
    const profileRef = doc(db, 'publicProfiles', user.uid);
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      const data = snap.data();
      const existingTier =
        typeof data.verificationTier === 'string'
          ? (data.verificationTier as VerificationTier)
          : user.isOwner
            ? 'owner'
            : '';
      profile = {
        uid: user.uid,
        displayName: sanitizeAuthorName(data.displayName || user.displayName),
        username: typeof data.username === 'string' ? data.username : '',
        photoUrl: sanitizeAvatar(data.photoUrl || user.photoUrl),
        coverBgUrl: sanitizeAvatar(data.coverBgUrl || ''),
        bio: typeof data.bio === 'string' ? data.bio.slice(0, LIMITS.bio) : '',
        socialLinks: sanitizeSocialLinks(data.socialLinks),
        isOwner: user.isOwner,
        verificationTier: user.isOwner && !existingTier ? 'owner' : existingTier,
        accountRole: data.accountRole === 'teacher' ? 'teacher' : 'student',
        followerCount: typeof data.followerCount === 'number' ? data.followerCount : 0,
        followingCount: typeof data.followingCount === 'number' ? data.followingCount : 0,
      };
      if (data.isOwner !== user.isOwner) {
        await updateDoc(profileRef, {
          isOwner: user.isOwner,
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      const initial: UserProfile = {
        uid: user.uid,
        displayName: sanitizeAuthorName(user.displayName),
        username: '',
        photoUrl: sanitizeAvatar(user.photoUrl),
        coverBgUrl: '',
        bio: '',
        socialLinks: [],
        isOwner: user.isOwner,
        verificationTier: user.isOwner ? 'owner' : '',
        accountRole: user.isOwner ? 'teacher' : 'student',
        followerCount: 0,
        followingCount: 0,
      };
      await setDoc(profileRef, {
        displayName: initial.displayName,
        username: '',
        photoUrl: initial.photoUrl,
        coverBgUrl: '',
        bio: '',
        socialLinks: [],
        isOwner: user.isOwner,
        verificationTier: initial.verificationTier,
        accountRole: initial.accountRole,
        followerCount: 0,
        followingCount: 0,
        updatedAt: serverTimestamp(),
      });
      profile = initial;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }

  try {
    const privateRef = doc(db, 'users', user.uid, 'private', 'info');
    const existing = await getDoc(privateRef);
    if (existing.exists()) {
      const savedLocale = existing.data()?.locale;
      if (savedLocale === 'km' || savedLocale === 'en') {
        return { locale: savedLocale, profile };
      }
    }
    await setDoc(privateRef, {
      email: user.email.slice(0, 200),
      locale,
      updatedAt: serverTimestamp(),
    });
    return { locale, profile };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }
}

export class UsernameTakenError extends Error {
  constructor() {
    super('USERNAME_TAKEN');
    this.name = 'UsernameTakenError';
  }
}

export async function updateUserProfile(
  user: AppUser,
  patch: {
    displayName: string;
    username: string;
    bio: string;
    photoUrl: string;
    coverBgUrl: string;
    accountRole?: AccountRole;
    socialLinks?: string[];
  },
): Promise<UserProfile> {
  const path = `publicProfiles/${user.uid}`;
  const cleanUsername = normalizeUsername(patch.username || '');
  const prevUsername = normalizeUsername(user.username || '');

  if (cleanUsername && !isValidUsername(cleanUsername)) {
    throw new Error('INVALID_USERNAME');
  }

  // Reserve new username atomically if changed
  if (cleanUsername && cleanUsername !== prevUsername) {
    const uRef = doc(db, 'usernames', cleanUsername);
    const uSnap = await getDoc(uRef);
    if (uSnap.exists() && uSnap.data()?.uid !== user.uid) {
      throw new UsernameTakenError();
    }
  }

  const nextRole: AccountRole =
    patch.accountRole === 'teacher' || patch.accountRole === 'student'
      ? patch.accountRole
      : user.accountRole === 'teacher'
        ? 'teacher'
        : 'student';

  const clean: UserProfile = {
    uid: user.uid,
    displayName: sanitizeAuthorName(patch.displayName),
    username: cleanUsername,
    bio: patch.bio.trim().slice(0, LIMITS.bio),
    photoUrl: sanitizeAvatar(patch.photoUrl),
    coverBgUrl: sanitizeAvatar(patch.coverBgUrl),
    socialLinks: sanitizeSocialLinks(patch.socialLinks ?? user.socialLinks),
    isOwner: user.isOwner,
    accountRole: nextRole,
  };

  try {
    const profileRef = doc(db, 'publicProfiles', user.uid);
    const existingSnap = await getDoc(profileRef);
    const batch = writeBatch(db);
    if (cleanUsername && cleanUsername !== prevUsername) {
      batch.set(doc(db, 'usernames', cleanUsername), {
        uid: user.uid,
        updatedAt: serverTimestamp(),
      });
    }
    if (prevUsername && prevUsername !== cleanUsername) {
      const oldSnap = await getDoc(doc(db, 'usernames', prevUsername));
      if (oldSnap.exists() && oldSnap.data()?.uid === user.uid) {
        batch.delete(doc(db, 'usernames', prevUsername));
      }
    }
    if (existingSnap.exists()) {
      batch.update(profileRef, {
        displayName: clean.displayName,
        username: clean.username,
        bio: clean.bio,
        photoUrl: clean.photoUrl,
        coverBgUrl: clean.coverBgUrl,
        socialLinks: clean.socialLinks,
        accountRole: nextRole,
        isOwner: user.isOwner,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(profileRef, {
        displayName: clean.displayName,
        username: clean.username,
        bio: clean.bio,
        photoUrl: clean.photoUrl,
        coverBgUrl: clean.coverBgUrl,
        socialLinks: clean.socialLinks,
        accountRole: nextRole,
        isOwner: user.isOwner,
        verificationTier: user.isOwner ? 'owner' : '',
        followerCount: 0,
        followingCount: 0,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function claimUsername(user: AppUser, rawUsername: string): Promise<string> {
  const updated = await updateUserProfile(user, {
    displayName: user.displayName,
    username: rawUsername,
    bio: user.bio,
    photoUrl: user.photoUrl,
    coverBgUrl: user.coverBgUrl,
  });
  return updated.username;
}

// ---- Direct Study Conversations inside Inbox ----
export function buildConversationId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('__');
}

export async function ensureConversation(
  me: AppUser,
  other: PublicProfileSummary,
): Promise<string> {
  const [peerAId, peerBId] = [me.uid, other.uid].sort();
  const convId = `${peerAId}__${peerBId}`;
  const ref = doc(db, 'conversations', convId);

  const meIsA = me.uid === peerAId;
  const payload = {
    participantIds: [peerAId, peerBId],
    peerAId,
    peerBId,
    peerAName: sanitizeAuthorName(meIsA ? me.displayName : other.displayName),
    peerBName: sanitizeAuthorName(meIsA ? other.displayName : me.displayName),
    peerAUsername: (meIsA ? me.username : other.username).slice(0, 30),
    peerBUsername: (meIsA ? other.username : me.username).slice(0, 30),
    peerAPhoto: sanitizeAvatar(meIsA ? me.photoUrl : other.photoUrl),
    peerBPhoto: sanitizeAvatar(meIsA ? other.photoUrl : me.photoUrl),
    peerAOwner: meIsA ? me.isOwner : other.isOwner,
    peerBOwner: meIsA ? other.isOwner : me.isOwner,
    lastMessageText: '',
    lastSenderId: '',
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, payload);
    }
    return convId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}`);
  }
}

export function subscribeConversations(
  uid: string,
  onUpdate: (items: ConversationRecord[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'conversations'),
    where('participantIds', 'array-contains', uid),
    limit(40),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: ConversationRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          participantIds: Array.isArray(data.participantIds) ? data.participantIds : [],
          peerAId: data.peerAId ?? '',
          peerBId: data.peerBId ?? '',
          peerAName: data.peerAName ?? 'User',
          peerBName: data.peerBName ?? 'User',
          peerAUsername: data.peerAUsername ?? '',
          peerBUsername: data.peerBUsername ?? '',
          peerAPhoto: data.peerAPhoto ?? '',
          peerBPhoto: data.peerBPhoto ?? '',
          peerAOwner: data.peerAOwner === true,
          peerBOwner: data.peerBOwner === true,
          lastMessageText: data.lastMessageText ?? '',
          lastSenderId: data.lastSenderId ?? '',
          updatedAt: data.updatedAt ?? null,
        };
      });
      list.sort((a, b) => {
        const aMs = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : 0;
        const bMs = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : 0;
        return bMs - aMs;
      });
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'conversations');
      } catch {
        // non-fatal listener log
      }
    },
  );
}

export function subscribeMessages(
  convId: string,
  onUpdate: (items: ChatMessage[]) => void,
): Unsubscribe {
  const q = query(collection(db, 'conversations', convId, 'messages'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list: ChatMessage[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          senderId: data.senderId ?? '',
          senderName: data.senderName ?? 'User',
          senderUsername: data.senderUsername ?? '',
          senderPhotoUrl: data.senderPhotoUrl ?? '',
          senderIsOwner: data.senderIsOwner === true,
          text: data.text ?? '',
          imageUrl: data.imageUrl ?? '',
          audioUrl: data.audioUrl ?? '',
          audioDurationSec: typeof data.audioDurationSec === 'number' ? data.audioDurationSec : 0,
          createdAt: data.createdAt ?? null,
        };
      });
      list.sort((a, b) => {
        const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return aMs - bMs;
      });
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, `conversations/${convId}/messages`);
      } catch {
        // non-fatal
      }
    },
  );
}

export async function sendChatMessage(
  conv: ConversationRecord,
  sender: AppUser,
  options: {
    text: string;
    imageUrl?: string;
    audioUrl?: string;
    audioDurationSec?: number;
  },
): Promise<void> {
  const text = (options.text || '').trim().slice(0, LIMITS.chatText);
  const imageUrl = sanitizeAvatar(options.imageUrl || '');
  const audioUrl = sanitizeAudio(options.audioUrl || '');
  const audioDurationSec = Math.min(120, Math.max(0, Math.round(options.audioDurationSec || 0)));

  if (!text && !imageUrl && !audioUrl) return;

  const messageId = generateSafeId('msg');
  const preview = (
    text ||
    (imageUrl && audioUrl ? '📷 🎤' : imageUrl ? '📷 Photo' : '🎤 Voice message')
  ).slice(0, 300);

  const meIsA = conv.peerAId === sender.uid;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'conversations', conv.id, 'messages', messageId), {
      senderId: sender.uid,
      senderName: sanitizeAuthorName(sender.displayName),
      senderUsername: (sender.username || '').slice(0, 30),
      senderPhotoUrl: sanitizeAvatar(sender.photoUrl),
      senderIsOwner: sender.isOwner,
      text,
      imageUrl,
      audioUrl,
      audioDurationSec,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'conversations', conv.id), {
      participantIds: conv.participantIds,
      peerAId: conv.peerAId,
      peerBId: conv.peerBId,
      peerAName: meIsA ? sanitizeAuthorName(sender.displayName) : conv.peerAName,
      peerBName: meIsA ? conv.peerBName : sanitizeAuthorName(sender.displayName),
      peerAUsername: meIsA ? (sender.username || '').slice(0, 30) : conv.peerAUsername,
      peerBUsername: meIsA ? conv.peerBUsername : (sender.username || '').slice(0, 30),
      peerAPhoto: meIsA ? sanitizeAvatar(sender.photoUrl) : conv.peerAPhoto,
      peerBPhoto: meIsA ? conv.peerBPhoto : sanitizeAvatar(sender.photoUrl),
      peerAOwner: meIsA ? sender.isOwner : conv.peerAOwner,
      peerBOwner: meIsA ? conv.peerBOwner : sender.isOwner,
      lastMessageText: preview,
      lastSenderId: sender.uid,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${conv.id}/messages/${messageId}`);
  }
}

export async function saveUserLocale(user: AppUser, locale: Locale): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}/private/info`;
  try {
    await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
      email: user.email.slice(0, 200),
      locale,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function isSeeded(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'meta', 'seedState'));
    return snap.exists() && snap.data()?.seeded === true;
  } catch {
    return false;
  }
}

export async function seedInitialPosts(user: AppUser): Promise<boolean> {
  const path = 'meta/seedState';
  try {
    const already = await isSeeded();
    if (already) return false;

    const batch = writeBatch(db);
    batch.set(doc(db, 'meta', 'seedState'), {
      seeded: true,
      seededBy: user.uid,
      seededAt: serverTimestamp(),
    });

    for (const item of SEED_POSTS) {
      const clean = sanitizePostPayload(item.payload);
      batch.set(doc(db, 'posts', item.id), {
        ...clean,
        status: user.isAdmin ? 'published' : 'pending',
        reviewNote: '',
        authorId: user.uid,
        authorName: sanitizeAuthorName(user.displayName),
        authorPhotoUrl: sanitizeAvatar(user.photoUrl),
        authorIsOwner: user.isOwner,
        commentCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---- Post Likes (Hearts) ----
export async function listMyPostLikeIds(uid: string, postIds: string[]): Promise<Set<string>> {
  const liked = new Set<string>();
  await Promise.all(
    postIds.slice(0, 60).map(async (pid) => {
      try {
        const snap = await getDoc(doc(db, 'posts', pid, 'likes', uid));
        if (snap.exists()) liked.add(pid);
      } catch {
        // ignore individual lookup errors
      }
    }),
  );
  return liked;
}

export async function togglePostLike(
  postId: string,
  uid: string,
  shouldLike: boolean,
): Promise<void> {
  const path = `posts/${postId}/likes/${uid}`;
  try {
    const batch = writeBatch(db);
    const likeRef = doc(db, 'posts', postId, 'likes', uid);
    const postRef = doc(db, 'posts', postId);
    if (shouldLike) {
      batch.set(likeRef, { userId: uid, createdAt: serverTimestamp() });
      batch.update(postRef, { likeCount: increment(1), updatedAt: serverTimestamp() });
    } else {
      batch.delete(likeRef);
      batch.update(postRef, { likeCount: increment(-1), updatedAt: serverTimestamp() });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getAuthorTotalLikes(uid: string): Promise<number> {
  try {
    const posts = await listPublishedPostsByAuthor(uid, 50);
    return posts.reduce((acc, p) => acc + (p.likeCount || 0), 0);
  } catch {
    return 0;
  }
}

// ---- Follow / Unfollow System ----
export async function isFollowingUser(targetUid: string, followerUid: string): Promise<boolean> {
  if (!targetUid || !followerUid || targetUid === followerUid) return false;
  try {
    const snap = await getDoc(doc(db, 'follows', `${targetUid}__${followerUid}`));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function toggleFollowUser(
  targetUid: string,
  followerUid: string,
  shouldFollow: boolean,
): Promise<void> {
  if (!targetUid || !followerUid || targetUid === followerUid) return;
  const followId = `${targetUid}__${followerUid}`;
  try {
    const batch = writeBatch(db);
    const followRef = doc(db, 'follows', followId);
    const targetRef = doc(db, 'publicProfiles', targetUid);
    const meRef = doc(db, 'publicProfiles', followerUid);
    if (shouldFollow) {
      batch.set(followRef, {
        followerId: followerUid,
        targetId: targetUid,
        createdAt: serverTimestamp(),
      });
      batch.update(targetRef, { followerCount: increment(1), updatedAt: serverTimestamp() });
      batch.update(meRef, { followingCount: increment(1), updatedAt: serverTimestamp() });
    } else {
      batch.delete(followRef);
      batch.update(targetRef, { followerCount: increment(-1), updatedAt: serverTimestamp() });
      batch.update(meRef, { followingCount: increment(-1), updatedAt: serverTimestamp() });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `follows/${followId}`);
  }
}

// ---- 4-Tier Verification Requests & Owner Controls ----
export async function getMyVerificationRequest(
  uid: string,
): Promise<VerificationRequestRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'verificationRequests', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      id: snap.id,
      userId: d.userId ?? snap.id,
      displayName: d.displayName ?? '',
      username: d.username ?? '',
      photoUrl: d.photoUrl ?? '',
      requestedTier: (d.requestedTier as Exclude<VerificationTier, ''>) ?? 'team',
      reason: d.reason ?? '',
      status: d.status ?? 'pending',
      grantedTier: (d.grantedTier as VerificationTier) ?? '',
      reviewNote: d.reviewNote ?? '',
      createdAt: d.createdAt ?? null,
      updatedAt: d.updatedAt ?? null,
    };
  } catch {
    return null;
  }
}

export async function submitVerificationRequest(
  user: AppUser,
  requestedTier: Exclude<VerificationTier, ''>,
  reason: string,
): Promise<void> {
  const path = `verificationRequests/${user.uid}`;
  const cleanReason = reason.trim().slice(0, 400);
  if (!cleanReason) throw new Error('Reason required');
  try {
    const existing = await getDoc(doc(db, 'verificationRequests', user.uid));
    const payload = {
      userId: user.uid,
      displayName: sanitizeAuthorName(user.displayName),
      username: (user.username || '').slice(0, 30),
      photoUrl: sanitizeAvatar(user.photoUrl),
      requestedTier,
      reason: cleanReason,
      status: 'pending' as const,
      grantedTier: '' as VerificationTier,
      reviewNote: '',
      createdAt: existing.exists() ? existing.data().createdAt || serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'verificationRequests', user.uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listVerificationRequestsForOwner(): Promise<VerificationRequestRecord[]> {
  try {
    const q = query(collection(db, 'verificationRequests'), limit(80));
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: d.userId ?? docSnap.id,
          displayName: d.displayName ?? '',
          username: d.username ?? '',
          photoUrl: d.photoUrl ?? '',
          requestedTier: (d.requestedTier as Exclude<VerificationTier, ''>) ?? 'team',
          reason: d.reason ?? '',
          status: d.status ?? 'pending',
          grantedTier: (d.grantedTier as VerificationTier) ?? '',
          reviewNote: d.reviewNote ?? '',
          createdAt: d.createdAt ?? null,
          updatedAt: d.updatedAt ?? null,
        };
      }),
    );
  } catch {
    return [];
  }
}

export async function listAllPublicProfilesForOwner(): Promise<PublicProfileSummary[]> {
  try {
    const q = query(collection(db, 'publicProfiles'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        displayName: sanitizeAuthorName(data.displayName),
        username: typeof data.username === 'string' ? data.username : '',
        photoUrl: sanitizeAvatar(data.photoUrl),
        coverBgUrl: sanitizeAvatar(data.coverBgUrl),
        bio: typeof data.bio === 'string' ? data.bio : '',
        socialLinks: sanitizeSocialLinks(data.socialLinks),
        isOwner: data.isOwner === true,
        verificationTier:
          typeof data.verificationTier === 'string'
            ? (data.verificationTier as VerificationTier)
            : data.isOwner === true
              ? 'owner'
              : '',
        followerCount: typeof data.followerCount === 'number' ? data.followerCount : 0,
        followingCount: typeof data.followingCount === 'number' ? data.followingCount : 0,
      };
    });
  } catch {
    return [];
  }
}

export async function setUserVerificationTierByOwner(
  targetUid: string,
  tier: VerificationTier,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'publicProfiles', targetUid), {
      verificationTier: tier,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${targetUid}`);
  }
}

export async function reviewVerificationRequestByOwner(
  targetUid: string,
  decision: 'approved' | 'rejected',
  grantedTier: VerificationTier,
  reviewNote = '',
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'verificationRequests', targetUid), {
      status: decision,
      grantedTier: decision === 'approved' ? grantedTier : '',
      reviewNote: reviewNote.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
    if (decision === 'approved') {
      batch.update(doc(db, 'publicProfiles', targetUid), {
        verificationTier: grantedTier,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `verificationRequests/${targetUid}`);
  }
}

// ---- Admin-Only Security Event Monitor ----
export async function logSecurityEvent(
  actorId: string,
  eventType: SecurityEventType,
  severity: 'low' | 'medium' | 'high',
  detail: string,
): Promise<void> {
  if (!actorId) return;
  try {
    const eventId = generateSafeId('sec');
    await setDoc(doc(db, 'securityEvents', eventId), {
      eventType,
      severity,
      detail: detail.trim().slice(0, 240) || eventType,
      actorId,
      createdAt: serverTimestamp(),
    });
  } catch {
    // non-blocking diagnostic event
  }
}

export function subscribeSecurityEventsForOwner(
  onUpdate: (events: SecurityEventRecord[]) => void,
): Unsubscribe {
  const q = query(collection(db, 'securityEvents'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const list: SecurityEventRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          eventType: (data.eventType as SecurityEventType) ?? 'rule_guard',
          severity: data.severity ?? 'low',
          detail: data.detail ?? '',
          actorId: data.actorId ?? '',
          createdAt: data.createdAt ?? null,
        };
      });
      onUpdate(sortByCreatedDesc(list));
    },
    () => {
      onUpdate([]);
    },
  );
}

export async function deleteSecurityEvent(eventId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'securityEvents', eventId));
  } catch {
    // ignore
  }
}

// ---- Owner-Broadcast App Release / Update Notice ----
export function subscribeAppRelease(
  onUpdate: (release: AppReleaseRecord | null) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'meta', 'appRelease'),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      const d = snap.data();
      onUpdate({
        version: typeof d.version === 'string' ? d.version : '',
        notesKm: typeof d.notesKm === 'string' ? d.notesKm : '',
        notesEn: typeof d.notesEn === 'string' ? d.notesEn : '',
        publishedBy: typeof d.publishedBy === 'string' ? d.publishedBy : '',
        updatedAt: d.updatedAt ?? null,
      });
    },
    () => {
      onUpdate(null);
    },
  );
}

export async function publishAppRelease(
  owner: AppUser,
  version: string,
  notesKm: string,
  notesEn: string,
): Promise<void> {
  const path = 'meta/appRelease';
  try {
    await setDoc(doc(db, 'meta', 'appRelease'), {
      version: version.trim().slice(0, 24),
      notesKm: notesKm.trim().slice(0, 400),
      notesEn: notesEn.trim().slice(0, 400),
      publishedBy: owner.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
