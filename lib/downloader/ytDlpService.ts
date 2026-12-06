import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  detectPlatform,
  extractYouTubeVideoId,
  sanitizeDownloadFilename,
  validateSafePublicUrl,
  type DownloadMediaType,
  type DownloadQualityPreset,
} from './urlGuard';

const execFileAsync = promisify(execFile);

const MAX_FILE_BYTES = 250 * 1024 * 1024; // 250 MB hard cap
const LOCAL_YTDLP_PATH = path.resolve(process.cwd(), '.data', 'bin', 'yt-dlp');
const YTDLP_RELEASE_URL =
  'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp';

export interface QualityOptionInfo {
  id: DownloadQualityPreset;
  label: string;
  detail: string;
}

export interface ThumbnailVariantInfo {
  id: DownloadQualityPreset;
  label: string;
  detail: string;
  url: string;
}

export interface InspectedMediaInfo {
  url: string;
  platform: string;
  title: string;
  channelName: string;
  viewsDisplay: string;
  viewCount: number | null;
  uploadDateDisplay: string;
  durationDisplay: string;
  durationSeconds: number | null;
  thumbnailUrl: string | null;
  thumbnails: ThumbnailVariantInfo[];
  fileSizeDisplay: string | null;
  isDirectFile: boolean;
  directExtension: string | null;
  videoQualities: QualityOptionInfo[];
  audioQualities: QualityOptionInfo[];
  thumbnailQualities: QualityOptionInfo[];
  sourceEngine: 'yt-dlp' | 'youtube-web' | 'direct-http' | 'opengraph';
  downloadNote: string | null;
}

export const DEFAULT_VIDEO_QUALITIES: QualityOptionInfo[] = [
  { id: 'best', label: 'Best Available', detail: 'Highest compatible resolution (MP4/WebM)' },
  { id: '1080p', label: '1080p Full HD', detail: 'Up to 1920x1080 video + audio' },
  { id: '720p', label: '720p HD', detail: 'Up to 1280x720 crisp playback' },
  { id: '480p', label: '480p Standard', detail: 'Balanced file size' },
  { id: '360p', label: '360p Compact', detail: 'Fast mobile download' },
];

export const DEFAULT_AUDIO_QUALITIES: QualityOptionInfo[] = [
  { id: 'mp3', label: 'MP3 Audio', detail: 'Universal 192–320 kbps MP3' },
  { id: 'm4a', label: 'M4A Audio', detail: 'High-efficiency AAC audio' },
  { id: 'wav', label: 'WAV Audio', detail: 'Uncompressed PCM audio' },
];

export function formatNumberCompact(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatUploadDateYyyymmdd(raw: string | null | undefined): string {
  if (!raw) return 'Unknown';
  const trimmed = raw.trim();
  if (/^\d{8}$/.test(trimmed)) {
    const year = Number(trimmed.slice(0, 4));
    const month = Number(trimmed.slice(4, 6)) - 1;
    const day = Number(trimmed.slice(6, 8));
    const date = new Date(Date.UTC(year, month, day));
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
  return trimmed;
}

export function formatDurationSeconds(sec: number | null | undefined): string {
  if (typeof sec !== 'number' || !Number.isFinite(sec) || sec <= 0) {
    return '—';
  }
  const total = Math.round(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatFileBytes(bytes: number | null | undefined): string | null {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) {
    return null;
  }
  if (bytes >= 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} B`;
}

async function buildYouTubeThumbnailVariants(videoId: string): Promise<{
  primaryUrl: string;
  variants: ThumbnailVariantInfo[];
}> {
  const maxResUrl = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
  const hqUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const mqUrl = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

  let maxResExists = false;
  try {
    const check = await fetch(maxResUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(3500),
    });
    maxResExists = check.ok;
  } catch {
    maxResExists = false;
  }

  const variants: ThumbnailVariantInfo[] = [];
  if (maxResExists) {
    variants.push({
      id: 'maxres',
      label: 'Max Resolution HD',
      detail: '1280 × 720 High-Definition JPG',
      url: maxResUrl,
    });
  }
  variants.push(
    {
      id: 'hd',
      label: 'High Quality (HQ)',
      detail: '480 × 360 Standard JPG',
      url: hqUrl,
    },
    {
      id: 'sd',
      label: 'Medium Quality (MQ)',
      detail: '320 × 180 Compact JPG',
      url: mqUrl,
    },
  );

  return {
    primaryUrl: maxResExists ? maxResUrl : hqUrl,
    variants,
  };
}

function buildGenericThumbnailVariants(
  rawPrimary: string | null | undefined,
  rawList?: { url?: string; width?: number; height?: number }[],
): {
  primaryUrl: string | null;
  variants: ThumbnailVariantInfo[];
} {
  const validCandidates: { url: string; width: number; height: number }[] = [];
  for (const item of rawList ?? []) {
    if (
      item?.url &&
      (item.url.startsWith('https://') || item.url.startsWith('http://'))
    ) {
      validCandidates.push({
        url: item.url,
        width: item.width || 0,
        height: item.height || 0,
      });
    }
  }

  validCandidates.sort((a, b) => b.width * b.height - a.width * a.height);

  const primary =
    (rawPrimary && (rawPrimary.startsWith('https://') || rawPrimary.startsWith('http://'))
      ? rawPrimary
      : null) ||
    validCandidates[0]?.url ||
    null;

  if (!primary) {
    return { primaryUrl: null, variants: [] };
  }

  const variants: ThumbnailVariantInfo[] = [
    {
      id: 'maxres',
      label: 'Best Available Thumbnail',
      detail:
        validCandidates[0]?.width && validCandidates[0]?.height
          ? `${validCandidates[0].width} × ${validCandidates[0].height} Original Cover`
          : 'Original Full-Resolution Thumbnail',
      url: primary,
    },
  ];

  const mediumCandidate = validCandidates.find(
    (c) => c.url !== primary && c.width >= 300 && c.width <= 720,
  );
  if (mediumCandidate) {
    variants.push({
      id: 'hd',
      label: 'Standard Preview',
      detail: `${mediumCandidate.width} × ${mediumCandidate.height} Preview`,
      url: mediumCandidate.url,
    });
  }

  return {
    primaryUrl: primary,
    variants,
  };
}

async function resolveYtDlpBinary(): Promise<string> {
  try {
    await fs.access(LOCAL_YTDLP_PATH, fs.constants.X_OK);
    return LOCAL_YTDLP_PATH;
  } catch {
    // Check system PATH
  }

  try {
    await execFileAsync('yt-dlp', ['--version'], { timeout: 5000 });
    return 'yt-dlp';
  } catch {
    // Auto-bootstrap official release into .data/bin/yt-dlp
  }

  await fs.mkdir(path.dirname(LOCAL_YTDLP_PATH), { recursive: true });
  const res = await fetch(YTDLP_RELEASE_URL, {
    headers: { 'User-Agent': 'ZaidStudio-Downloader/1.0' },
  });
  if (!res.ok) {
    throw new Error('Could not initialize yt-dlp binary on server.');
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(LOCAL_YTDLP_PATH, buf);
  await fs.chmod(LOCAL_YTDLP_PATH, 0o755);
  return LOCAL_YTDLP_PATH;
}

function buildOptionalServerEnvArgs(): string[] {
  const args: string[] = [];
  const cookiesPath = process.env.YTDLP_COOKIES_PATH?.trim();
  if (cookiesPath) {
    args.push('--cookies', cookiesPath);
  }
  const proxyUrl = process.env.YTDLP_PROXY?.trim();
  if (
    proxyUrl &&
    (proxyUrl.startsWith('http://') ||
      proxyUrl.startsWith('https://') ||
      proxyUrl.startsWith('socks5://'))
  ) {
    args.push('--proxy', proxyUrl);
  }
  return args;
}

async function inspectDirectMediaUrl(url: URL, ext: string): Promise<InspectedMediaInfo> {
  const res = await fetch(url.toString(), {
    method: 'HEAD',
    redirect: 'follow',
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    throw new Error(`Remote file returned HTTP ${res.status}.`);
  }

  if (res.url && res.url !== url.toString()) {
    const finalCheck = await validateSafePublicUrl(res.url);
    if (!finalCheck.ok) {
      throw new Error('Redirected media target was blocked by security policy.');
    }
  }

  const contentLengthHeader = res.headers.get('content-length');
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : null;
  if (contentLength && contentLength > MAX_FILE_BYTES) {
    throw new Error('Remote file exceeds the 250 MB download size limit.');
  }

  const rawName = decodeURIComponent(
    url.pathname.split('/').filter(Boolean).pop() || `media${ext}`,
  );
  const lastModified = res.headers.get('last-modified');
  const formattedDate = lastModified
    ? new Date(lastModified).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Direct File';

  const isAudioExt = ['.mp3', '.m4a', '.wav', '.ogg', '.flac', '.aac'].includes(ext);
  const isImageExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext);
  const directThumbUrl = isImageExt ? url.toString() : null;
  const directThumbVariants: ThumbnailVariantInfo[] = directThumbUrl
    ? [
        {
          id: 'maxres',
          label: 'Original Image',
          detail: `Direct ${ext.toUpperCase()} image file`,
          url: directThumbUrl,
        },
      ]
    : [];

  return {
    url: url.toString(),
    platform: 'Direct Media',
    title: rawName,
    channelName: url.hostname,
    viewsDisplay: 'Direct Link',
    viewCount: null,
    uploadDateDisplay: formattedDate,
    durationDisplay: '—',
    durationSeconds: null,
    thumbnailUrl: directThumbUrl,
    thumbnails: directThumbVariants,
    fileSizeDisplay: formatFileBytes(contentLength),
    isDirectFile: true,
    directExtension: ext.replace(/^\./, ''),
    videoQualities: isAudioExt
      ? []
      : [{ id: 'best', label: 'Original File', detail: `Direct ${ext.toUpperCase()} stream` }],
    audioQualities: isAudioExt
      ? [{ id: 'mp3', label: 'Original Audio', detail: `Direct ${ext.toUpperCase()} file` }]
      : DEFAULT_AUDIO_QUALITIES,
    thumbnailQualities: directThumbVariants.map(({ id, label, detail }) => ({
      id,
      label,
      detail,
    })),
    sourceEngine: 'direct-http',
    downloadNote: null,
  };
}

async function inspectYouTubeWebFallback(url: URL): Promise<InspectedMediaInfo> {
  const videoId = extractYouTubeVideoId(url);
  if (!videoId) {
    throw new Error('Could not extract a valid YouTube video ID from this URL.');
  }
  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;

  const [oembedRes, htmlRes, ytThumbs] = await Promise.all([
    fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`,
      {
        headers: { 'Accept-Language': 'en-US,en;q=0.9' },
        signal: AbortSignal.timeout(10000),
      },
    ),
    fetch(canonicalUrl, {
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(12000),
    }),
    buildYouTubeThumbnailVariants(videoId),
  ]);

  let title = 'YouTube Video';
  let channelName = 'Unknown Channel';
  let thumbnailUrl: string | null = ytThumbs.primaryUrl;

  if (oembedRes.ok) {
    const oembed = (await oembedRes.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
    if (oembed.title) title = oembed.title;
    if (oembed.author_name) channelName = oembed.author_name;
    if (!thumbnailUrl && oembed.thumbnail_url) thumbnailUrl = oembed.thumbnail_url;
  }

  let viewCount: number | null = null;
  let viewsDisplay = 'Available on YouTube';
  let uploadDateDisplay = 'Unknown';
  let durationSeconds: number | null = null;

  if (htmlRes.ok) {
    const html = await htmlRes.text();

    const exactViewsMatch =
      html.match(/"viewCount":"(\d+)"/) ??
      html.match(/"interactionCount"\s*content="(\d+)"/);
    if (exactViewsMatch) {
      viewCount = Number(exactViewsMatch[1]);
      viewsDisplay = `${formatNumberCompact(viewCount)} views`;
    } else {
      const shortViewsMatch = html.match(/"shortViewCount":\{"simpleText":"([^"]+)"/);
      if (shortViewsMatch) {
        viewsDisplay = shortViewsMatch[1];
      }
    }

    const publishDateMatch =
      html.match(/"publishDate":"(\d{4}-\d{2}-\d{2})"/) ??
      html.match(/"uploadDate":"(\d{4}-\d{2}-\d{2})/) ??
      html.match(/itemprop="datePublished"\s+content="(\d{4}-\d{2}-\d{2})/);
    if (publishDateMatch) {
      const d = new Date(`${publishDateMatch[1]}T00:00:00Z`);
      uploadDateDisplay = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });
    } else {
      const dateTextMatch = html.match(/"dateText":\{"simpleText":"([^"]+)"/);
      if (dateTextMatch) {
        uploadDateDisplay = dateTextMatch[1];
      }
    }

    const lengthMatch = html.match(/"lengthSeconds":"(\d+)"/);
    if (lengthMatch) {
      durationSeconds = Number(lengthMatch[1]);
    } else {
      const isoDur = html.match(
        /itemprop="duration"\s+content="PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?"/,
      );
      if (isoDur) {
        const hrs = Number(isoDur[1] || 0);
        const mins = Number(isoDur[2] || 0);
        const secs = Number(isoDur[3] || 0);
        const total = hrs * 3600 + mins * 60 + secs;
        if (total > 0) durationSeconds = total;
      }
    }
  }

  return {
    url: canonicalUrl,
    platform: 'YouTube',
    title,
    channelName,
    viewsDisplay,
    viewCount,
    uploadDateDisplay,
    durationDisplay: formatDurationSeconds(durationSeconds),
    durationSeconds,
    thumbnailUrl,
    thumbnails: ytThumbs.variants,
    fileSizeDisplay: null,
    isDirectFile: false,
    directExtension: null,
    videoQualities: DEFAULT_VIDEO_QUALITIES,
    audioQualities: DEFAULT_AUDIO_QUALITIES,
    thumbnailQualities: ytThumbs.variants.map(({ id, label, detail }) => ({
      id,
      label,
      detail,
    })),
    sourceEngine: 'youtube-web',
    downloadNote:
      process.env.YTDLP_COOKIES_PATH || process.env.YTDLP_PROXY
        ? null
        : 'Metadata & HD Thumbnails retrieved cleanly. If YouTube blocks stream downloads from this server IP, configure YTDLP_COOKIES_PATH or YTDLP_PROXY on the server.',
  };
}

async function inspectOpenGraphFallback(
  url: URL,
  platformLabel: string,
): Promise<InspectedMediaInfo | null> {
  try {
    const res = await fetch(url.toString(), {
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;

    if (res.url && res.url !== url.toString()) {
      const recheck = await validateSafePublicUrl(res.url);
      if (!recheck.ok) return null;
    }

    const html = await res.text();
    const ogImageMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ??
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i);

    if (!ogImageMatch?.[1]) return null;

    const resolvedThumb = new URL(ogImageMatch[1], url).toString();
    const thumbSafe = await validateSafePublicUrl(resolvedThumb);
    if (!thumbSafe.ok) return null;

    const ogTitleMatch =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const ogSiteMatch = html.match(
      /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i,
    );

    const variants: ThumbnailVariantInfo[] = [
      {
        id: 'maxres',
        label: 'OpenGraph Cover Image',
        detail: 'Original Social / Preview Thumbnail',
        url: thumbSafe.normalizedUrl,
      },
    ];

    return {
      url: url.toString(),
      platform: platformLabel,
      title: ogTitleMatch?.[1]?.trim() || url.hostname,
      channelName: ogSiteMatch?.[1]?.trim() || url.hostname,
      viewsDisplay: 'Web Page',
      viewCount: null,
      uploadDateDisplay: 'Available',
      durationDisplay: '—',
      durationSeconds: null,
      thumbnailUrl: thumbSafe.normalizedUrl,
      thumbnails: variants,
      fileSizeDisplay: null,
      isDirectFile: false,
      directExtension: null,
      videoQualities: [],
      audioQualities: [],
      thumbnailQualities: variants.map(({ id, label, detail }) => ({
        id,
        label,
        detail,
      })),
      sourceEngine: 'opengraph',
      downloadNote:
        'Extracted page preview thumbnail via OpenGraph metadata. Direct video stream was not detected on this URL, but you can download its thumbnail image below.',
    };
  } catch {
    return null;
  }
}

export async function inspectMediaUrl(rawUrl: string): Promise<InspectedMediaInfo> {
  const safe = await validateSafePublicUrl(rawUrl);
  if (!safe.ok) {
    throw new Error(safe.error);
  }

  const detected = detectPlatform(safe.url);
  if (detected.isDirectFile && detected.directExtension) {
    return inspectDirectMediaUrl(safe.url, detected.directExtension);
  }

  const ytDlpBin = await resolveYtDlpBinary();
  const args = [
    '--dump-single-json',
    '--no-warnings',
    '--no-playlist',
    '--no-exec',
    '--socket-timeout',
    '15',
    ...buildOptionalServerEnvArgs(),
    '--',
    safe.normalizedUrl,
  ];

  try {
    const { stdout } = await execFileAsync(ytDlpBin, args, {
      timeout: 25000,
      maxBuffer: 12 * 1024 * 1024,
      shell: false,
    });

    const data = JSON.parse(stdout) as {
      title?: string;
      uploader?: string;
      channel?: string;
      creator?: string;
      view_count?: number;
      upload_date?: string;
      duration?: number;
      thumbnail?: string;
      thumbnails?: { url?: string; width?: number; height?: number }[];
      extractor_key?: string;
      filesize_approx?: number;
      filesize?: number;
      _has_drm?: boolean;
      formats?: { height?: number; vcodec?: string; acodec?: string; has_drm?: boolean }[];
    };

    if (data._has_drm || data.formats?.some((f) => f.has_drm)) {
      throw new Error('DRM-protected media streams cannot be downloaded.');
    }

    const availableHeights = new Set<number>();
    for (const f of data.formats ?? []) {
      if (f.height && f.vcodec && f.vcodec !== 'none') {
        availableHeights.add(f.height);
      }
    }

    const videoQualities: QualityOptionInfo[] = [DEFAULT_VIDEO_QUALITIES[0]];
    const heightMap: [number, QualityOptionInfo][] = [
      [1080, DEFAULT_VIDEO_QUALITIES[1]],
      [720, DEFAULT_VIDEO_QUALITIES[2]],
      [480, DEFAULT_VIDEO_QUALITIES[3]],
      [360, DEFAULT_VIDEO_QUALITIES[4]],
    ];
    for (const [h, info] of heightMap) {
      if (
        availableHeights.size === 0 ||
        Array.from(availableHeights).some((ah) => ah >= h - 40)
      ) {
        videoQualities.push(info);
      }
    }

    const viewsNum = typeof data.view_count === 'number' ? data.view_count : null;
    const platformLabel =
      detected.platform !== 'Web Media'
        ? detected.platform
        : data.extractor_key || 'Web Media';

    const ytId = detected.isYouTube ? extractYouTubeVideoId(safe.url) : null;
    const resolvedThumbs = ytId
      ? await buildYouTubeThumbnailVariants(ytId)
      : buildGenericThumbnailVariants(data.thumbnail, data.thumbnails);

    return {
      url: safe.normalizedUrl,
      platform: platformLabel,
      title: data.title || 'Untitled Media',
      channelName: data.channel || data.uploader || data.creator || safe.url.hostname,
      viewsDisplay:
        viewsNum !== null ? `${formatNumberCompact(viewsNum)} views` : 'Not provided',
      viewCount: viewsNum,
      uploadDateDisplay: formatUploadDateYyyymmdd(data.upload_date),
      durationDisplay: formatDurationSeconds(data.duration),
      durationSeconds: typeof data.duration === 'number' ? data.duration : null,
      thumbnailUrl: resolvedThumbs.primaryUrl,
      thumbnails: resolvedThumbs.variants,
      fileSizeDisplay: formatFileBytes(data.filesize ?? data.filesize_approx),
      isDirectFile: false,
      directExtension: null,
      videoQualities,
      audioQualities: DEFAULT_AUDIO_QUALITIES,
      thumbnailQualities: resolvedThumbs.variants.map(({ id, label, detail }) => ({
        id,
        label,
        detail,
      })),
      sourceEngine: 'yt-dlp',
      downloadNote: null,
    };
  } catch (err) {
    const errMessage = err instanceof Error ? err.message : String(err);
    if (/drm/i.test(errMessage)) {
      throw new Error('DRM-protected media streams cannot be downloaded.');
    }

    if (detected.isYouTube) {
      return inspectYouTubeWebFallback(safe.url);
    }

    const ogFallback = await inspectOpenGraphFallback(safe.url, detected.platform);
    if (ogFallback) {
      return ogFallback;
    }

    throw new Error(
      'Unable to fetch media metadata for this link. Verify the URL is public and supported by yt-dlp.',
    );
  }
}

function mapFormatArgs(
  mediaType: DownloadMediaType,
  quality: DownloadQualityPreset,
): { args: string[]; fallbackExt: string } {
  if (mediaType === 'audio') {
    const audioFormat = quality === 'wav' ? 'wav' : quality === 'm4a' ? 'm4a' : 'mp3';
    return {
      args: ['-x', '--audio-format', audioFormat, '--audio-quality', '0'],
      fallbackExt: audioFormat,
    };
  }

  let selector = 'bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b';
  if (quality === '1080p') {
    selector =
      'bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080][ext=mp4]/bv*[height<=1080]+ba/b[height<=1080]';
  } else if (quality === '720p') {
    selector =
      'bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720][ext=mp4]/bv*[height<=720]+ba/b[height<=720]';
  } else if (quality === '480p') {
    selector =
      'bv*[height<=480][ext=mp4]+ba[ext=m4a]/b[height<=480][ext=mp4]/bv*[height<=480]+ba/b[height<=480]';
  } else if (quality === '360p') {
    selector =
      'bv*[height<=360][ext=mp4]+ba[ext=m4a]/b[height<=360][ext=mp4]/bv*[height<=360]+ba/b[height<=360]';
  }

  return {
    args: ['-f', selector, '--merge-output-format', 'mp4'],
    fallbackExt: 'mp4',
  };
}

async function downloadThumbnailBuffer(params: {
  sourceUrl: URL;
  quality: DownloadQualityPreset;
  explicitThumbnailUrl?: string;
  suggestedTitle?: string;
}): Promise<{
  buffer: Buffer;
  filename: string;
  contentType: string;
}> {
  const ytId = extractYouTubeVideoId(params.sourceUrl);
  const candidateUrls: string[] = [];

  if (ytId) {
    if (params.quality === 'sd') {
      candidateUrls.push(`https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`);
    } else if (params.quality === 'hd') {
      candidateUrls.push(`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`);
    } else {
      candidateUrls.push(
        `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
        `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
      );
    }
  }

  if (params.explicitThumbnailUrl) {
    const safeThumb = await validateSafePublicUrl(params.explicitThumbnailUrl);
    if (safeThumb.ok && !candidateUrls.includes(safeThumb.normalizedUrl)) {
      candidateUrls.push(safeThumb.normalizedUrl);
    }
  }

  if (candidateUrls.length === 0) {
    const inspected = await inspectMediaUrl(params.sourceUrl.toString());
    if (inspected.thumbnailUrl) {
      candidateUrls.push(inspected.thumbnailUrl);
    }
  }

  if (candidateUrls.length === 0) {
    throw new Error('No thumbnail image is available for this URL.');
  }

  for (const target of candidateUrls) {
    const safeCheck = await validateSafePublicUrl(target);
    if (!safeCheck.ok) continue;

    const res = await fetch(safeCheck.normalizedUrl, {
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) continue;

    if (res.url && res.url !== safeCheck.normalizedUrl) {
      const redirectCheck = await validateSafePublicUrl(res.url);
      if (!redirectCheck.ok) continue;
    }

    const ab = await res.arrayBuffer();
    if (ab.byteLength === 0 || ab.byteLength > 25 * 1024 * 1024) continue;

    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const ext = contentType.includes('png')
      ? 'png'
      : contentType.includes('webp')
        ? 'webp'
        : contentType.includes('gif')
          ? 'gif'
          : 'jpg';

    const baseTitle = params.suggestedTitle
      ? `${params.suggestedTitle} - thumbnail`
      : 'media-thumbnail';

    return {
      buffer: Buffer.from(ab),
      filename: sanitizeDownloadFilename(baseTitle, ext),
      contentType,
    };
  }

  throw new Error('Could not download the thumbnail image from the remote server.');
}

export async function downloadMediaBuffer(params: {
  url: string;
  mediaType: DownloadMediaType;
  quality: DownloadQualityPreset;
  suggestedTitle?: string;
  thumbnailUrl?: string;
}): Promise<{
  buffer: Buffer;
  filename: string;
  contentType: string;
}> {
  const safe = await validateSafePublicUrl(params.url);
  if (!safe.ok) {
    throw new Error(safe.error);
  }

  if (params.mediaType === 'thumbnail') {
    return downloadThumbnailBuffer({
      sourceUrl: safe.url,
      quality: params.quality,
      explicitThumbnailUrl: params.thumbnailUrl,
      suggestedTitle: params.suggestedTitle,
    });
  }

  const detected = detectPlatform(safe.url);
  if (detected.isDirectFile && detected.directExtension) {
    const res = await fetch(safe.normalizedUrl, {
      redirect: 'follow',
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) {
      throw new Error(`Direct download failed with HTTP ${res.status}.`);
    }
    if (res.url && res.url !== safe.normalizedUrl) {
      const recheck = await validateSafePublicUrl(res.url);
      if (!recheck.ok) {
        throw new Error('Redirect target blocked by SSRF security policy.');
      }
    }
    const contentLen = Number(res.headers.get('content-length') || '0');
    if (contentLen > MAX_FILE_BYTES) {
      throw new Error('File exceeds the 250 MB maximum download limit.');
    }
    const ab = await res.arrayBuffer();
    if (ab.byteLength > MAX_FILE_BYTES) {
      throw new Error('File exceeds the 250 MB maximum download limit.');
    }
    const ext = detected.directExtension.replace(/^\./, '');
    const rawTitle =
      params.suggestedTitle ||
      decodeURIComponent(safe.url.pathname.split('/').pop() || 'media').replace(
        /\.[^.]+$/,
        '',
      );
    return {
      buffer: Buffer.from(ab),
      filename: sanitizeDownloadFilename(rawTitle, ext),
      contentType: res.headers.get('content-type') || 'application/octet-stream',
    };
  }

  const ytDlpBin = await resolveYtDlpBinary();
  const rootTmp = path.resolve(os.tmpdir(), 'zaid-downloader');
  const jobDir = path.resolve(rootTmp, crypto.randomUUID());
  if (!jobDir.startsWith(rootTmp + path.sep)) {
    throw new Error('Invalid download working directory.');
  }

  await fs.mkdir(jobDir, { recursive: true });
  try {
    const { args: formatArgs, fallbackExt } = mapFormatArgs(
      params.mediaType,
      params.quality,
    );
    const outTemplate = path.join(jobDir, 'media.%(ext)s');

    const ytArgs = [
      '--no-warnings',
      '--no-playlist',
      '--no-exec',
      '--max-filesize',
      '250M',
      '--socket-timeout',
      '20',
      ...buildOptionalServerEnvArgs(),
      ...formatArgs,
      '-o',
      outTemplate,
      '--',
      safe.normalizedUrl,
    ];

    try {
      await execFileAsync(ytDlpBin, ytArgs, {
        timeout: 90000,
        maxBuffer: 4 * 1024 * 1024,
        shell: false,
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      if (/sign in to confirm you're not a bot/i.test(detail)) {
        throw new Error(
          'YouTube requires authentication from this datacenter IP. Set YTDLP_COOKIES_PATH or YTDLP_PROXY on the server to enable direct YouTube stream downloads.',
        );
      }
      if (/drm/i.test(detail)) {
        throw new Error('DRM-protected media streams cannot be downloaded.');
      }
      if (/File is larger than max-filesize/i.test(detail)) {
        throw new Error('Requested media exceeds the 250 MB size limit.');
      }
      throw new Error(
        'Could not download media with the selected quality. Try another quality or verify the link is publicly downloadable.',
      );
    }

    const entries = await fs.readdir(jobDir);
    const mediaFile = entries.find(
      (f) => !f.endsWith('.part') && !f.endsWith('.ytdl'),
    );
    if (!mediaFile) {
      throw new Error('Download completed without producing a media file.');
    }

    const resolvedFile = path.resolve(jobDir, mediaFile);
    if (!resolvedFile.startsWith(jobDir + path.sep)) {
      throw new Error('Blocked unsafe output path.');
    }

    const stat = await fs.stat(resolvedFile);
    if (stat.size > MAX_FILE_BYTES) {
      throw new Error('Downloaded file exceeds the 250 MB size limit.');
    }

    const buffer = await fs.readFile(resolvedFile);
    const ext = path.extname(mediaFile).replace(/^\./, '').toLowerCase() || fallbackExt;
    const contentTypeMap: Record<string, string> = {
      mp4: 'video/mp4',
      webm: 'video/webm',
      mkv: 'video/x-matroska',
      mp3: 'audio/mpeg',
      m4a: 'audio/mp4',
      wav: 'audio/wav',
      ogg: 'audio/ogg',
      opus: 'audio/opus',
    };

    return {
      buffer,
      filename: sanitizeDownloadFilename(
        params.suggestedTitle || 'media-download',
        ext,
      ),
      contentType: contentTypeMap[ext] || 'application/octet-stream',
    };
  } finally {
    await fs.rm(jobDir, { recursive: true, force: true }).catch(() => {});
  }
}
