# Hypersound Knowledge Graph (`v0.5.4`)

Root index of Hypersound Music (including `ASAP MUSIC LABEL`) architecture, hosting, security, and UX documentation.

## Core Modules
- [[homepage]] — Homepage hero (`HYPERSOUND LABELS`), Flagship Primary Imprint spotlight (`ASAP MUSIC LABEL` under Hypersound + sub-divisions), Roster Grid, Divisions Matrix
- [[security-ops]] — `firestore.rules`, Content-Security-Policy (CSP), Root & `[lang]` Error/404/Loading boundaries, Web Manifest (`manifest.ts`)
- [[admin-control]] — `admin-control.<domain>` subdomain isolation, Light Studio `DiscoverArticleEditor`, RS256 Firebase Auth, main-domain `/admin-control` & `/cms` `404` hard-block
- [[cloudflare]] — `@opennextjs/cloudflare`, `wrangler.jsonc`, Edge caching, `cf-*` geolocation (`null` safe fields)
- [[artists-ux]] — `/artists` Roster Index, `/releases/[slug]` Smart Links, `/sync` Catalog, `ArtistSeoBio` Press EPK, `SpotlightPlayer`
- [[seo]] — `ASAP MUSIC LABEL` branding, `safeJsonLdStringify`, `next/font/google`, `MusicAlbum`/`MusicRecording` & `Service` schema, clean URLs, `noindex` thin pSEO

## Archived / Removed Systems
- Legacy `/submit` distribution portal archived in `archives/submit-system-backup.zip`.
- Demo submission portal (`/[lang]/demos`, `/api/demos`, `DemoPortalClient`, `DemoSubmissionsViewer`) archived in `archives/demos-submit-backup.zip` (`v0.3.2`).
- Cloudflare Turnstile login challenge (`/api/verify-turnstile`, `@marsidev/react-turnstile`) removed in `v0.3.3` (see [[turnstile]]).
