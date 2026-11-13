# Record-Label SEO Architecture

Comprehensive SEO & Structured Data architecture across localized routes (`en`, `th`, `zh`, `ko`).

## Central SEO Configuration (`src/lib/seo.ts`)
- Defines `SITE_URL` (`https://hypersound.space`), `SITE_NAME` (`Hypersound Music`), `OG_LOCALE_MAP`, and the authoritative 6 `LABEL_DIVISIONS` catalog.
- `buildLanguageAlternates(path, currentLang)` generates canonical URLs and full `en`, `th`, `zh`, `ko`, and `x-default` hreflang links.
- `isPublicImageUrl(url)` prevents `data:` avatars or relative paths from entering OpenGraph/JSON-LD image properties.
- `getLocalizedHomeSeo(lang)` & `getLocalizedRosterSeo(lang)` localize metadata titles and descriptions per locale.

## Structured Data (`application/ld+json`)
- **Global (`src/app/[lang]/layout.tsx`):** `@graph` combining the parent `Organization` (`Hypersound Music`) with all 6 `subOrganization` label divisions and `WebSite` schema.
- **Homepage (`src/app/[lang]/page.tsx`):** `Organization`, localized `SiteNavigationElement` (Home, Divisions, Official Artist Roster, Terms, Privacy).
- **Roster Directory (`src/app/[lang]/artists/page.tsx`):** `CollectionPage` + `ItemList` of signed `MusicGroup` artists + `BreadcrumbList`.
- **Label Pages (`src/app/[lang]/labels/[slug]/page.tsx`):** Sub-label `Organization` linked via `parentOrganization` + roster `ItemList` + `BreadcrumbList`.
- **Artist Pages (`src/app/[lang]/artists/[slug]/page.tsx`):** Authoritative `MusicGroup` (`@id`, `genre`, `sameAs`, `memberOf` label division, `album` `MusicAlbum[]`, `track` `MusicRecording[]`), `BreadcrumbList`, and `FAQPage`. Fake hardcoded `MusicEvent` schema removed.

## Crawling, Feeds & AI Discovery
- `src/app/sitemap.ts`: Covers localized homepages, `/artists` roster, all artist profiles, all 6 label divisions, `/discover` guides, `/terms`, `/privacy`, and queued pSEO topics (`queueDiscoverySlug` validated via `^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$`). Legacy `/submit` and `/admin-control` excluded.
- `src/app/robots.ts`: Disallows `/admin-control/`, `/cms/`, `/api/`, and `/submit/`.
- `src/app/feed.xml/route.ts`: XML-escaped RSS feed linking artists and releases cleanly.
- `src/app/llms.txt/route.ts` & `src/app/llms-full.txt/route.ts`: Curated machine-readable label/roster index without legacy `/submit` entries.

## Related Notes
- [[index]]
- [[artists-ux]]
- [[cloudflare]]
- [[admin-control]]
