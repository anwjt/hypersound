# Changelog

All notable changes to this project will be documented in this file.

## [0.1.1] - 2026-09-14
### Added
- Implemented `Reveal` component using `framer-motion` for scroll-triggered micro-animations.
- Added scroll-reveal animations to the homepage (`About Section`, `Artist Grid`, `Divisions Grid`) to enhance the premium UI/UX feel.

## [0.1.1a] - 2026-09-14
### Fixed
- Configured Cloudflare Turnstile keys in `.env` to remove the test mode warning on the `/submit` page.

## [0.1.1b] - 2026-09-14
### Changed
- Updated the copy in `DistributionCTA` to focus on music distribution services rather than A&R submission.

## [0.1.1c] - 2026-09-14
### Added
- Added a legal ownership disclaimer to the `/submit` page to reassure artists about copyright retention.

## [0.5.4] - 2026-11-14
### Added & Improved
- **Device Language Auto-Detection & Switching (`en` / `th` / `zh` / `ko`):** Added shared locale parser [locale-detect.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/lib/locale-detect.ts) and client-side detector [LocaleAutoDetector.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/LocaleAutoDetector.tsx) mounted in [src/app/[lang]/layout.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/layout.tsx).
- **Middleware & Language Switcher Sync:** Updated [middleware.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/middleware.ts) to parse `Accept-Language` weights deterministically (mapping regional tags like `th-TH`, `zh-Hans`/`zh-Hant`/`zh-TW`, `ko-KR`, `en-*`, and defaulting any unsupported device language to `en`), redirect unlocalized routes (`/` included) to `/${locale}`, and emit `Vary: Accept-Language, Cookie`. Updated [LanguageSwitcher.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/LanguageSwitcher/LanguageSwitcher.tsx) with `SameSite=Lax` cookie persistence and active-locale indicator.

## [0.5.3] - 2026-11-13
### Added
- **`/admin` Subdomain Redirect Shortcut:** Updated [middleware.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/middleware.ts) so requests to `/admin` (including `/admin/*` and localized `/<lang>/admin` paths) on the apex domain automatically redirect (`307`, `X-Robots-Tag: noindex, nofollow, noarchive`) to `admin-control.<domain>` (or `admin-control.localhost:<port>` locally) while keeping `/admin-control` and `/cms` blocked (`404`) on the main domain; added `/admin` disallow rules in [robots.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/robots.ts).

## [0.5.2] - 2026-11-13
### Fixed & Improved
- **Admin Control Login Visual/CSS Fix & UX Redesign:** Resolved broken undefined variables (`--bg`, `--surface`, `--text`, `--text-muted`) and invalid HSL triplet border (`1px solid var(--border)`) in [login.module.css](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/admin-control/login/login.module.css), which caused unstyled inputs and an invisible login button background. Redesigned [login/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/admin-control/login/page.tsx) in the Studio Indigo Light Console theme with automatic session redirect, show/hide password toggle, user-friendly Firebase Auth error messages, and an apex `Main Site` return link.
- **Admin Dashboard Interior UX/UI Upgrade:** Updated [admin-control/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/admin-control/page.tsx), [Overview.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/admin-control/Overview.tsx), and [ArtistEditor.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/admin-control/ArtistEditor.tsx) with a responsive mobile drawer + backdrop, sidebar quick-search filter (`artists`, `labels`, `discover_articles`), artist avatar thumbnails in the roster sidebar, contextual workspace breadcrumb with public-page preview link, clickable `Recent Roster Updates`, Overview quick-action buttons, unified card styling, and mobile-safe responsive editor form grids.

## [0.5.1] - 2026-11-13
### Changed
- **Sync & Licensing Catalog Redesign (`/[lang]/sync`):** Replaced inline boilerplate styles, neon cyan/green highlights, and the fake stems toggle with [sync.module.css](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/SyncCatalogClient/sync.module.css), matching Hypersound's native dark-editorial roster design (`artistsRoster.module.css`) with full `en`/`th`/`zh`/`ko` localization in [SyncCatalogClient.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/SyncCatalogClient/SyncCatalogClient.tsx) and [sync/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/sync/page.tsx).
### Removed
- **Non-existent `contact@hypersound.space` Email Fallbacks:** Removed hardcoded fallback `contact@hypersound.space` links across [sync/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/sync/page.tsx), [SyncCatalogClient.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/SyncCatalogClient/SyncCatalogClient.tsx), [artists/[slug]/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/artists/[slug]/page.tsx), [ArtistSeoBio.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/artists/ArtistSeoBio.tsx), and [llms-full.txt/route.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/llms-full.txt/route.ts). Direct `mailto:` CTAs now render only when an artist has an explicit `bookingEmail` stored in Firestore; otherwise visitors route to official artist catalog profiles and verified streaming platform links.

## [0.5.0a] - 2026-11-13
### Fixed
- **Safari HTTP Localhost Asset Failure:** Scoped CSP `upgrade-insecure-requests` ([next.config.ts](file:///Users/anw/Desktop/Project_ai/hypersound/next.config.ts)) and `Strict-Transport-Security` ([next.config.ts](file:///Users/anw/Desktop/Project_ai/hypersound/next.config.ts), [middleware.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/middleware.ts)) strictly to `NODE_ENV === 'production'` so Safari no longer upgrades local `http://localhost:3000` CSS/JS/image requests to `https://`.

## [0.5.0] - 2026-11-13
### Changed
- **Admin Control Subdomain Isolation (`admin-control.<domain>`):** Updated [middleware.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/middleware.ts) to serve the Admin Control dashboard on `admin-control.<domain>` (`/` -> `/admin-control`, `/login` -> `/admin-control/login`, plus `robots.txt` `Disallow: /` and `X-Robots-Tag: noindex, nofollow, noarchive`) while blocking direct `/admin-control` and `/cms` paths on the primary domain (`404 Not Found`).
- **Subdomain-Aware Auth & Telemetry:** Updated [login/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/admin-control/login/page.tsx), [admin-control/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/admin-control/page.tsx) (including `Live Site` link pointing back to the apex domain), [Tracker.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/components/Tracker.tsx), and `isSameOriginRequest` in [admin-auth.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/lib/admin-auth.ts) (`x-forwarded-host` support).

## [0.4.0] - 2026-11-13
### Added
- **Firestore Security Rules (`firestore.rules`):** Added explicit Cloud Firestore rules enforcing public read on published catalog/articles, validated telemetry/queue creates (`page_views`, `discovery_sitemap_queue`), draft protection on `discovery_articles`, and authenticated-only writes (`request.auth != null`).
- **Root & Localized UX Boundaries:** Added [not-found.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/not-found.tsx), [global-error.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/global-error.tsx), [`[lang]/not-found.tsx`](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/not-found.tsx) (EN/TH/ZH/KO), [`[lang]/error.tsx`](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/error.tsx), and [`[lang]/loading.tsx`](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/loading.tsx).
- **Web App Manifest (`src/app/manifest.ts`):** Added `/manifest.webmanifest` metadata for mobile/PWA branding.
- **Content-Security-Policy Header:** Added strict CSP policy in [next.config.ts](file:///Users/anw/Desktop/Project_ai/hypersound/next.config.ts) allowing Firebase, Google Fonts, YouTube Nocoookie, IndexNow, and Cloudflare Web Analytics while blocking arbitrary object/base/frame hijacking.

### Removed
- **Legacy Template Cleanup:** Removed unused `prisma/dev.db`, `src/app/admin-control/cms-globals.css`, and unused `create-next-app` starter SVGs (`file.svg`, `globe.svg`, `next.svg`, `window.svg`).

## [0.3.3] - 2026-11-13
### Removed
- **Removed Cloudflare Turnstile Integration:** Removed `@marsidev/react-turnstile` from `package.json`, removed Turnstile challenge verification from [login/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/admin-control/login/page.tsx) (now authenticates directly via Firebase Email/Password), deleted `src/app/api/verify-turnstile/route.ts`, and removed `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` from `.dev.vars.example`.

## [0.3.2] - 2026-11-13
### Changed
- **Enforced Live Cloudflare Turnstile Keys:** Removed Cloudflare testing fallback keys (`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA`) and dev dummy-token bypasses from [login/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/admin-control/login/page.tsx) and [verify-turnstile/route.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/api/verify-turnstile/route.ts) so the widget never displays `"For testing only. If seen, report to site owner"`. Requires `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` configured in `.env.local` / `.dev.vars` or Cloudflare Secrets.

### Removed
- **Archived A&R Demo Submission System (`archives/demos-submit-backup.zip`):** Archived `src/app/[lang]/demos/page.tsx`, `src/components/DemoPortalClient/DemoPortalClient.tsx`, `src/app/api/demos/route.ts`, and `src/components/admin-control/DemoSubmissionsViewer.tsx` into [archives/demos-submit-backup.zip](file:///Users/anw/Desktop/Project_ai/hypersound/archives/demos-submit-backup.zip) and removed all `/demos` routes, nav links, search entries, and Admin sidebar `A&R Demo Inbox` tab. Homepage secondary CTA in `#asap-music-label` now points to `/[lang]/sync`.

## [0.3.1] - 2026-11-13
### Added
- **Homepage Flagship Label Spotlight (`ASAP MUSIC LABEL` under Hypersound):** Added a localized (EN/TH/ZH/KO) Flagship Primary Label showcase section (`#asap-music-label`) directly below the homepage hero in [page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/page.tsx) and [home.module.css](file:///Users/anw/Desktop/Project_ai/hypersound/src/styles/home.module.css), displaying the `HYPERSOUND → ASAP MUSIC LABEL` hierarchy (`ASAP MUSIC LABEL`, `M3AN division`, `Kagi Division`) and highlighting `DIV-01 · FLAGSHIP` in the Divisions grid.
- **4-Language SEO Metadata for Sync & Demos:** Added `getLocalizedSyncSeo` and `getLocalizedDemosSeo` (`en`, `th`, `zh`, `ko`) in [seo.ts](file:///Users/anw/Desktop/Project_ai/hypersound/src/lib/seo.ts) and wired them to `/[lang]/sync` and `/[lang]/demos`.

## [0.3.0] - 2026-11-13
### Added
- **Smart Link Release Detail Pages (`/[lang]/releases/[slug]`):** Dedicated track/album landing pages with `MusicAlbum`/`MusicRecording` & `BreadcrumbList` JSON-LD, ISRC & ISO duration metadata, tracklist preview, streaming CTAs, and `ReleaseCard` integration.
- **Sync Licensing & Catalog Hub (`/[lang]/sync`):** Filterable commercial sync licensing catalog (`SyncCatalogClient.tsx`) by division, genre/mood, and stems/instrumental availability with `Service` JSON-LD and direct clearance inquiry actions.
- **A&R Demo Submission Portal (`/[lang]/demos` + `/api/demos` + `DemoSubmissionsViewer`):** Turnstile-verified, Zod-validated demo submission workflow writing to Firestore `demo_submissions` with an authenticated Admin Control **A&R Demo Inbox** viewer.
- **Artist Press EPK & Knowledge Graph Identifiers:** Added `spotifyUrl`, `appleMusicUrl`, `wikidataUrl`, `musicBrainzId`, `bookingEmail`, `epkBioShort`, and manual release `isrcCode`/`duration` fields in `ArtistEditor` with Knowledge Graph `sameAs` JSON-LD enrichment and an interactive Press & Booking EPK bar in `ArtistSeoBio`.
- **On-Demand YouTube Spotlight Dock (`SpotlightPlayerWrapper` + `SpotlightPlayer`):** Replaced fake 300ms simulation timer with an interactive, expandable YouTube Nocoookie IFrame audio/video dock loaded strictly after user playback interaction.

### Changed
- **Rebrand to `ASAP MUSIC LABEL`:** Updated `ASAP LABEL` across roster config (`src/lib/artists.ts`), SEO divisions (`src/lib/seo.ts`), homepage, label pages, OpenGraph images, `llms.txt`, `llms-full.txt`, SearchModal, SettingsEditor, seed endpoint, and Admin Control defaults while maintaining lookup compatibility for legacy `ASAP LABEL` Firestore documents.
- **Admin Control & Editor Overhaul:** Rewrote `DiscoverArticleEditor.tsx` to Light Studio Tailwind styling, preserved `createdAt`, added slug validation, added auto-revalidation + auto-IndexNow pings, fixed Tiptap SSR (`immediatelyRender: false`), button `type="button"`, and external `content` synchronization, restored YouTube `songs` merging in `ArtistEditor` release fetching, and added `revalidate` calls to `LabelEditor` & `ArtistReorder`.
- **Streamlined Artist Profile Layout:** Removed `ArtistStudioBar` (`AudioWaveform` telemetry/share strip) from all 9 artist page templates (`DefaultArtistPage`, `HannaPage`, `KagiPage`, `MeanPage`, `MochixPage`, `NevermorePage`, `RezzoMcWizzartPage`, `UnseenPage`, `YeqinghePage`) to keep focus on the Artist Hero, EPK/Streaming links, and Discography.
- **SEO, Performance & Routing Upgrades:** Moved Google Fonts from blocking CSS `@import` in `globals.css` to `next/font/google` in `[lang]/layout.tsx`; removed `?ref=` query strings from crawlable internal `<Link>` elements and `autoLinker.ts`; added `noindex, follow` on thin auto-generated `/discover/[slug]` fallback pages and excluded raw `discovery_sitemap_queue` entries from `sitemap.ts`; deduplicated `Organization` schema; escaped all `<script type="application/ld+json">` payloads via `safeJsonLdStringify`; added 8s timeout in `ytmusic-api.ts`; shared cached fetchers (`getCachedAllLabels`, `getCachedPublishedArticles`, `getCachedArticle`, `getCachedDiscoveryQueue`) across sitemap, feeds, and search.

### Fixed
- **Security & Auth:** Gated `/api/seed-settings` behind `verifyAdminRequest` (removed public unauthenticated `GET` handler), fixed Turnstile widget reset on login failure, and validated external platform URLs in `PlatformLinks.tsx`.
- **UI/UX & Telemetry:** Fixed `/api/track` Firestore `undefined` field crash (`browser`/`os`/`deviceType`), fixed `Overview.tsx` geo field names (`cityName`/`countryName`/`countryCode`) and mutually exclusive visitor counting, fixed invisible headings on light artist themes (`DefaultArtistPage` CSS tokens + `.tiptap-content` inherit), fixed Satori-incompatible CSS in `opengraph-image.tsx` routes, upgraded `RelatedArtists` to fetch live merged roster images, and removed `/api/search` Firestore full-scan latency.

## [0.2.0] - 2026-11-13
### Security
- **Admin Migration (`/admin-control`):** Renamed `/cms` to `/admin-control` and `/api/cms/*` to `/api/admin-control/*`; hard-blocked legacy `/cms` paths with `404` in `src/middleware.ts`.
- **Edge Firebase JWT Auth:** Added Web-Crypto RS256 Firebase ID token verification (`src/lib/admin-auth.ts`) and `adminFetch()` client helper (`src/lib/admin-client.ts`), protecting `/api/admin-control/fetch-yt`, `/api/revalidate`, `/api/indexnow`, `/api/seed-settings`, and `/api/seed-artists`.
- **Strict HTML Sanitizer & Turnstile Hardening:** Replaced regex HTML filter with tag/attribute/protocol allowlist in `src/lib/sanitize.ts` (applied to `ArtistSeoBio` and legal pages); removed dummy Turnstile production bypass and test-secret fallback in `src/app/api/verify-turnstile/route.ts`.
- **Input Validation:** Validated YouTube release IDs (`/api/ytmusic/release`), search query bounds (`/api/search`), and pSEO slug pattern (`src/lib/pseo-queue.ts`); fixed `rezzomcwizzard` typo in `src/lib/ytmusic-api.ts`.

### Added
- **Official Artists Roster Index (`/[lang]/artists`):** Implemented missing `/artists` route (`src/app/[lang]/artists/page.tsx` + `ArtistsRosterClient`) with division tabs, keyword search, and Record-Label structured data.
- **Shared Artist Studio UX (`src/components/artists/ArtistExperience/`):** Added adaptive light/dark sticky `ArtistTopNav` (fixing invisible white logo on light themes), `ArtistStudioBar`, and filterable `ArtistDiscography` across all 9 artist page templates.
- **Cloudflare Workers Hosting (`@opennextjs/cloudflare`):** Added `open-next.config.ts`, `wrangler.jsonc`, `.dev.vars.example`, Cloudflare native geo headers in `/api/track`, and `images: { unoptimized: true }`.
- **Admin IndexNow Pinger & UX Indicators:** Added `Ping IndexNow` tool in Admin Control Overview with Red/Yellow notification dots per project conventions.

### Changed
- **Record-Label SEO Overhaul:** Added `src/lib/seo.ts`, localized homepage/roster/artist/label metadata + `OG_LOCALE_MAP`, enriched JSON-LD `@graph` (`Organization` + `subOrganization` divisions + `MusicGroup`/`MusicAlbum`/`MusicRecording`), removed fake hardcoded `MusicEvent` schema, removed `openGraph.images: []`, and added `lang` prefixing across `ArtistCard`, `ArtistGrid`, `discover`, `labels`, `terms`, `privacy`, and `sitemap.ts`.
- **Artist Data Completeness:** Merged YouTube Music `songs.results` (`category: 'Song'`) with Singles/Albums and added crash-safe date parsing (`toValidDate`) on `src/app/[lang]/artists/[slug]/page.tsx`.
- **Submit System Archived:** Exported all `/submit` and `DistributionCTA`/`DistributionViewer` files to `archives/submit-system-backup.zip` and removed live submission routes and references.

## [0.1.1d] - 2026-09-14
### Fixed
- Fixed an issue where the `ArtistGrid` layout broke into a single column because the `Reveal` animation wrapper was incorrectly placed inside the CSS grid container instead of outside it.
