import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    decodedPath = pathname;
  }

  // Rewrite /x tools, /x-tools, and /XTools aliases cleanly to /xtools
  if (decodedPath === '/x tools' || decodedPath.startsWith('/x tools/')) {
    const suffix = decodedPath.slice('/x tools'.length);
    return NextResponse.rewrite(new URL(`/xtools${suffix}${search}`, req.url));
  }

  if (decodedPath === '/x-tools' || decodedPath.startsWith('/x-tools/')) {
    const suffix = decodedPath.slice('/x-tools'.length);
    return NextResponse.rewrite(new URL(`/xtools${suffix}${search}`, req.url));
  }

  // Rewrite lowercase /ittools aliases cleanly to /iTTools
  if (decodedPath === '/ittools' || decodedPath.startsWith('/ittools/')) {
    const suffix = decodedPath.slice('/ittools'.length);
    return NextResponse.rewrite(new URL(`/iTTools${suffix}${search}`, req.url));
  }

  // Rewrite /CyberTools or /cyber-tools aliases cleanly to /cybertools
  if (decodedPath === '/cyber-tools' || decodedPath.startsWith('/cyber-tools/')) {
    const suffix = decodedPath.slice('/cyber-tools'.length);
    return NextResponse.rewrite(new URL(`/cybertools${suffix}${search}`, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
