import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';
import { isKnownPath } from './lib/site-routes';

const handleI18nRouting = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  // Clear the accept-language header so next-intl ignores browser language
  // and falls back to defaultLocale (en), while still respecting the NEXT_LOCALE cookie.
  request.headers.set('accept-language', '');
  const response = handleI18nRouting(request);

  // loading.tsx streams the page, so by the time notFound() runs the 200 is already sent.
  // Same rewrite, same page (not-found.tsx), with the right status.
  if (response.headers.has('x-middleware-rewrite') && !isKnownPath(request.nextUrl.pathname)) {
    return new NextResponse(null, { status: 404, headers: response.headers });
  }
  return response;
}

export const config = {
  matcher: ['/', '/(es|en)/:path*', '/((?!api|pitch|_next|_vercel|.*\\..*).*)']
};
