import {
  AtSign,
  Facebook,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  MessageCircle,
  Music2,
  Send,
  Youtube,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { normalizeSocialUrl } from '../lib/validation';

interface SocialPlatform {
  name: string;
  Icon: LucideIcon;
  color: string;
}

export function getSocialPlatform(rawUrl: string): SocialPlatform {
  const normalized = normalizeSocialUrl(rawUrl);
  let hostname = '';
  try {
    hostname = normalized ? new URL(normalized).hostname.replace(/^www\./, '') : '';
  } catch {
    // Display generic link styling for incomplete input.
  }

  if (hostname === 'tiktok.com' || hostname.endsWith('.tiktok.com')) {
    return { name: 'TikTok', Icon: Music2, color: 'text-slate-950' };
  }
  if (hostname === 'instagram.com' || hostname.endsWith('.instagram.com')) {
    return { name: 'Instagram', Icon: Instagram, color: 'text-fuchsia-600' };
  }
  if (['facebook.com', 'fb.com'].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) {
    return { name: 'Facebook', Icon: Facebook, color: 'text-blue-600' };
  }
  if (['youtube.com', 'youtu.be'].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) {
    return { name: 'YouTube', Icon: Youtube, color: 'text-red-600' };
  }
  if (['t.me', 'telegram.me'].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) {
    return { name: 'Telegram', Icon: Send, color: 'text-sky-600' };
  }
  if (hostname === 'linkedin.com' || hostname.endsWith('.linkedin.com')) {
    return { name: 'LinkedIn', Icon: Linkedin, color: 'text-blue-700' };
  }
  if (['x.com', 'twitter.com'].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) {
    return { name: 'X', Icon: AtSign, color: 'text-slate-950' };
  }
  if (['wa.me', 'whatsapp.com'].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) {
    return { name: 'WhatsApp', Icon: MessageCircle, color: 'text-emerald-600' };
  }
  if (hostname) return { name: 'Website', Icon: Globe, color: 'text-sky-700' };
  return { name: 'Link', Icon: Link2, color: 'text-slate-600' };
}

export function SocialLinkBadges({ links }: { links: string[] }) {
  const safeLinks = links
    .map((link) => normalizeSocialUrl(link))
    .filter((link): link is string => Boolean(link));
  if (safeLinks.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2" aria-label="Social media links">
      {safeLinks.map((url) => {
        const { name, Icon, color } = getSocialPlatform(url);
        return (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--color-line)] bg-white text-xs font-semibold text-[var(--color-ink)] hover:border-sky-300 hover:bg-sky-50 transition-colors"
          >
            <Icon className={`w-3.5 h-3.5 ${color}`} aria-hidden="true" />
            <span>{name}</span>
          </a>
        );
      })}
    </div>
  );
}