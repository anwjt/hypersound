# Artists Roster & Individual Artist UX/UI System

Fixes and studio-grade UX upgrades introduced for `/[lang]/artists` and `/[lang]/artists/[slug]` in `v0.2.0`.

## Official Roster Index (`src/app/[lang]/artists/page.tsx`)
- Resolved the missing `/artists` route (`404`) by implementing the dedicated localized Roster Index backed by `getMergedOrderedRoster()` (`src/lib/artist-helpers.ts`).
- `ArtistsRosterClient.tsx` provides live keyword search, interactive filter tabs across all 6 Record Label Divisions (`LABEL_DIVISIONS`), animated `AudioWaveform` telemetry, and localized `ArtistCard` grid tiles linking directly to `/${lang}/artists/[slug]`.

## Shared Artist Studio System (`src/components/artists/ArtistExperience/`)
- **`ArtistTopNav.tsx`:** Adaptive light/dark sticky glass navigation bar resolving invisible white logo defects on light artist themes (`mochix`, `mean`, `hanna`, default), paired with structured breadcrumbs (`Home / Artists / Artist Name`), division badge link, and `LanguageSwitcher`.
- **`ArtistDiscography.tsx`:** Client-side category filter tabs (`All`, `Songs`, `Singles`, `EPs`, `Albums`) wrapping `ReleaseCard`. Note: `ArtistStudioBar.tsx` was detached from the 9 individual artist templates in `v0.3.0` to streamline the hero-to-discography flow.

## Smart Links, Sync Catalog & Spotlight (`v0.3.0` -> `v0.3.2`)
- **Smart Link Pages (`src/app/[lang]/releases/[slug]/page.tsx`):** Individual release pages accessible from `ReleaseCard` modal with tracklist, ISRC, ISO duration, streaming CTAs, and ShareButtons.
- **Sync Licensing Hub (`src/app/[lang]/sync/page.tsx` + `SyncCatalogClient.tsx` + `sync.module.css`, updated `v0.5.1`):** Redesigned in native dark-editorial CSS Module styling (`sync.module.css`) matching `artistsRoster.module.css`, localized across `en`/`th`/`zh`/`ko`, with imprint and genre filters built strictly from real catalog metadata. Direct `mailto:` CTAs render only when an artist has a real `bookingEmail` configured (non-existent `contact@hypersound.space` fallback removed), routing visitors primarily to official artist catalog profiles (`/${lang}/artists/${slug}`) and verified streaming links.
- **Archived Demo Portal (`archives/demos-submit-backup.zip`):** Demo submission portal and admin viewer archived in `v0.3.2`.
- **Press EPK & Contrast Fixes (`ArtistSeoBio.tsx` + `default.module.css`):** Copyable press bio, optional `bookingEmail` display (only when explicitly configured on artist records), Wikidata badge, and light-mode heading contrast fixes.
- **Global Spotlight Dock (`SpotlightPlayerWrapper.tsx` + `SpotlightPlayer.tsx`):** On-demand collapsible YouTube Nocoookie playback bar mounted across public routes.

## Stability & Data Fixes
- **Top Tracks Merged:** `src/app/[lang]/artists/[slug]/page.tsx` merges DB releases, manual releases, YT `songs`, `singles`, and un-truncated `albums` (`enriches` first 8, keeps remaining).
- **Exact Division Matching:** `src/app/[lang]/labels/[slug]/page.tsx` & `RelatedArtists.tsx` match via `getLabelSlug()` so sub-divisions under `ASAP MUSIC LABEL` (`M3AN division`, `Kagi Division`) filter accurately.
- **Search Modal & Platform Links:** `SearchModal.tsx` queries `/api/search` (backed by cached fetchers) live; `PlatformLinks.tsx` validates `https?://` links with text fallbacks.

## Related Notes
- [[index]]
- [[seo]]
- [[cloudflare]]
