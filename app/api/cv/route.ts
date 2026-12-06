import { NextResponse } from 'next/server';
import {
  getZahidCvPdfBytes,
  ZAHID_CV_FILENAME,
} from '@/lib/zahidCvPdfBase64';

export const runtime = 'nodejs';

export async function GET() {
  const pdfBytes = getZahidCvPdfBytes();
  const buffer = Buffer.from(pdfBytes);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(buffer.byteLength),
      'Content-Disposition': `attachment; filename="${ZAHID_CV_FILENAME}"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

export async function HEAD() {
  const pdfBytes = getZahidCvPdfBytes();

  return new NextResponse(null, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(pdfBytes.byteLength),
      'Content-Disposition': `attachment; filename="${ZAHID_CV_FILENAME}"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
