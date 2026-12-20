import { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { AppUser } from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { generateSafeId, isValidId } from './validation';

export const MEDIA_PREFIX = 'sastra-media://';
export const MAX_INLINE_DATA_URL_LEN = 900_000;
export const MAX_INLINE_VIDEO_BYTES = 620 * 1024;
export const VIDEO_CHUNK_BYTES = 520 * 1024; // ~693 KB base64, safely below Firestore 1 MiB limit
export const MAX_VIDEO_FILE_BYTES = 120 * 1024 * 1024; // 120 MB direct chunked upload
export const MAX_VIDEO_CHUNKS = Math.ceil(MAX_VIDEO_FILE_BYTES / VIDEO_CHUNK_BYTES) + 2;

const ALLOWED_DATA_URL_RE =
  /^data:(image\/(jpeg|png|webp|gif)|audio\/(webm|mp4|mpeg|ogg|wav)|video\/(mp4|webm|quicktime|ogg));base64,[A-Za-z0-9+/=]+$/;

const ALLOWED_INLINE_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
]);

const mediaCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

export class MediaTooLargeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MediaTooLargeError';
  }
}

export class InvalidMediaTypeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidMediaTypeError';
  }
}

export function isMediaRef(url: string | null | undefined): boolean {
  return Boolean(url && url.startsWith(MEDIA_PREFIX));
}

export function extractMediaId(url: string): string {
  return url.slice(MEDIA_PREFIX.length);
}

function base64ToUint8Array(b64: string): Uint8Array {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(''));
}

export async function resolveMediaUrl(url: string): Promise<string> {
  if (!url) return '';
  if (!isMediaRef(url)) return url;

  const mediaId = extractMediaId(url);
  if (!isValidId(mediaId)) return '';

  const cached = mediaCache.get(mediaId);
  if (cached) return cached;

  const inflight = inflightCache.get(mediaId);
  if (inflight) return inflight;

  const promise = (async () => {
    try {
      const snap = await getDoc(doc(db, 'media', mediaId));
      if (!snap.exists()) return '';
      const data = snap.data();

      // Chunked video manifest
      const chunkCount = typeof data?.chunkCount === 'number' ? data.chunkCount : 0;
      if (chunkCount > 0 && chunkCount <= 300) {
        const mimeType =
          typeof data?.mimeType === 'string' && ALLOWED_INLINE_VIDEO_MIMES.has(data.mimeType)
            ? data.mimeType
            : 'video/mp4';

        const orderedBuffers: Array<BlobPart | null> = new Array(chunkCount).fill(null);
        const batchSize = 4;
        for (let start = 0; start < chunkCount; start += batchSize) {
          const end = Math.min(chunkCount, start + batchSize);
          const batchPromises: Array<Promise<void>> = [];
          for (let idx = start; idx < end; idx++) {
            batchPromises.push(
              (async () => {
                const cSnap = await getDoc(doc(db, 'media', mediaId, 'chunks', String(idx)));
                if (!cSnap.exists()) {
                  throw new Error(`Missing chunk ${idx}`);
                }
                const b64 = String(cSnap.data()?.dataBase64 ?? '');
                if (!b64) {
                  throw new Error(`Empty chunk ${idx}`);
                }
                orderedBuffers[idx] = base64ToUint8Array(b64) as BlobPart;
              })(),
            );
          }
          await Promise.all(batchPromises);
        }

        const validParts = orderedBuffers.filter((p): p is BlobPart => p !== null);
        if (validParts.length !== chunkCount) return '';
        const blob = new Blob(validParts, { type: mimeType });
        const objectUrl = URL.createObjectURL(blob);
        mediaCache.set(mediaId, objectUrl);
        return objectUrl;
      }

      // Inline dataUrl doc (image, audio, or tiny video)
      const raw = String(data?.dataUrl ?? '');
      if (raw && ALLOWED_DATA_URL_RE.test(raw)) {
        mediaCache.set(mediaId, raw);
        return raw;
      }
      return '';
    } catch {
      return '';
    } finally {
      inflightCache.delete(mediaId);
    }
  })();

  inflightCache.set(mediaId, promise);
  return promise;
}

export function useMediaUrl(src: string | null | undefined): {
  resolvedUrl: string;
  loading: boolean;
} {
  const safeSrc = src || '';
  const needsFetch = isMediaRef(safeSrc);
  const cachedImmediate = needsFetch ? mediaCache.get(extractMediaId(safeSrc)) || '' : safeSrc;

  const [resolvedUrl, setResolvedUrl] = useState<string>(cachedImmediate);
  const [loading, setLoading] = useState<boolean>(needsFetch && !cachedImmediate);

  useEffect(() => {
    let active = true;
    if (!safeSrc) {
      setResolvedUrl('');
      setLoading(false);
      return;
    }
    if (!isMediaRef(safeSrc)) {
      setResolvedUrl(safeSrc);
      setLoading(false);
      return;
    }
    const id = extractMediaId(safeSrc);
    const cached = mediaCache.get(id);
    if (cached) {
      setResolvedUrl(cached);
      setLoading(false);
      return;
    }
    setLoading(true);
    resolveMediaUrl(safeSrc).then((data) => {
      if (active) {
        setResolvedUrl(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [safeSrc]);

  return { resolvedUrl, loading };
}

/**
 * Checks whether a picked File looks like a usable image (including logos & phone photos).
 * Intentionally rejects text/html and script files; SVG logos are safely rasterized to PNG on canvas.
 */
export function isAcceptablyImageFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase().trim();
  if (mime === 'text/html' || mime === 'application/javascript' || mime === 'text/javascript') {
    return false;
  }
  if (mime.startsWith('image/')) return true;
  const name = (file.name || '').toLowerCase();
  if (/\.(jpe?g|jfif|png|webp|gif|bmp|avif|heic|heif|ico|tiff?|svg)$/.test(name)) {
    return true;
  }
  // Android MediaStore / some camera pickers return empty MIME or octet-stream
  if (!mime || mime === 'application/octet-stream') {
    return !/\.(pdf|docx?|xlsx?|pptx?|zip|rar|7z|exe|apk|sh|js|html?|php|txt|mp4|mov|webm|mp3)$/.test(
      name,
    );
  }
  return false;
}

export function isLikelyVideoFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase().trim();
  if (mime.startsWith('video/')) return true;
  const name = (file.name || '').toLowerCase();
  if (/\.(mp4|m4v|webm|mov|ogv|ogg|3gp|3g2|mkv|avi|wmv|flv)$/.test(name)) {
    return true;
  }
  if (!mime || mime === 'application/octet-stream') {
    return !/\.(pdf|docx?|jpe?g|png|webp|gif|svg|html?|js|exe|apk|zip)$/.test(name);
  }
  return false;
}

function normalizeVideoMime(file: File): 'video/mp4' | 'video/webm' | 'video/quicktime' | 'video/ogg' {
  const base = (file.type || '').split(';')[0].trim().toLowerCase();
  if (base === 'video/webm') return 'video/webm';
  if (base === 'video/quicktime') return 'video/quicktime';
  if (base === 'video/ogg') return 'video/ogg';
  const name = (file.name || '').toLowerCase();
  if (name.endsWith('.webm')) return 'video/webm';
  if (name.endsWith('.mov')) return 'video/quicktime';
  if (name.endsWith('.ogv') || name.endsWith('.ogg')) return 'video/ogg';
  return 'video/mp4';
}

function loadImageElementFromUrl(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image'));
    img.src = src;
  });
}

async function decodeImageSource(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  // 1) Try createImageBitmap first (handles orientation & HEIC/WebP/AVIF smoothly in modern browsers)
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width || 1,
        height: bitmap.height || 1,
        cleanup: () => bitmap.close?.(),
      };
    } catch {
      // fall back to HTMLImageElement
    }
  }

  // 2) Try object URL with <img> (also safely disables scripts inside SVG logos)
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElementFromUrl(objectUrl);
    return {
      source: img,
      width: img.naturalWidth || img.width || 1,
      height: img.naturalHeight || img.height || 1,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch {
    URL.revokeObjectURL(objectUrl);
  }

  // 3) Final fallback via FileReader data URL
  const dataUrl = await blobToBase64DataUrl(file);
  const img = await loadImageElementFromUrl(dataUrl);
  return {
    source: img,
    width: img.naturalWidth || img.width || 1,
    height: img.naturalHeight || img.height || 1,
    cleanup: () => {},
  };
}

function blobToBase64DataUrl(blob: Blob, forcedMime?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (forcedMime && result.includes(';base64,')) {
        const b64 = result.split(';base64,')[1];
        resolve(`data:${forcedMime};base64,${b64}`);
      } else {
        resolve(result);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read media file'));
    reader.readAsDataURL(blob);
  });
}

export async function compressImageToDataUrl(
  file: File,
  maxDim = 1080,
  targetMaxLen = 280_000,
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' }> {
  if (!isAcceptablyImageFile(file)) {
    throw new InvalidMediaTypeError('Unsupported image format');
  }

  const mime = (file.type || '').toLowerCase().trim();
  const name = (file.name || '').toLowerCase();
  const isSvg = mime === 'image/svg+xml' || name.endsWith('.svg');
  const isGif = mime === 'image/gif' || name.endsWith('.gif');
  const isPng = mime === 'image/png' || name.endsWith('.png');
  const isWebp = mime === 'image/webp' || name.endsWith('.webp');
  const isJpeg = mime === 'image/jpeg' || mime === 'image/jpg' || /\.(jpe?g|jfif)$/.test(name);
  const preserveTransparency = isSvg || isPng || isWebp;

  // Keep small animated GIFs, transparent PNG logos, or small WebP/JPEG intact without quality loss
  if ((isGif || isPng || isWebp || isJpeg) && file.size > 0 && file.size <= 580 * 1024) {
    const directMime: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' = isGif
      ? 'image/gif'
      : isPng
        ? 'image/png'
        : isWebp
          ? 'image/webp'
          : 'image/jpeg';
    const rawDataUrl = await blobToBase64DataUrl(file, directMime);
    if (ALLOWED_DATA_URL_RE.test(rawDataUrl) && rawDataUrl.length <= MAX_INLINE_DATA_URL_LEN) {
      return { dataUrl: rawDataUrl, mimeType: directMime };
    }
  }

  const decoded = await decodeImageSource(file);
  try {
    const srcW = decoded.width;
    const srcH = decoded.height;
    const attemptDims = [maxDim, Math.min(maxDim, 900), 720, 540, 380, 260, 180].filter(
      (v, i, arr) => v > 0 && arr.indexOf(v) === i,
    );

    let bestDataUrl = '';
    let bestMime: 'image/jpeg' | 'image/png' | 'image/webp' = 'image/jpeg';

    for (const dimCap of attemptDims) {
      const scale = Math.min(1, dimCap / Math.max(srcW, srcH, 1));
      const width = Math.max(1, Math.round(srcW * scale));
      const height = Math.max(1, Math.round(srcH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      // For PNG/WebP/SVG logos keep transparent background; for photos use crisp white backing
      if (!preserveTransparency) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
      ctx.drawImage(decoded.source, 0, 0, width, height);

      // First try pure PNG for crisp SVG/small logos
      if (isSvg && dimCap <= 720) {
        const pngCandidate = canvas.toDataURL('image/png');
        if (pngCandidate.startsWith('data:image/png;base64,')) {
          if (pngCandidate.length <= Math.max(targetMaxLen, 420_000)) {
            return { dataUrl: pngCandidate, mimeType: 'image/png' };
          }
          if (!bestDataUrl || pngCandidate.length < bestDataUrl.length) {
            bestDataUrl = pngCandidate;
            bestMime = 'image/png';
          }
        }
      }

      // WebP preserves transparency for PNG/WebP/SVG logos AND compresses smaller than PNG
      if (preserveTransparency) {
        for (let quality = 0.88; quality >= 0.3; quality -= 0.14) {
          const webpCandidate = canvas.toDataURL('image/webp', quality);
          if (webpCandidate.startsWith('data:image/webp;base64,')) {
            if (webpCandidate.length <= targetMaxLen) {
              return { dataUrl: webpCandidate, mimeType: 'image/webp' };
            }
            if (!bestDataUrl || webpCandidate.length < bestDataUrl.length) {
              bestDataUrl = webpCandidate;
              bestMime = 'image/webp';
            }
          }
        }
      }

      // JPEG universal fallback
      if (preserveTransparency) {
        // Redraw on white only if falling back to JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(decoded.source, 0, 0, width, height);
      }
      for (let quality = 0.86; quality >= 0.25; quality -= 0.14) {
        const candidate = canvas.toDataURL('image/jpeg', quality);
        if (candidate.startsWith('data:image/jpeg;base64,')) {
          if (candidate.length <= targetMaxLen) {
            return { dataUrl: candidate, mimeType: 'image/jpeg' };
          }
          if (!bestDataUrl || candidate.length < bestDataUrl.length) {
            bestDataUrl = candidate;
            bestMime = 'image/jpeg';
          }
        }
      }

      if (bestDataUrl && bestDataUrl.length <= MAX_INLINE_DATA_URL_LEN) {
        return { dataUrl: bestDataUrl, mimeType: bestMime };
      }
    }

    if (bestDataUrl && bestDataUrl.length <= MAX_INLINE_DATA_URL_LEN) {
      return { dataUrl: bestDataUrl, mimeType: bestMime };
    }

    throw new MediaTooLargeError('Image too large after compression');
  } finally {
    decoded.cleanup();
  }
}

function normalizeAudioMime(raw: string): string {
  const base = (raw || '').split(';')[0].trim().toLowerCase();
  if (
    base === 'audio/webm' ||
    base === 'audio/mp4' ||
    base === 'audio/mpeg' ||
    base === 'audio/ogg' ||
    base === 'audio/wav'
  ) {
    return base;
  }
  if (base === 'audio/x-m4a' || base === 'audio/m4a' || base === 'audio/aac') {
    return 'audio/mp4';
  }
  return 'audio/webm';
}

async function saveMediaDoc(
  user: AppUser,
  kind: 'image' | 'audio' | 'video',
  mimeType: string,
  dataUrl: string,
): Promise<string> {
  if (!ALLOWED_DATA_URL_RE.test(dataUrl) || dataUrl.length > MAX_INLINE_DATA_URL_LEN) {
    throw new MediaTooLargeError('Media file exceeds inline upload limit');
  }
  const mediaId = generateSafeId(`m_${kind}`);
  const path = `media/${mediaId}`;
  try {
    await setDoc(doc(db, 'media', mediaId), {
      ownerId: user.uid,
      kind,
      mimeType,
      dataUrl,
      createdAt: serverTimestamp(),
    });
    mediaCache.set(mediaId, dataUrl);
    return `${MEDIA_PREFIX}${mediaId}`;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function uploadImageFile(
  user: AppUser,
  file: File,
  maxDim = 1080,
): Promise<string> {
  const { dataUrl, mimeType } = await compressImageToDataUrl(file, maxDim);
  return saveMediaDoc(user, 'image', mimeType, dataUrl);
}

export async function uploadAudioBlob(user: AppUser, blob: Blob): Promise<string> {
  const mimeType = normalizeAudioMime(blob.type);
  const dataUrl = await blobToBase64DataUrl(blob, mimeType);
  if (dataUrl.length > MAX_INLINE_DATA_URL_LEN) {
    throw new MediaTooLargeError('Voice recording is too long');
  }
  return saveMediaDoc(user, 'audio', mimeType, dataUrl);
}

/**
 * Uploads ANY video file (small or large up to 120 MB) directly to Firestore:
 * - Small clips (<= 620 KB): single inline media doc for instant load.
 * - Large/long videos: sliced into 520 KB binary chunks under /media/{id}/chunks/{idx}
 *   with live progress callback (0..100).
 */
export async function uploadVideoFile(
  user: AppUser,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string> {
  if (!isLikelyVideoFile(file)) {
    throw new InvalidMediaTypeError('Unsupported video format');
  }
  if (file.size <= 0) {
    throw new InvalidMediaTypeError('Video file is empty');
  }
  if (file.size > MAX_VIDEO_FILE_BYTES) {
    throw new MediaTooLargeError('Video file exceeds 120 MB direct upload limit');
  }

  const mimeType = normalizeVideoMime(file);

  // Fast inline path for tiny clips
  if (file.size <= MAX_INLINE_VIDEO_BYTES) {
    onProgress?.(25);
    const dataUrl = await blobToBase64DataUrl(file, mimeType);
    const ref = await saveMediaDoc(user, 'video', mimeType, dataUrl);
    onProgress?.(100);
    return ref;
  }

  // Chunked upload path for large / long videos
  const mediaId = generateSafeId('m_video');
  const chunkCount = Math.ceil(file.size / VIDEO_CHUNK_BYTES);
  const manifestPath = `media/${mediaId}`;

  let uploadedCount = 0;
  onProgress?.(2);

  try {
    // 1) Upload all chunks in parallel batches of 3
    const batchSize = 3;
    for (let start = 0; start < chunkCount; start += batchSize) {
      const end = Math.min(chunkCount, start + batchSize);
      const batchTasks: Array<Promise<void>> = [];

      for (let idx = start; idx < end; idx++) {
        batchTasks.push(
          (async () => {
            const byteStart = idx * VIDEO_CHUNK_BYTES;
            const byteEnd = Math.min(file.size, byteStart + VIDEO_CHUNK_BYTES);
            const slice = file.slice(byteStart, byteEnd);
            const buffer = await slice.arrayBuffer();
            const dataBase64 = arrayBufferToBase64(buffer);

            await setDoc(doc(db, 'media', mediaId, 'chunks', String(idx)), {
              ownerId: user.uid,
              index: idx,
              dataBase64,
              createdAt: serverTimestamp(),
            });

            uploadedCount += 1;
            const pct = Math.min(96, Math.round((uploadedCount / chunkCount) * 94) + 2);
            onProgress?.(pct);
          })(),
        );
      }

      await Promise.all(batchTasks);
    }

    // 2) Write manifest document ONLY after every chunk succeeded
    await setDoc(doc(db, 'media', mediaId), {
      ownerId: user.uid,
      kind: 'video',
      mimeType,
      chunkCount,
      totalBytes: file.size,
      createdAt: serverTimestamp(),
    });

    // Cache instant local object URL for immediate preview by the uploader
    const previewUrl = URL.createObjectURL(file);
    mediaCache.set(mediaId, previewUrl);
    onProgress?.(100);
    return `${MEDIA_PREFIX}${mediaId}`;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, manifestPath);
  }
}

export async function uploadSmallVideoFile(user: AppUser, file: File): Promise<string> {
  return uploadVideoFile(user, file);
}
