import { NextResponse, type NextRequest } from 'next/server';
import { handleAlMumtazAdminApi } from '@/lib/almumtaz/adminApi';
import { handleAlMumtazPublicApi } from '@/lib/almumtaz/publicApi';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

interface RouteContext {
  params: Promise<{ slug?: string[] }>;
}

async function dispatch(req: NextRequest, context: RouteContext): Promise<NextResponse> {
  const resolved = await context.params;
  const segments = Array.isArray(resolved.slug) ? resolved.slug : [];
  if (segments[0] === 'admin') {
    return handleAlMumtazAdminApi(req, segments.slice(1));
  }
  return handleAlMumtazPublicApi(req, segments);
}

export async function GET(req: NextRequest, context: RouteContext) {
  return dispatch(req, context);
}

export async function POST(req: NextRequest, context: RouteContext) {
  return dispatch(req, context);
}

export async function PUT(req: NextRequest, context: RouteContext) {
  return dispatch(req, context);
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return dispatch(req, context);
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return dispatch(req, context);
}
