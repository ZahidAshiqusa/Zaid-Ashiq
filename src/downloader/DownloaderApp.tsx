'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Film,
  Globe,
  Image as ImageIcon,
  Info,
  Link2,
  Loader2,
  Music,
  Search,
  User,
  Video,
} from 'lucide-react';
import { SuiteShell } from '@/components/SuiteShell';
import type {
  DownloadMediaType,
  DownloadQualityPreset,
} from '@/lib/downloader/urlGuard';
import type { InspectedMediaInfo } from '@/lib/downloader/ytDlpService';

const ALLOWED_IMAGE_HOSTS = new Set([
  'i.ytimg.com',
  'img.youtube.com',
  'i.vimeocdn.com',
  'picsum.photos',
]);

function canOptimizeThumbnail(url: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ALLOWED_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function DownloaderApp() {
  const [urlInput, setUrlInput] = useState('');
  const [inspecting, setInspecting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingThumb, setDownloadingThumb] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [mediaInfo, setMediaInfo] = useState<InspectedMediaInfo | null>(null);
  const [mediaType, setMediaType] = useState<DownloadMediaType>('video');
  const [quality, setQuality] = useState<DownloadQualityPreset>('best');

  const handleInspect = async (targetUrl?: string) => {
    const link = (targetUrl ?? urlInput).trim();
    if (!link) {
      setErrorMsg('Paste a link from YouTube, Vimeo, SoundCloud, or a direct media file.');
      return;
    }

    setInspecting(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      const res = await fetch('/api/downloader/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: link }),
      });
      const data = (await res.json()) as InspectedMediaInfo & { error?: string };
      if (!res.ok) {
        setMediaInfo(null);
        setErrorMsg(data.error || 'Could not inspect this link.');
        return;
      }

      setMediaInfo(data);
      if (data.videoQualities.length > 0) {
        setMediaType('video');
        setQuality(data.videoQualities[0].id);
      } else if (data.audioQualities.length > 0) {
        setMediaType('audio');
        setQuality(data.audioQualities[0].id);
      } else if (data.thumbnailQualities && data.thumbnailQualities.length > 0) {
        setMediaType('thumbnail');
        setQuality(data.thumbnailQualities[0].id);
      }
    } catch {
      setErrorMsg('Network error while checking link details.');
    } finally {
      setInspecting(false);
    }
  };

  const handleSwitchType = (nextType: DownloadMediaType) => {
    setMediaType(nextType);
    if (!mediaInfo) return;
    if (nextType === 'video' && mediaInfo.videoQualities.length > 0) {
      setQuality(mediaInfo.videoQualities[0].id);
    } else if (nextType === 'audio' && mediaInfo.audioQualities.length > 0) {
      setQuality(mediaInfo.audioQualities[0].id);
    } else if (
      nextType === 'thumbnail' &&
      mediaInfo.thumbnailQualities &&
      mediaInfo.thumbnailQualities.length > 0
    ) {
      setQuality(mediaInfo.thumbnailQualities[0].id);
    }
  };

  const triggerDownloadRequest = async (
    reqType: DownloadMediaType,
    reqQuality: DownloadQualityPreset,
    quickThumbOnly = false,
  ) => {
    if (!mediaInfo) return;
    if (quickThumbOnly) {
      setDownloadingThumb(true);
    } else {
      setDownloading(true);
    }
    setErrorMsg('');
    setStatusMsg('');

    const matchedThumbVariant = mediaInfo.thumbnails?.find(
      (t) => t.id === reqQuality,
    );
    const activeThumbUrl =
      matchedThumbVariant?.url || mediaInfo.thumbnailUrl || undefined;

    try {
      const res = await fetch('/api/downloader/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: mediaInfo.url,
          mediaType: reqType,
          quality: reqQuality,
          title: mediaInfo.title,
          thumbnailUrl: activeThumbUrl,
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(data.error || 'Could not download the file.');
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get('Content-Disposition') || '';
      const filenameMatch = disposition.match(/filename="([^"]+)"/);
      const fallbackExt =
        reqType === 'thumbnail'
          ? 'jpg'
          : reqType === 'audio'
            ? reqQuality
            : 'mp4';
      const filename = filenameMatch?.[1] || `media-download.${fallbackExt}`;

      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);

      setStatusMsg(`Download started: ${filename}`);
    } catch {
      setErrorMsg('Network error while downloading file.');
    } finally {
      setDownloading(false);
      setDownloadingThumb(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleInspect();
  };

  const activeQualities =
    mediaInfo === null
      ? []
      : mediaType === 'video'
        ? mediaInfo.videoQualities
        : mediaType === 'audio'
          ? mediaInfo.audioQualities
          : mediaInfo.thumbnailQualities || [];

  const activePreviewThumbUrl =
    (mediaType === 'thumbnail'
      ? mediaInfo?.thumbnails?.find((t) => t.id === quality)?.url
      : null) ||
    mediaInfo?.thumbnailUrl ||
    null;

  return (
    <SuiteShell
      activeSuite="downloader"
      title="Universal Media Downloader"
      subtitle="yt-dlp Engine"
      backHref="/"
      backLabel="Back to Projects"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Clean Header Card */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-2xs space-y-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
              <Video className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-widest text-rose-600">
                Universal Media &amp; Thumbnail Downloader · Powered by yt-dlp
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Inspect &amp; Download Video, Audio &amp; HD Thumbnails
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Paste any media link to automatically fetch its HD thumbnail preview, channel name, view count, and upload date, then download Video, Audio, or Thumbnail in your chosen resolution.
              </p>
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Link2
                  className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  aria-label="Media source link"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/15"
                />
              </div>
              <button
                type="submit"
                disabled={inspecting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-600 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                {inspecting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Search className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{inspecting ? 'Checking Link...' : 'Fetch Details'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Supports YouTube, Vimeo, SoundCloud, TikTok, Instagram, X, and direct media links.
              </span>
              <button
                type="button"
                onClick={() => {
                  const sample = 'https://www.youtube.com/watch?v=jNQXAC9IVRw';
                  setUrlInput(sample);
                  void handleInspect(sample);
                }}
                className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                Try YouTube Sample
              </button>
            </div>
          </form>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <AlertCircle
                className="h-4 w-4 shrink-0 mt-0.5 text-rose-600"
                aria-hidden="true"
              />
              <span>{errorMsg}</span>
            </div>
          )}

          {statusMsg && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600"
                aria-hidden="true"
              />
              <span>{statusMsg}</span>
            </div>
          )}
        </section>

        {/* Inspected Link Details + Download Options */}
        {mediaInfo && (
          <section className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-2xs space-y-6">
            {/* Auto-Detected Platform & Thumbnail Preview Row */}
            <div className="grid gap-5 md:grid-cols-12 items-start">
              <div className="md:col-span-5 space-y-2.5">
                {activePreviewThumbUrl ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    {canOptimizeThumbnail(activePreviewThumbUrl) ? (
                      <Image
                        src={activePreviewThumbUrl}
                        alt={mediaInfo.title}
                        fill
                        priority
                        sizes="(max-width: 768px) 100vw, 380px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={activePreviewThumbUrl}
                        alt={mediaInfo.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-slate-900/85 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                      <ImageIcon className="h-3 w-3 text-rose-400" aria-hidden="true" />
                      <span>Thumbnail Available</span>
                    </span>
                  </div>
                ) : (
                  <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-500">
                    <Film className="h-9 w-9 text-slate-400" aria-hidden="true" />
                    <span className="text-xs font-medium">{mediaInfo.platform}</span>
                  </div>
                )}

                {/* Instant One-Click Thumbnail Download Bar */}
                {activePreviewThumbUrl && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-bold text-slate-800 truncate">
                        Cover Thumbnail ({mediaInfo.thumbnails?.[0]?.label || 'HD'})
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {mediaInfo.thumbnails?.[0]?.detail || 'Ready to save as image'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={downloadingThumb}
                      onClick={() =>
                        void triggerDownloadRequest(
                          'thumbnail',
                          mediaInfo.thumbnailQualities?.[0]?.id || 'maxres',
                          true,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600 disabled:opacity-50 transition-colors shrink-0"
                    >
                      {downloadingThumb ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{downloadingThumb ? 'Saving...' : 'Save Thumbnail'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Platform: {mediaInfo.platform}</span>
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 leading-snug">
                    {mediaInfo.title}
                  </h2>
                </div>

                {/* Metadata Grid: Channel, Views, Upload Date, Duration */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <User className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                      <span>Channel Name</span>
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 truncate">
                      {mediaInfo.channelName}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <Eye className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Views</span>
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums truncate">
                      {mediaInfo.viewsDisplay}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                      <span>Upload Date</span>
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-slate-900 truncate">
                      {mediaInfo.uploadDateDisplay}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                      <span>{mediaInfo.fileSizeDisplay ? 'File Size' : 'Duration'}</span>
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums truncate">
                      {mediaInfo.fileSizeDisplay || mediaInfo.durationDisplay}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {mediaInfo.downloadNote && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
                <span>{mediaInfo.downloadNote}</span>
              </div>
            )}

            {/* Download Type & Quality Controls */}
            <div className="border-t border-slate-200 pt-5 space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                {/* Download Type */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    1. Download Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={mediaInfo.videoQualities.length === 0}
                      onClick={() => handleSwitchType('video')}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs sm:text-sm font-semibold transition-all disabled:opacity-40 ${
                        mediaType === 'video'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <Film className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Video</span>
                    </button>
                    <button
                      type="button"
                      disabled={mediaInfo.audioQualities.length === 0}
                      onClick={() => handleSwitchType('audio')}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs sm:text-sm font-semibold transition-all disabled:opacity-40 ${
                        mediaType === 'audio'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <Music className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Audio</span>
                    </button>
                    <button
                      type="button"
                      disabled={
                        !mediaInfo.thumbnailQualities ||
                        mediaInfo.thumbnailQualities.length === 0
                      }
                      onClick={() => handleSwitchType('thumbnail')}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs sm:text-sm font-semibold transition-all disabled:opacity-40 ${
                        mediaType === 'thumbnail'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <ImageIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Thumbnail</span>
                    </button>
                  </div>
                </div>

                {/* Download Quality */}
                <div className="space-y-2">
                  <label
                    htmlFor="downloader-quality-select"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    2. Download Quality
                  </label>
                  <select
                    id="downloader-quality-select"
                    value={quality}
                    onChange={(e) =>
                      setQuality(e.target.value as DownloadQualityPreset)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/15"
                  >
                    {activeQualities.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label} — {opt.detail}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                <p className="text-xs text-slate-500">
                  Selected: <strong className="text-slate-800 uppercase">{mediaType}</strong> ·{' '}
                  <strong className="text-slate-800 uppercase">{quality}</strong> (Max 250 MB)
                </p>
                <button
                  type="button"
                  onClick={() => void triggerDownloadRequest(mediaType, quality, false)}
                  disabled={downloading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60 transition-colors"
                >
                  {downloading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {downloading
                      ? 'Preparing Download...'
                      : mediaType === 'thumbnail'
                        ? 'Download Thumbnail'
                        : mediaType === 'audio'
                          ? 'Download Audio'
                          : 'Download Video'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </SuiteShell>
  );
}
