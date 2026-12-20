import type { Timestamp } from 'firebase/firestore';

export type Locale = 'km' | 'en';
export type PostType = 'lesson' | 'document' | 'article' | 'photo' | 'video';
export type PostCategory = 'general' | 'it' | 'school' | 'community' | 'culture';
export type AttachmentType = 'NONE' | 'PDF' | 'DOCX' | 'SLIDES' | 'LINK';
export type DifficultyLevel = 'none' | 'beginner' | 'intermediate' | 'advanced';
export type PostStatus = 'published' | 'pending' | 'rejected' | 'draft';
export type VerificationTier = '' | 'owner' | 'team' | 'staff' | 'creator';

export type AccountRole = 'student' | 'teacher';

export type ActiveView =
  | 'home'
  | 'course'
  | 'lesson'
  | 'document'
  | 'article'
  | 'photo'
  | 'video'
  | 'reader'
  | 'inbox'
  | 'my-space'
  | 'moderation';

export interface Post {
  id: string;
  type: PostType;
  category: PostCategory;
  titleKm: string;
  titleEn: string;
  summaryKm: string;
  summaryEn: string;
  body: string;
  coverImageUrl: string;
  videoUrl: string;
  galleryUrls: string[];
  attachmentUrl: string;
  attachmentName: string;
  attachmentType: AttachmentType;
  attachmentSizeLabel: string;
  difficulty: DifficultyLevel;
  readTimeMinutes: number;
  authorId: string;
  authorName: string;
  authorPhotoUrl: string;
  authorIsOwner: boolean;
  authorVerificationTier?: VerificationTier;
  status: PostStatus;
  reviewNote: string;
  commentCount: number;
  likeCount?: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PostPayload {
  type: PostType;
  category: PostCategory;
  titleKm: string;
  titleEn: string;
  summaryKm: string;
  summaryEn: string;
  body: string;
  coverImageUrl: string;
  videoUrl: string;
  galleryUrls: string[];
  attachmentUrl: string;
  attachmentName: string;
  attachmentType: AttachmentType;
  attachmentSizeLabel: string;
  difficulty: DifficultyLevel;
  readTimeMinutes: number;
  status: PostStatus;
}

export interface CommentItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoUrl: string;
  authorIsOwner: boolean;
  text: string;
  imageUrl: string;
  audioUrl: string;
  audioDurationSec: number;
  parentCommentId: string;
  replyToName: string;
  likeCount: number;
  createdAt: Timestamp | null;
}

export interface UserCommentRef {
  id: string;
  postId: string;
  commentId: string;
  postTitle: string;
  text: string;
  createdAt: Timestamp | null;
}

export interface BookmarkRecord {
  postId: string;
  createdAt: Timestamp | null;
}

export interface UserProfile {
  uid?: string;
  displayName: string;
  username: string;
  photoUrl: string;
  coverBgUrl: string;
  bio: string;
  socialLinks?: string[];
  isOwner: boolean;
  verificationTier?: VerificationTier;
  accountRole?: AccountRole;
  followerCount?: number;
  followingCount?: number;
}

export interface PublicProfileSummary {
  uid: string;
  displayName: string;
  username: string;
  photoUrl: string;
  coverBgUrl: string;
  bio: string;
  socialLinks?: string[];
  isOwner: boolean;
  verificationTier?: VerificationTier;
  accountRole?: AccountRole;
  followerCount?: number;
  followingCount?: number;
}

export interface VerificationRequestRecord {
  id: string;
  userId: string;
  displayName: string;
  username: string;
  photoUrl: string;
  requestedTier: Exclude<VerificationTier, ''>;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  grantedTier: VerificationTier;
  reviewNote: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type SecurityEventType =
  | 'invalid_upload'
  | 'rate_limit'
  | 'vault_failed'
  | 'vault_locked'
  | 'suspicious_url'
  | 'auth_denied'
  | 'rule_guard';

export interface SecurityEventRecord {
  id: string;
  eventType: SecurityEventType;
  severity: 'low' | 'medium' | 'high';
  detail: string;
  actorId: string;
  createdAt: Timestamp | null;
}

export interface AppReleaseRecord {
  version: string;
  notesKm: string;
  notesEn: string;
  publishedBy: string;
  updatedAt: Timestamp | null;
}

export interface ConversationRecord {
  id: string;
  participantIds: string[];
  peerAId: string;
  peerBId: string;
  peerAName: string;
  peerBName: string;
  peerAUsername: string;
  peerBUsername: string;
  peerAPhoto: string;
  peerBPhoto: string;
  peerAOwner: boolean;
  peerBOwner: boolean;
  lastMessageText: string;
  lastSenderId: string;
  updatedAt: Timestamp | null;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderUsername: string;
  senderPhotoUrl: string;
  senderIsOwner: boolean;
  text: string;
  imageUrl: string;
  audioUrl: string;
  audioDurationSec: number;
  createdAt: Timestamp | null;
}

export interface OwnerVaultRecord {
  saltHex: string;
  hashHex: string;
  iterations: number;
  failedAttempts: number;
  lockedUntilMs: number;
  updatedAt: Timestamp | null;
}

export interface CourseEpisode {
  id: string;
  order: number;
  title: string;
  summary: string;
  videoUrl: string;
  durationLabel: string;
  isFree: boolean;
}

export interface Course {
  id: string;
  titleKm: string;
  titleEn: string;
  summaryKm: string;
  summaryEn: string;
  category: PostCategory;
  thumbnailUrl: string;
  priceUsd: number;
  isFree: boolean;
  episodes: CourseEpisode[];
  teacherId: string;
  teacherName: string;
  teacherPhotoUrl: string;
  teacherIsOwner: boolean;
  teacherVerificationTier?: VerificationTier;
  status: PostStatus;
  reviewNote: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CoursePayload {
  titleKm: string;
  titleEn: string;
  summaryKm: string;
  summaryEn: string;
  category: PostCategory;
  thumbnailUrl: string;
  priceUsd: number;
  isFree: boolean;
  episodes: CourseEpisode[];
  status: PostStatus;
}

export interface CourseProgress {
  courseId: string;
  completedEpisodeIds: string[];
  lastEpisodeId: string;
  lastWatchedAt: Timestamp | null;
}

export interface AppUser {
  uid: string;
  displayName: string;
  username: string;
  email: string;
  photoUrl: string;
  coverBgUrl: string;
  bio: string;
  socialLinks?: string[];
  emailVerified: boolean;
  isOwner: boolean;
  isAdmin: boolean;
  verificationTier?: VerificationTier;
  accountRole?: AccountRole;
  followerCount?: number;
  followingCount?: number;
}
