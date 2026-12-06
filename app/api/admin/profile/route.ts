import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminToken } from '@/lib/adminAuth';
import {
  loadPortfolioBundle,
  savePortfolioOverrides,
} from '@/lib/portfolioStore';
import type { EnvProfileConfig } from '@/lib/envProfile';
import type { PortfolioProject, PortfolioStaticData } from '@/lib/portfolioData';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = verifyAdminToken(req.headers.get('authorization'));
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const bundle = await loadPortfolioBundle();
    return NextResponse.json(bundle);
  } catch {
    return NextResponse.json(
      { error: 'Failed to load portfolio details.' },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  const session = verifyAdminToken(req.headers.get('authorization'));
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      profile?: Partial<EnvProfileConfig>;
      content?: {
        roles?: string[];
        about?: Partial<PortfolioStaticData['about']>;
        projects?: PortfolioProject[];
      };
    };

    const updated = await savePortfolioOverrides({
      profile: body.profile,
      content: body.content,
    });
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Unable to save portfolio updates.',
      },
      { status: 500 },
    );
  }
}
