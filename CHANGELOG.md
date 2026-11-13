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
