import { NextRequest, NextResponse } from 'next/server';
import { inspectMediaUrl } from '@/lib/downloader/ytDlpService';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as { url?: unknown } | null;
    if (!body || typeof body.url !== 'string') {
      return NextResponse.json(
        { error: 'Please provide a valid media URL.' },
        { status: 400 },
      );
    }

    const info = await inspectMediaUrl(body.url);
    return NextResponse.json(info, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to inspect the provided link.';
    const status = /not allowed|invalid url|http:\/\/|credentials|drm|exceeds/i.test(
      message,
    )
      ? 400
      : 422;
    return NextResponse.json({ error: message }, { status });
  }
}
