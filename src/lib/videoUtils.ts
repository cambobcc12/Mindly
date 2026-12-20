export type ParsedVideo =
  | { kind: 'youtube'; embedUrl: string }
  | { kind: 'vimeo'; embedUrl: string }
  | { kind: 'direct'; srcUrl: string }
  | { kind: 'link'; href: string };

const SAFE_YT_ID = /^[a-zA-Z0-9_-]{6,20}$/;
const SAFE_VIMEO_ID = /^\d{4,16}$/;

export function parseSafeVideoUrl(rawUrl: string): ParsedVideo | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube watch, short, shorts, embed
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const vParam = parsed.searchParams.get('v');
    if (vParam && SAFE_YT_ID.test(vParam)) {
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${vParam}?rel=0`,
      };
    }
    const shortsMatch = parsed.pathname.match(/^\/(?:shorts|embed|live)\/([a-zA-Z0-9_-]{6,20})/);
    if (shortsMatch && SAFE_YT_ID.test(shortsMatch[1])) {
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${shortsMatch[1]}?rel=0`,
      };
    }
  }

  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\//, '').split('/')[0];
    if (id && SAFE_YT_ID.test(id)) {
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
      };
    }
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = parsed.pathname.match(/(?:\/video)?\/(\d{4,16})/);
    if (match && SAFE_VIMEO_ID.test(match[1])) {
      return {
        kind: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${match[1]}`,
      };
    }
  }

  // Direct MP4 / WebM / MOV
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(parsed.pathname + parsed.search)) {
    return {
      kind: 'direct',
      srcUrl: parsed.toString(),
    };
  }

  return {
    kind: 'link',
    href: parsed.toString(),
  };
}
