# Record-Label SEO Architecture

Comprehensive SEO & Structured Data architecture across localized routes (`en`, `th`, `zh`, `ko`).

## Central SEO Configuration (`src/lib/seo.ts`)
- Defines `SITE_URL` (`https://hypersound.space`), `SITE_NAME` (`Hypersound Music`), `OG_LOCALE_MAP`, and the authoritative 6 `LABEL_DIVISIONS` catalog (`ASAP MUSIC LABEL`, `DRXAMCORE LAB`, `UN:SEEN RECORDS`, `HypeSound CN Labels`, `M3AN division · ASAP MUSIC LABEL`, `Kagi Division · ASAP MUSIC LABEL`).
- `safeJsonLdStringify(data)` escapes `<` (`\u003c`) across all `<script type="application/ld+json">` tags.
- `slugifyRelease(artistSlug, title, id)` builds deterministic Smart Link slugs for `/[lang]/releases/[slug]`.
- `buildLanguageAlternates(path, currentLang)` generates canonical URLs and full `en`, `th`, `zh`, `ko`, and `x-default` hreflang links.
- `isPublicImageUrl(url)` prevents `data:` avatars or relative paths from entering OpenGraph/JSON-LD image properties.
- Localized metadata helpers: `getLocalizedHomeSeo`, `getLocalizedRosterSeo`, `getLocalizedNavSeo`, `getLocalizedDiscoverSeo`, `getLocalizedLegalSeo`, `getLocalizedSyncSeo`.

## Structured Data (`application/ld+json`) & Performance
- **Global (`src/app/[lang]/layout.tsx`):** Single deduplicated `Organization` (`Hypersound Music`) + 6 `subOrganization` divisions + `WebSite` schema, plus `next/font/google` font preloading.
- **Homepage (`src/app/[lang]/page.tsx`):** Localized `SiteNavigationElement` items (Artists, Discover, Sync, Terms, Privacy) without duplicate `Organization`.
- **Roster Directory (`src/app/[lang]/artists/page.tsx`):** `CollectionPage` + `ItemList` of signed `MusicGroup` artists + localized `BreadcrumbList`.
- **Artist Pages (`src/app/[lang]/artists/[slug]/page.tsx`):** `MusicGroup` with verified `sameAs` identifiers (`spotifyUrl`, `appleMusicUrl`, `wikidataUrl`, `musicBrainzId`), `isrcCode`/`duration` on tracks, localized `BreadcrumbList` & `FAQPage`.
- **Smart Link Pages (`src/app/[lang]/releases/[slug]/page.tsx`):** `MusicAlbum` / `MusicRecording` schema with tracklist, ISRC, and publisher + `BreadcrumbList`.
- **Sync Licensing Hub (`src/app/[lang]/sync/page.tsx`):** `Service` schema for one-stop clearance + `BreadcrumbList`.

## Crawling, Feeds & AI Discovery
- `src/app/sitemap.ts`: Uses cached fetchers (`getCachedAllLabels`, `getCachedAllArtists`, `getCachedPublishedArticles`), includes `/sync`, and excludes thin auto-generated `discovery_sitemap_queue` entries (which emit `robots: noindex, follow` in `discover/[slug]/page.tsx`).
- Clean internal `<Link>` URLs (stripped `?ref=` tracking params in favor of click events).
- `src/app/robots.ts`: Disallows `/admin-control/`, `/cms/`, `/api/`, and `/submit/`; declares only valid XML `/sitemap.xml`.
- `src/app/feed.xml/route.ts`, `llms.txt/route.ts`, `llms-full.txt/route.ts`: Shared cached fetchers + `ASAP MUSIC LABEL` taxonomy.

## Automatic Device Locale Detection (`v0.5.4`)
- **`src/lib/locale-detect.ts`:** Deterministic BCP-47 matcher mapping `th*` → `th`, `ko*` → `ko`, `zh*` (`zh-CN`/`zh-TW`/`zh-HK`/`zh-Hans`/`zh-Hant`/`cmn`/`yue`) → `zh`, `en*` → `en`, and falling back to `en` for all unsupported languages.
- **Edge & Client Sync:** `src/middleware.ts` inspects `NEXT_LOCALE` cookie first, then `Accept-Language` q-weights, redirecting unlocalized paths (including `/`) to `/${locale}` with `Vary: Accept-Language, Cookie`. `src/components/LocaleAutoDetector.tsx` performs a one-time session check of `navigator.languages` on default `/en` landings when no `NEXT_LOCALE` cookie has been set by `LanguageSwitcher.tsx`.

## Related Notes
- [[index]]
- [[artists-ux]]
- [[cloudflare]]
- [[admin-control]]
