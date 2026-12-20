import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Mic, Plus, Send, Square, X } from 'lucide-react';
import type { Dictionary } from '../lib/i18n';
import { isAcceptablyImageFile } from '../lib/mediaService';
import { formatDuration, LIMITS } from '../lib/validation';
import type { Locale } from '../types';

export interface UnifiedComposePayload {
  text: string;
  imageFile: File | null;
  audioBlob: Blob | null;
  audioDurationSec: number;
}

interface GlassCommentBoxProps {
  value: string;
  onChange: (val: string) => void;
  onSend: (payload: UnifiedComposePayload) => Promise<void>;
  submitting: boolean;
  locale: Locale;
  t: Dictionary;
  maxLength?: number;
  placeholder?: string;
  replyingToName?: string;
  onCancelReply?: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
  compact?: boolean;
}

const QUICK_NOTES_KM = [
  'អរគុណសម្រាប់ការចែករំលែកមេរៀនដ៏ល្អនេះ!',
  'សូមសួរសំណួរមួយបន្ថែមទៀត...',
  'អត្ថបទនេះមានប្រយោជន៍ខ្លាំងណាស់!',
];

const QUICK_NOTES_EN = [
  'Thank you for sharing this great lesson!',
  'I have a follow-up question about this...',
  'Very helpful and clearly explained!',
];

export function GlassCommentBox({
  value,
  onChange,
  onSend,
  submitting,
  locale,
  t,
  maxLength = LIMITS.commentText,
  placeholder,
  replyingToName,
  onCancelReply,
  onNotify,
  compact = false,
}: GlassCommentBoxProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  const [showQuick, setShowQuick] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState('');
  const [audioDurationSec, setAudioDurationSec] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const quickNotes = locale === 'km' ? QUICK_NOTES_KM : QUICK_NOTES_EN;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearImage = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(null);
    setImagePreviewUrl('');
  };

  const clearAudio = () => {
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioBlob(null);
    setAudioPreviewUrl('');
    setAudioDurationSec(0);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isAcceptablyImageFile(file)) {
      onNotify(t.errInvalidImageUrl, true);
      return;
    }
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify(t.voiceUnsupported, true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m));
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime, audioBitsPerSecond: 32000 })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setRecordSeconds(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        const elapsedSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400) {
          onNotify(t.voiceTooShort, true);
          return;
        }
        if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
        setAudioBlob(blob);
        setAudioPreviewUrl(URL.createObjectURL(blob));
        setAudioDurationSec(Math.min(LIMITS.audioMaxSec, elapsedSec));
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);

      timerRef.current = window.setInterval(() => {
        const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setRecordSeconds(secs);
        if (secs >= LIMITS.audioMaxSec) {
          stopRecording();
        }
      }, 250);
    } catch {
      onNotify(t.voiceUnsupported, true);
    }
  };

  const canSend =
    !submitting &&
    !recording &&
    (value.trim().length > 0 || Boolean(imageFile) || Boolean(audioBlob));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    await onSend({
      text: value,
      imageFile,
      audioBlob,
      audioDurationSec,
    });
    clearImage();
    clearAudio();
    setShowQuick(false);
  };

  return (
    <div className={compact ? '' : 'mb-10'}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.svg,.png,.jpg,.jpeg,.jfif,.webp,.gif,.heic,.heif,.avif,.bmp,.ico,.tiff,.tif"
        onChange={handleImagePick}
        className="hidden"
      />

      {/* Replying-to Indicator */}
      {replyingToName && (
        <div className="mb-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-between gap-2 text-xs text-blue-900">
          <span className="truncate">
            {t.replyingTo} <strong className="font-bold">{replyingToName}</strong>
          </span>
          {onCancelReply && (
            <button
              type="button"
              onClick={onCancelReply}
              aria-label={t.cancel}
              className="p-0.5 rounded-full hover:bg-blue-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={`relative glass-composer overflow-hidden ${
          compact ? 'rounded-2xl p-1.5' : 'rounded-[24px] sm:rounded-[28px] p-1.5 sm:p-2'
        }`}
      >
        {/* Subtle crystalline frost accent lines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 96"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
        >
          <path
            d="M0 64 Q48 56 96 74 M520 0 Q548 32 595 24 M540 0 L578 52 M560 0 L520 44 M22 0 L48 32 M310 12 Q335 42 355 96"
            stroke="rgba(224,242,254,0.45)"
            strokeWidth="0.9"
            fill="none"
          />
          <circle cx="48" cy="24" r="1.4" fill="rgba(240,249,255,0.7)" />
          <circle cx="332" cy="18" r="1.2" fill="rgba(240,249,255,0.6)" />
          <circle cx="390" cy="48" r="1.8" fill="rgba(186,230,253,0.55)" />
          <circle cx="445" cy="22" r="1.1" fill="rgba(240,249,255,0.65)" />
          <circle cx="515" cy="36" r="1.4" fill="rgba(224,242,254,0.5)" />
        </svg>

        {/* Attached Photo + Voice Preview Row (Sent TOGETHER with text in ONE message!) */}
        {(imagePreviewUrl || audioPreviewUrl || recording) && (
          <div className="relative z-10 mb-2 px-1.5 pt-1 flex flex-wrap items-center gap-2">
            {imagePreviewUrl && (
              <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-cyan-100/50 shadow-md shrink-0">
                <img
                  src={imagePreviewUrl}
                  alt="Attached preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label={t.delete}
                  className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-slate-950/75 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {recording && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/30 border border-rose-300/60 text-white text-xs font-semibold tabular-nums">
                <span className="w-2 h-2 rounded-full bg-rose-300 animate-pulse" />
                <span>
                  {t.voiceRecordingLabel} {formatDuration(recordSeconds)} / {formatDuration(LIMITS.audioMaxSec)}
                </span>
              </div>
            )}

            {audioPreviewUrl && !recording && (
              <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white/15 border border-cyan-100/40 text-white text-xs">
                <audio src={audioPreviewUrl} controls className="h-7 w-40 sm:w-44" />
                <button
                  type="button"
                  onClick={clearAudio}
                  aria-label={t.delete}
                  className="w-6 h-6 rounded-full bg-slate-950/50 hover:bg-slate-950/80 text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="relative z-10 flex items-center gap-1">
          {/* Left frosted + quick insert button */}
          <button
            type="button"
            onClick={() => setShowQuick((prev) => !prev)}
            title={t.quickReactions}
            aria-label={t.quickReactions}
            aria-expanded={showQuick}
            className={`${compact ? 'w-7 h-7' : 'w-8 h-8 sm:w-9 sm:h-9'} rounded-full shrink-0 flex items-center justify-center bg-white/10 hover:bg-white/20 border border-cyan-100/35 text-cyan-50 transition-all cursor-pointer`}
          >
            <Plus
              className={`w-3.5 h-3.5 transition-transform duration-200 ${showQuick ? 'rotate-45' : ''}`}
              aria-hidden="true"
            />
          </button>

          {/* Attach Phone Photo */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={t.attachPhotoLabel}
            aria-label={t.attachPhotoLabel}
            className={`${compact ? 'w-7 h-7' : 'w-8 h-8 sm:w-9 sm:h-9'} rounded-full shrink-0 flex items-center justify-center bg-white/10 hover:bg-white/20 border border-cyan-100/30 text-cyan-50 transition-all cursor-pointer`}
          >
            <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {/* Rounded glass text input */}
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            maxLength={maxLength}
            placeholder={placeholder || t.commentPlaceholder}
            aria-label={placeholder || t.commentPlaceholder}
            className={`flex-1 min-w-0 bg-transparent border-0 text-white placeholder:text-cyan-100/65 focus:outline-none px-1.5 ${
              compact ? 'text-[13px] py-1.5 placeholder:text-[11px]' : 'text-sm py-1.5 placeholder:text-xs'
            }`}
          />

          {/* Real Voice Message Recorder orb */}
          <button
            type="button"
            onClick={recording ? stopRecording : startRecording}
            title={recording ? t.voiceRecordStop : t.voiceRecordStart}
            aria-label={recording ? t.voiceRecordStop : t.voiceRecordStart}
            className={`${compact ? 'w-7 h-7' : 'w-8 h-8 sm:w-9 sm:h-9'} rounded-full shrink-0 flex items-center justify-center border transition-all cursor-pointer ${
              recording
                ? 'bg-rose-500/80 border-rose-200 text-white shadow-[0_0_16px_rgba(244,63,94,0.85)]'
                : 'bg-white/10 hover:bg-white/20 border-cyan-100/30 text-cyan-50'
            }`}
          >
            {recording ? (
              <Square className="w-3 h-3 fill-current" aria-hidden="true" />
            ) : (
              <Mic className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {/* Luminous circular Send orb (sends text + photo + voice together!) */}
          <button
            type="submit"
            disabled={!canSend}
            title={t.postComment}
            aria-label={t.postComment}
            className={`glass-send-orb ${compact ? 'w-8 h-8' : 'w-9 h-9 sm:w-10 sm:h-10'} rounded-full shrink-0 flex items-center justify-center disabled:opacity-45 cursor-pointer`}
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-3.5 h-3.5 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Expandable quick study phrases inside the frosted capsule */}
        {showQuick && (
          <div className="relative z-10 mt-2.5 pt-2.5 border-t border-cyan-100/20 flex flex-wrap gap-1.5 px-1">
            {quickNotes.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => {
                  onChange(phrase);
                  setShowQuick(false);
                }}
                className="px-3 py-1.5 rounded-full text-[11px] text-cyan-50 bg-white/10 hover:bg-white/22 border border-cyan-100/25 transition-colors cursor-pointer"
              >
                {phrase}
              </button>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
