import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminToken } from '@/lib/adminAuth';
import { resetPortfolioOverrides } from '@/lib/portfolioStore';

export async function POST(req: NextRequest) {
  const session = verifyAdminToken(req.headers.get('authorization'));
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const restored = await resetPortfolioOverrides();
    return NextResponse.json(restored);
  } catch {
    return NextResponse.json(
      { error: 'Failed to reset overrides.' },
      { status: 500 },
    );
  }
}
