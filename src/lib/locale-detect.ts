import { i18n, type Locale } from '@/i18n';

const SUPPORTED_LOCALES = new Set<string>(i18n.locales);

/**
 * Checks whether a value is one of the site's supported locales (`en`, `th`, `zh`, `ko`).
 */
export function isSupportedLocale(value?: string | null): value is Locale {
  return Boolean(value && SUPPORTED_LOCALES.has(value));
}

/**
 * Maps a single BCP-47 device/browser language tag (e.g. `th-TH`, `zh-Hans-CN`, `ko-KR`, `ja-JP`)
 * to a supported site locale, or returns `null` if the tag is outside the supported list.
 */
export function mapLanguageTagToLocale(tag?: string | null): Locale | null {
  if (!tag) return null;
  const cleaned = tag.trim().toLowerCase();
  if (!cleaned || cleaned === '*') return null;

  const primary = cleaned.split(/[-_]/)[0];
  if (primary === 'th') return 'th';
  if (primary === 'ko') return 'ko';
  if (primary === 'zh' || primary === 'cmn' || primary === 'yue') return 'zh';
  if (primary === 'en') return 'en';

  return null;
}

/**
 * Parses an HTTP `Accept-Language` header respecting q-weights and declaration order,
 * returning the highest-priority supported locale or `'en'` (`i18n.defaultLocale`) when none match.
 */
export function resolveLocaleFromAcceptLanguage(headerValue?: string | null): Locale {
  if (!headerValue || !headerValue.trim()) {
    return i18n.defaultLocale;
  }

  const parsed = headerValue
    .split(',')
    .map((part, index) => {
      const [rawTag = '', ...params] = part.split(';');
      const tag = rawTag.trim();
      let q = 1;
      for (const param of params) {
        const [k, v] = param.split('=').map((s) => s.trim().toLowerCase());
        if (k === 'q' && v) {
          const parsedQ = Number(v);
          if (!Number.isNaN(parsedQ)) {
            q = parsedQ;
          }
        }
      }
      return { tag, q, index };
    })
    .filter((entry) => entry.tag && entry.q > 0)
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index));

  for (const entry of parsed) {
    const matched = mapLanguageTagToLocale(entry.tag);
    if (matched) return matched;
  }

  return i18n.defaultLocale;
}

/**
 * Resolves a supported locale from browser `navigator.languages` / `navigator.language`,
 * falling back to `'en'` (`i18n.defaultLocale`) for any unsupported language.
 */
export function resolveLocaleFromNavigator(
  languages?: readonly string[] | null,
  fallbackLang?: string | null
): Locale {
  const candidates =
    Array.isArray(languages) && languages.length > 0
      ? [...languages, ...(fallbackLang ? [fallbackLang] : [])]
      : fallbackLang
        ? [fallbackLang]
        : [];

  for (const tag of candidates) {
    const matched = mapLanguageTagToLocale(tag);
    if (matched) return matched;
  }

  return i18n.defaultLocale;
}

/**
 * Reads the persisted `NEXT_LOCALE` cookie value in browser environments.
 */
export function readLocaleCookie(): Locale | null {
  if (typeof document === 'undefined') return null;
  const prefix = 'NEXT_LOCALE=';
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      const val = decodeURIComponent(trimmed.slice(prefix.length));
      if (isSupportedLocale(val)) return val;
    }
  }
  return null;
}

/**
 * Persists the visitor's explicit language selection in `NEXT_LOCALE`.
 */
export function writeLocaleCookie(langCode: string): void {
  if (typeof document === 'undefined' || !isSupportedLocale(langCode)) return;
  document.cookie = `NEXT_LOCALE=${langCode}; path=/; max-age=31536000; SameSite=Lax`;
}
