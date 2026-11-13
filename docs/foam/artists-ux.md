# Artists Roster & Individual Artist UX/UI System

Fixes and studio-grade UX upgrades introduced for `/[lang]/artists` and `/[lang]/artists/[slug]` in `v0.2.0`.

## Official Roster Index (`src/app/[lang]/artists/page.tsx`)
- Resolved the missing `/artists` route (`404`) by implementing the dedicated localized Roster Index backed by `getMergedOrderedRoster()` (`src/lib/artist-helpers.ts`).
- `ArtistsRosterClient.tsx` provides live keyword search, interactive filter tabs across all 6 Record Label Divisions (`LABEL_DIVISIONS`), animated `AudioWaveform` telemetry, and localized `ArtistCard` grid tiles linking directly to `/${lang}/artists/[slug]`.

## Shared Artist Studio System (`src/components/artists/ArtistExperience/`)
- **`ArtistTopNav.tsx`:** Adaptive light/dark sticky glass navigation bar resolving invisible white logo defects on light artist themes (`mochix`, `mean`, `hanna`, default), paired with structured breadcrumbs (`Home / Artists / Artist Name`), division badge link, and `LanguageSwitcher`.
- **`ArtistStudioBar.tsx`:** Studio telemetry bar surfacing Label Division, Genre, Release Count, Latest Release Year, live `AudioWaveform`, and primary streaming CTA (`getPrimaryListenUrl`).
- **`ArtistDiscography.tsx`:** Client-side category filter tabs (`All`, `Songs`, `Singles`, `EPs`, `Albums`) wrapping `ReleaseCard`.

## Stability & Data Fixes
- **Top Tracks Merged:** `src/app/[lang]/artists/[slug]/page.tsx` now merges `ytArtist.songs?.results` (`category: 'Song'`) alongside Singles, EPs, and Albums so Latest Tracks sections always populate.
- **Safe Date Parsing:** `toValidDate` / `toIsoDate` prevents invalid manual release dates from crashing SSR (`RangeError: Invalid time value`).
- **Accessibility & Semantics:** `YeqinghePage` artist name uses proper `<h1>`; `KagiPage` label badges link to division pages; `ReleaseCard` supports `Escape` key modal close; `ArtistSeoBio` and legal pages sanitize HTML through strict `sanitizeHtml()` (`src/lib/sanitize.ts`).

## Related Notes
- [[index]]
- [[seo]]
- [[cloudflare]]
