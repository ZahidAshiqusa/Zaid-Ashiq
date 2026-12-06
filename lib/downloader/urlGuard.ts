import dns from 'node:dns/promises';
import net from 'node:net';

export type DownloadMediaType = 'video' | 'audio' | 'thumbnail';

export type DownloadQualityPreset =
  | 'best'
  | '1080p'
  | '720p'
  | '480p'
  | '360p'
  | 'mp3'
  | 'm4a'
  | 'wav'
  | 'maxres'
  | 'hd'
  | 'sd';

export const ALLOWED_MEDIA_TYPES: readonly DownloadMediaType[] = [
  'video',
  'audio',
  'thumbnail',
];

export const ALLOWED_VIDEO_QUALITIES: readonly DownloadQualityPreset[] = [
  'best',
  '1080p',
  '720p',
  '480p',
  '360p',
];

export const ALLOWED_AUDIO_QUALITIES: readonly DownloadQualityPreset[] = [
  'mp3',
  'm4a',
  'wav',
];

export const ALLOWED_THUMBNAIL_QUALITIES: readonly DownloadQualityPreset[] = [
  'maxres',
  'hd',
  'sd',
  'best',
];

export const ALL_ALLOWED_QUALITIES: readonly DownloadQualityPreset[] = [
  ...ALLOWED_VIDEO_QUALITIES,
  ...ALLOWED_AUDIO_QUALITIES,
  ...ALLOWED_THUMBNAIL_QUALITIES,
];

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata.goog',
  'metadata',
  'instance-data',
]);

const DIRECT_MEDIA_EXTENSIONS = new Set([
  '.mp4',
  '.webm',
  '.mkv',
  '.mov',
  '.m4v',
  '.mp3',
  '.m4a',
  '.wav',
  '.ogg',
  '.flac',
  '.aac',
  '.pdf',
  '.zip',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
]);

export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, '');
  const version = net.isIP(ip);
  if (version === 4) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  if (version === 6) {
    if (ip === '::' || ip === '::1') return true;
    if (ip.startsWith('::ffff:')) {
      return isPrivateOrReservedIp(ip.slice('::ffff:'.length));
    }
    if (ip.startsWith('fc') || ip.startsWith('fd')) return true; // ULA fc00::/7
    if (/^fe[89ab]/.test(ip)) return true; // Link-local fe80::/10
    if (ip.startsWith('ff')) return true; // Multicast
    return false;
  }

  return false;
}

export function validateUrlSyntax(rawUrl: unknown): {
  ok: true;
  url: URL;
  normalizedUrl: string;
} | {
  ok: false;
  error: string;
} {
  if (typeof rawUrl !== 'string') {
    return { ok: false, error: 'Please enter a valid URL.' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please paste a media link first.' };
  }
  if (trimmed.length > 2048) {
    return { ok: false, error: 'URL is too long (maximum 2048 characters).' };
  }
  if (trimmed.startsWith('-')) {
    return { ok: false, error: 'Invalid URL format.' };
  }
  if (/[\r\n\0]/.test(trimmed)) {
    return { ok: false, error: 'URL contains illegal control characters.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Invalid URL. Include https:// or http://.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Only http:// and https:// URLs are supported.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs containing embedded credentials are not allowed.' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.localhost')
  ) {
    return { ok: false, error: 'Private or local network hosts are not allowed.' };
  }

  const unbracketed = hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(unbracketed) && isPrivateOrReservedIp(unbracketed)) {
    return { ok: false, error: 'Private or reserved IP addresses are not allowed.' };
  }

  return {
    ok: true,
    url: parsed,
    normalizedUrl: parsed.toString(),
  };
}

export async function validateSafePublicUrl(rawUrl: unknown): Promise<
  | { ok: true; url: URL; normalizedUrl: string }
  | { ok: false; error: string }
> {
  const syntax = validateUrlSyntax(rawUrl);
  if (!syntax.ok) return syntax;

  const hostname = syntax.url.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      return { ok: false, error: 'Private or reserved IP addresses are not allowed.' };
    }
    return syntax;
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records || records.length === 0) {
      return { ok: false, error: 'Could not resolve target hostname.' };
    }
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        return {
          ok: false,
          error: 'Target hostname resolves to a private or reserved network address.',
        };
      }
    }
  } catch {
    return { ok: false, error: 'Could not resolve target hostname.' };
  }

  return syntax;
}

export function detectPlatform(url: URL): {
  platform: string;
  isYouTube: boolean;
  isDirectFile: boolean;
  directExtension: string | null;
} {
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const pathname = url.pathname.toLowerCase();

  const lastDot = pathname.lastIndexOf('.');
  const ext = lastDot >= 0 ? pathname.slice(lastDot) : '';
  const isDirectFile = DIRECT_MEDIA_EXTENSIONS.has(ext);

  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtu.be'
  ) {
    return { platform: 'YouTube', isYouTube: true, isDirectFile: false, directExtension: null };
  }
  if (host === 'vimeo.com' || host.endsWith('.vimeo.com')) {
    return { platform: 'Vimeo', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    return { platform: 'TikTok', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (host === 'instagram.com' || host.endsWith('.instagram.com')) {
    return { platform: 'Instagram', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (host === 'x.com' || host === 'twitter.com' || host.endsWith('.twitter.com')) {
    return { platform: 'X / Twitter', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (host === 'facebook.com' || host === 'fb.watch' || host.endsWith('.facebook.com')) {
    return { platform: 'Facebook', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (host === 'soundcloud.com' || host.endsWith('.soundcloud.com')) {
    return { platform: 'SoundCloud', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (host === 'dailymotion.com' || host === 'dai.ly') {
    return { platform: 'Dailymotion', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (host === 'reddit.com' || host.endsWith('.reddit.com') || host === 'v.redd.it') {
    return { platform: 'Reddit', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (host === 'twitch.tv' || host.endsWith('.twitch.tv')) {
    return { platform: 'Twitch', isYouTube: false, isDirectFile: false, directExtension: null };
  }
  if (isDirectFile) {
    return {
      platform: 'Direct Media',
      isYouTube: false,
      isDirectFile: true,
      directExtension: ext,
    };
  }
  return { platform: 'Web Media', isYouTube: false, isDirectFile: false, directExtension: null };
}

export function extractYouTubeVideoId(url: URL): string | null {
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtu.be') {
    const id = url.pathname.replace(/^\/+/, '').split('/')[0];
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  }
  if (host.endsWith('youtube.com')) {
    const v = url.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const match = url.pathname.match(/^\/(?:shorts|embed|live)\/([a-zA-Z0-9_-]{11})/);
    if (match) return match[1];
  }
  return null;
}

export function sanitizeDownloadFilename(raw: string, ext: string): string {
  const cleanBase = raw
    .replace(/[/\\:*?"<>|\r\n\0]/g, ' ')
    .replace(/\.\.+/g, '.')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
  const safeBase = cleanBase || 'media-download';
  const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'mp4';
  return `${safeBase}.${cleanExt}`;
}

export function validateDownloadOptions(
  mediaType: unknown,
  quality: unknown,
): { ok: true; mediaType: DownloadMediaType; quality: DownloadQualityPreset } | { ok: false; error: string } {
  if (
    typeof mediaType !== 'string' ||
    !ALLOWED_MEDIA_TYPES.includes(mediaType as DownloadMediaType)
  ) {
    return { ok: false, error: 'Download type must be "video", "audio", or "thumbnail".' };
  }
  const typedMedia = mediaType as DownloadMediaType;
  const allowedQualities =
    typedMedia === 'audio'
      ? ALLOWED_AUDIO_QUALITIES
      : typedMedia === 'thumbnail'
        ? ALLOWED_THUMBNAIL_QUALITIES
        : ALLOWED_VIDEO_QUALITIES;
  if (
    typeof quality !== 'string' ||
    !allowedQualities.includes(quality as DownloadQualityPreset)
  ) {
    return {
      ok: false,
      error: `Invalid quality preset for ${typedMedia}.`,
    };
  }
  return {
    ok: true,
    mediaType: typedMedia,
    quality: quality as DownloadQualityPreset,
  };
}
