import { NextRequest, NextResponse } from 'next/server';
import { validateDownloadOptions } from '@/lib/downloader/urlGuard';
import { downloadMediaBuffer } from '@/lib/downloader/ytDlpService';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      url?: unknown;
      mediaType?: unknown;
      quality?: unknown;
      title?: unknown;
      thumbnailUrl?: unknown;
    } | null;

    if (!body || typeof body.url !== 'string') {
      return NextResponse.json(
        { error: 'Please provide a valid media URL.' },
        { status: 400 },
      );
    }

    const opts = validateDownloadOptions(body.mediaType, body.quality);
    if (!opts.ok) {
      return NextResponse.json({ error: opts.error }, { status: 400 });
    }

    const suggestedTitle =
      typeof body.title === 'string' ? body.title.slice(0, 120) : undefined;
    const thumbnailUrl =
      typeof body.thumbnailUrl === 'string'
        ? body.thumbnailUrl.slice(0, 2048)
        : undefined;

    const result = await downloadMediaBuffer({
      url: body.url,
      mediaType: opts.mediaType,
      quality: opts.quality,
      suggestedTitle,
      thumbnailUrl,
    });

    const asciiFilename = result.filename.replace(/[^\x20-\x7E]/g, '_');
    const encodedFilename = encodeURIComponent(result.filename);

    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        'Content-Type': result.contentType,
        'Content-Length': String(result.buffer.byteLength),
        'Content-Disposition': `attachment; filename="${asciiFilename}"; filename*=UTF-8''${encodedFilename}`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to complete media download.';
    const status = /not allowed|invalid|http:\/\/|credentials|drm|exceeds/i.test(
      message,
    )
      ? 400
      : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
