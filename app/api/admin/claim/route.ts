import { NextRequest, NextResponse } from 'next/server';
import { claimAdminCredentials, signAdminToken } from '@/lib/adminAuth';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      username?: unknown;
      password?: unknown;
    };
    const username = typeof body.username === 'string' ? body.username : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const claimed = await claimAdminCredentials(username, password);
    if (!claimed.ok) {
      return NextResponse.json({ error: claimed.error }, { status: 400 });
    }

    const session = signAdminToken(claimed.username);
    return NextResponse.json({
      token: session.token,
      username: claimed.username,
      expiresAt: session.expiresAt,
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 },
    );
  }
}
