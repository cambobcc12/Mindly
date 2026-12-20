import type { Locale, Post, PostPayload } from '../types';

export const LIMITS = {
  titleKm: 200,
  titleEn: 200,
  summaryKm: 500,
  summaryEn: 500,
  body: 20000,
  url: 1000,
  galleryMax: 8,
  attachmentName: 160,
  attachmentSizeLabel: 40,
  authorName: 120,
  usernameMin: 3,
  usernameMax: 24,
  reviewNote: 500,
  commentText: 1000,
  chatText: 1500,
  audioMaxSec: 30,
  bio: 300,
  socialLinks: 12,
  readTimeMin: 1,
  readTimeMax: 180,
} as const;

export const SAFE_MEDIA_URL_REGEX =
  /^(https:\/\/[^\s]+|sastra-media:\/\/[a-zA-Z0-9_\-]+|\/src\/assets\/images\/[a-zA-Z0-9_\-]+\.(jpg|jpeg|png|webp)|)$/;
export const SAFE_VIDEO_URL_REGEX = /^(https:\/\/[^\s]+|sastra-media:\/\/[a-zA-Z0-9_\-]+|)$/;
export const SAFE_AUDIO_URL_REGEX = /^(https:\/\/[^\s]+|sastra-media:\/\/[a-zA-Z0-9_\-]+|)$/;
export const SAFE_EXTERNAL_URL_REGEX = /^(https:\/\/[^\s]+|)$/;
export const SAFE_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
export const SAFE_USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function isValidUsername(raw: string): boolean {
  return SAFE_USERNAME_REGEX.test(normalizeUsername(raw));
}

export function isSafeMediaUrl(url: string): boolean {
  return url.length <= LIMITS.url && SAFE_MEDIA_URL_REGEX.test(url);
}

export function isSafeVideoUrl(url: string): boolean {
  return url.length <= LIMITS.url && SAFE_VIDEO_URL_REGEX.test(url);
}

export function isSafeAudioUrl(url: string): boolean {
  return url.length <= LIMITS.url && SAFE_AUDIO_URL_REGEX.test(url);
}

export function isSafeExternalUrl(url: string): boolean {
  return url.length <= LIMITS.url && SAFE_EXTERNAL_URL_REGEX.test(url);
}

export function normalizeSocialUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  const candidate = /^https?:\/\//i.test(value)
    ? value.replace(/^http:\/\//i, 'https://')
    : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'https:' || !url.hostname.includes('.') || url.username || url.password) {
      return null;
    }
    const normalized = url.toString();
    return normalized.length <= LIMITS.url ? normalized : null;
  } catch {
    return null;
  }
}

export function sanitizeSocialLinks(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map(normalizeSocialUrl)
    .filter((url): url is string => Boolean(url))
    .slice(0, LIMITS.socialLinks);
}

export function isValidId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && SAFE_ID_REGEX.test(id);
}

export function generateSafeId(prefix = 'post'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

export interface ValidationResult {
  valid: boolean;
  errorKey?: string;
}

export function validatePostPayload(payload: PostPayload): ValidationResult {
  const titleKm = payload.titleKm.trim();
  const titleEn = payload.titleEn.trim();
  const body = payload.body.trim();

  if (!titleKm && !titleEn) {
    return { valid: false, errorKey: 'errTitleRequired' };
  }
  if (titleKm.length > LIMITS.titleKm || titleEn.length > LIMITS.titleEn) {
    return { valid: false, errorKey: 'errTitleTooLong' };
  }
  if (
    payload.summaryKm.trim().length > LIMITS.summaryKm ||
    payload.summaryEn.trim().length > LIMITS.summaryEn
  ) {
    return { valid: false, errorKey: 'errSummaryTooLong' };
  }
  if (!body) {
    return { valid: false, errorKey: 'errBodyRequired' };
  }
  if (body.length > LIMITS.body) {
    return { valid: false, errorKey: 'errBodyTooLong' };
  }
  if (!isSafeMediaUrl(payload.coverImageUrl.trim())) {
    return { valid: false, errorKey: 'errInvalidImageUrl' };
  }
  if (!isSafeVideoUrl(payload.videoUrl.trim())) {
    return { valid: false, errorKey: 'errInvalidVideoUrl' };
  }
  if (payload.galleryUrls.length > LIMITS.galleryMax) {
    return { valid: false, errorKey: 'errGalleryLimit' };
  }
  for (const url of payload.galleryUrls) {
    if (!isSafeMediaUrl(url.trim())) {
      return { valid: false, errorKey: 'errInvalidImageUrl' };
    }
  }
  if (!isSafeExternalUrl(payload.attachmentUrl.trim())) {
    return { valid: false, errorKey: 'errInvalidAttachmentUrl' };
  }
  if (
    payload.readTimeMinutes < LIMITS.readTimeMin ||
    payload.readTimeMinutes > LIMITS.readTimeMax ||
    Number.isNaN(payload.readTimeMinutes)
  ) {
    return { valid: false, errorKey: 'errInvalidReadTime' };
  }
  return { valid: true };
}

export function sanitizePostPayload(payload: PostPayload): PostPayload {
  return {
    type: payload.type,
    category: payload.category,
    titleKm: payload.titleKm.trim().slice(0, LIMITS.titleKm),
    titleEn: payload.titleEn.trim().slice(0, LIMITS.titleEn),
    summaryKm: payload.summaryKm.trim().slice(0, LIMITS.summaryKm),
    summaryEn: payload.summaryEn.trim().slice(0, LIMITS.summaryEn),
    body: payload.body.trim().slice(0, LIMITS.body),
    coverImageUrl: payload.coverImageUrl.trim().slice(0, LIMITS.url),
    videoUrl: payload.videoUrl.trim().slice(0, LIMITS.url),
    galleryUrls: payload.galleryUrls
      .map((u) => u.trim().slice(0, LIMITS.url))
      .filter((u) => u.length > 0 && isSafeMediaUrl(u))
      .slice(0, LIMITS.galleryMax),
    attachmentUrl: payload.attachmentUrl.trim().slice(0, LIMITS.url),
    attachmentName: payload.attachmentName.trim().slice(0, LIMITS.attachmentName),
    attachmentType: payload.attachmentUrl.trim() ? payload.attachmentType : 'NONE',
    attachmentSizeLabel: payload.attachmentSizeLabel.trim().slice(0, LIMITS.attachmentSizeLabel),
    difficulty: payload.difficulty,
    readTimeMinutes: Math.min(
      LIMITS.readTimeMax,
      Math.max(LIMITS.readTimeMin, Math.round(payload.readTimeMinutes || 5)),
    ),
    status: payload.status,
  };
}

export function getPostTitle(post: Post, locale: Locale): string {
  if (locale === 'km') return post.titleKm || post.titleEn;
  return post.titleEn || post.titleKm;
}

export function getPostSummary(post: Post, locale: Locale): string {
  if (locale === 'km') return post.summaryKm || post.summaryEn;
  return post.summaryEn || post.summaryKm;
}

export function estimateReadTimeMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const charEstimate = Math.ceil(text.trim().length / 750);
  const wordEstimate = Math.ceil(words / 180);
  return Math.min(180, Math.max(1, Math.max(wordEstimate, charEstimate)));
}

export function formatPostDate(
  timestamp: { toDate: () => Date } | null | undefined,
  locale: Locale,
): string {
  if (!timestamp) return locale === 'km' ? 'ថ្មីៗ' : 'Just now';
  try {
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat(locale === 'km' ? 'km-KH' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}
