# Hypersound Knowledge Graph (`v0.2.0`)

Root index of Hypersound Music architecture, hosting, security, and UX documentation.

## Core Modules
- [[admin-control]] — `/admin-control` dashboard, RS256 Firebase Auth, `/cms` 404 block, IndexNow pinger
- [[cloudflare]] — `@opennextjs/cloudflare`, `wrangler.jsonc`, Edge caching, `cf-*` geolocation
- [[artists-ux]] — `/artists` Roster Index, `ArtistExperience` studio UI, discography merging & dark/light nav fixes
- [[seo]] — Multilingual metadata, JSON-LD `@graph`, `sitemap.ts`, `feed.xml`, `llms.txt`
- [[turnstile]] — Cloudflare Turnstile verification gate for `/admin-control/login`

## Archived Systems
- Demo submission & distribution portal (`/submit`, `/api/submit-distribution`, `DistributionCTA`, `DistributionViewer`) archived cleanly in `archives/submit-system-backup.zip` as of `v0.2.0`.
