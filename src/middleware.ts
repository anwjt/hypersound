import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { i18n } from './i18n';
import { isSupportedLocale, resolveLocaleFromAcceptLanguage } from './lib/locale-detect';

function getLocale(request: NextRequest): string | undefined {
  const pathname = request.nextUrl.pathname;
  const pathnameIsMissingLocale = i18n.locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  if (!pathnameIsMissingLocale) return undefined;

  const localeCookie = request.cookies.get('NEXT_LOCALE')?.value;
  if (isSupportedLocale(localeCookie)) {
    return localeCookie;
  }

  return resolveLocaleFromAcceptLanguage(request.headers.get('accept-language'));
}

function getRequestHostname(request: NextRequest): string {
  const rawHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  return rawHost.split(',')[0].trim().split(':')[0].toLowerCase();
}

function isAdminSubdomain(hostname: string): boolean {
  const configured = process.env.NEXT_PUBLIC_ADMIN_HOST?.split(':')[0].trim().toLowerCase();
  if (configured && hostname === configured) return true;
  return hostname.startsWith('admin-control.');
}

function getAdminAliasSubpath(pathname: string): string | null {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return pathname.slice('/admin'.length) || '/';
  }
  const localeMatch = i18n.locales.find(
    (loc) => pathname === `/${loc}/admin` || pathname.startsWith(`/${loc}/admin/`)
  );
  if (localeMatch) {
    return pathname.slice(`/${localeMatch}/admin`.length) || '/';
  }
  return null;
}

function buildAdminSubdomainUrl(request: NextRequest, subPath: string): URL {
  const rawHost = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    request.nextUrl.host ||
    ''
  )
    .split(',')[0]
    .trim();

  let hostname = '';
  let port = '';
  try {
    const parsed = new URL(`http://${rawHost}`);
    hostname = parsed.hostname.toLowerCase();
    port = parsed.port;
  } catch {
    const [h = '', p = ''] = rawHost.split(':');
    hostname = h.toLowerCase();
    port = p;
  }

  const proto =
    request.headers.get('x-forwarded-proto')?.split(',')[0].trim() ||
    request.nextUrl.protocol.replace(/:$/, '') ||
    'https';

  let targetHost: string;
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.localhost')) {
    targetHost = `admin-control.localhost${port ? `:${port}` : ''}`;
  } else if (process.env.NEXT_PUBLIC_ADMIN_HOST?.trim()) {
    targetHost = process.env.NEXT_PUBLIC_ADMIN_HOST.trim();
  } else {
    const apexHost = hostname.startsWith('www.') ? hostname.slice(4) : hostname;
    targetHost = `admin-control.${apexHost}${port ? `:${port}` : ''}`;
  }

  return new URL(`${subPath}${request.nextUrl.search}`, `${proto}://${targetHost}`);
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const hostname = getRequestHostname(request);
  const isAdminHost = isAdminSubdomain(hostname);
  const adminAliasSubpath = getAdminAliasSubpath(pathname);

  // Admin Control Subdomain: admin-control.<domain>
  if (isAdminHost) {
    if (pathname === '/robots.txt') {
      return new NextResponse('User-agent: *\nDisallow: /\n', {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    if (
      pathname.startsWith('/_next') ||
      pathname.startsWith('/api') ||
      pathname.includes('.')
    ) {
      return NextResponse.next();
    }

    // Keep clean root URLs on admin-control.<domain> (/ and /login instead of /admin-control/* or /admin/*)
    if (pathname === '/admin-control' || pathname.startsWith('/admin-control/')) {
      const cleanPath = pathname.slice('/admin-control'.length) || '/';
      return NextResponse.redirect(
        new URL(`${cleanPath}${request.nextUrl.search}`, request.url),
        307
      );
    }

    if (adminAliasSubpath !== null) {
      return NextResponse.redirect(
        new URL(`${adminAliasSubpath}${request.nextUrl.search}`, request.url),
        307
      );
    }

    const rewriteTarget =
      pathname === '/' ? '/admin-control' : `/admin-control${pathname}`;
    const response = NextResponse.rewrite(
      new URL(`${rewriteTarget}${request.nextUrl.search}`, request.url)
    );
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    if (process.env.NODE_ENV === 'production') {
      response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'SAMEORIGIN');
    return response;
  }

  // Redirect /admin (and localized /<lang>/admin) to the dedicated admin-control subdomain
  if (adminAliasSubpath !== null) {
    const response = NextResponse.redirect(buildAdminSubdomainUrl(request, adminAliasSubpath), 307);
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  }

  // On the main domain, block direct access to /admin-control and legacy /cms paths
  if (
    pathname === '/cms' ||
    pathname.startsWith('/cms/') ||
    pathname === '/admin-control' ||
    pathname.startsWith('/admin-control/')
  ) {
    return new NextResponse('Not Found', { status: 404 });
  }

  // Paths that should NOT be localized
  const isExcluded =
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/llms.txt' ||
    pathname === '/llms-full.txt' ||
    pathname === '/feed.xml';

  if (isExcluded) return NextResponse.next();

  const locale = getLocale(request);

  let response: NextResponse;

  if (locale) {
    const normalizedPath = pathname === '/' || pathname === '' ? '' : pathname.startsWith('/') ? pathname : `/${pathname}`;
    response = NextResponse.redirect(
      new URL(`/${locale}${normalizedPath}${request.nextUrl.search}`, request.url),
      307
    );
    response.headers.set('Vary', 'Accept-Language, Cookie');
  } else {
    response = NextResponse.next();
    response.headers.set('Vary', 'Accept-Language, Cookie');
  }

  response.headers.set('X-Robots-Tag', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');

  return response;
}

export const config = {
  matcher: ['/((?!_next|api|favicon.ico|sitemap.xml|.*\\..*).*)', '/robots.txt'],
};
