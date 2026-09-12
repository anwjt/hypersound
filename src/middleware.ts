import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { i18n } from './i18n';
import { match as matchLocale } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

function getLocale(request: NextRequest): string | undefined {
  // Check if there is any supported locale in the pathname
  const pathname = request.nextUrl.pathname;
  const pathnameIsMissingLocale = i18n.locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  if (!pathnameIsMissingLocale) return undefined; // Let it pass through

  // 1. Check if there is a cookie with the saved locale
  const localeCookie = request.cookies.get('NEXT_LOCALE')?.value;
  if (localeCookie && i18n.locales.includes(localeCookie as any)) {
    return localeCookie;
  }

  // 2. Negotiator expects plain object so we need to transform headers
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value));

  // Use negotiator and intl-localematcher to get best locale
  let languages = new Negotiator({ headers: negotiatorHeaders }).languages();
  
  // @formatjs/intl-localematcher wants an array of strings
  const locales: string[] = i18n.locales as unknown as string[];
  
  try {
    return matchLocale(languages, locales, i18n.defaultLocale);
  } catch (e) {
    return i18n.defaultLocale;
  }
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Paths that should NOT be localized
  const isExcluded = 
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/cms') ||
    pathname.includes('.') || // static files (favicon.ico, robots.txt, sitemap.xml, images)
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/llms.txt' ||
    pathname === '/feed.xml';

  if (isExcluded) return NextResponse.next();

  const locale = getLocale(request);

  let response: NextResponse;

  if (locale) {
    // Crucial for Google Search indexing:
    // For root path '/', use transparent rewrite so Googlebot gets HTTP 200 OK directly with full HTML!
    // Never send 307 redirect at root URL because Google Search Console classifies it as 'Page with redirect' and excludes it.
    if (pathname === '/' || pathname === '') {
      response = NextResponse.rewrite(
        new URL(`/${locale}${request.nextUrl.search}`, request.url)
      );
    } else {
      // For subpaths missing locale, use 308 Permanent Redirect instead of 307 Temporary Redirect
      response = NextResponse.redirect(
        new URL(`/${locale}${pathname.startsWith('/') ? '' : '/'}${pathname}${request.nextUrl.search}`, request.url),
        308
      );
    }
  } else {
    response = NextResponse.next();
  }

  // Inject Enterprise SEO and Security Headers
  response.headers.set('X-Robots-Tag', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');

  return response;
}

export const config = {
  // Matcher ignoring `/_next/`, `/api/`, `/cms/`, and static files
  matcher: ['/((?!_next|api|cms|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'],
};
