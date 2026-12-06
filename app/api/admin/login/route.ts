import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminAuthStatus,
  signAdminToken,
  verifyAdminLogin,
} from '@/lib/adminAuth';

export async function POST(req: NextRequest) {
  try {
    const status = await getAdminAuthStatus();
    if (status.mode === 'setup') {
      return NextResponse.json(
        { error: 'Admin access has not been initialized yet.' },
        { status: 403 },
      );
    }

    const body = (await req.json()) as {
      username?: unknown;
      password?: unknown;
    };
    const username = typeof body.username === 'string' ? body.username : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const verified = await verifyAdminLogin(username, password);
    if (!verified.valid || !verified.username) {
      return NextResponse.json(
        { error: 'Invalid admin username or password.' },
        { status: 401 },
      );
    }

    const session = signAdminToken(verified.username);
    return NextResponse.json({
      token: session.token,
      username: verified.username,
      expiresAt: session.expiresAt,
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid login request.' },
      { status: 400 },
    );
  }
}
