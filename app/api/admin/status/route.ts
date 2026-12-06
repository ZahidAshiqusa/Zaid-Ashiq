import { NextResponse } from 'next/server';
import { getAdminAuthStatus } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const status = await getAdminAuthStatus();
    return NextResponse.json(status);
  } catch {
    return NextResponse.json(
      { error: 'Unable to check admin status.' },
      { status: 500 },
    );
  }
}
