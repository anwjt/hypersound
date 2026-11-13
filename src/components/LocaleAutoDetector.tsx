'use client';

import { useEffect } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { i18n } from '@/i18n';
import { isSupportedLocale, readLocaleCookie, resolveLocaleFromNavigator } from '@/lib/locale-detect';

const BOT_UA_PATTERN = /bot|crawl|spider|slurp|google|bing|yandex|duckduck|baidu|facebook|twitter|whatsapp/i;
const SESSION_CHECK_KEY = 'hs_auto_locale_checked';

/**
 * Client-side fallback detector for visitor device language.
 * Runs once per browser session if no explicit `NEXT_LOCALE` preference cookie exists yet,
 * switching default `/en` visits to the visitor's supported OS/browser language (`th`, `zh`, `ko`).
 */
export default function LocaleAutoDetector() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    if (navigator.webdriver || BOT_UA_PATTERN.test(navigator.userAgent)) return;

    if (readLocaleCookie()) return;

    try {
      if (window.sessionStorage.getItem(SESSION_CHECK_KEY)) return;
      window.sessionStorage.setItem(SESSION_CHECK_KEY, '1');
    } catch {
      // Ignore storage access errors in strict privacy modes
    }

    const currentLang = typeof params?.lang === 'string' ? params.lang : i18n.defaultLocale;
    const detected = resolveLocaleFromNavigator(navigator.languages, navigator.language);

    if (currentLang === i18n.defaultLocale && detected !== i18n.defaultLocale && pathname) {
      const segments = pathname.split('/');
      if (isSupportedLocale(segments[1])) {
        segments[1] = detected;
        const targetPath = segments.join('/') + window.location.search + window.location.hash;
        router.replace(targetPath);
      }
    }
  }, [params?.lang, pathname, router]);

  return null;
}
