# Admin Control System (`/admin-control`)

Architecture and security model for Hypersound Music's administrative dashboard after migrating away from `/cms` in `v0.2.0`.

## Route Migration & Isolation
- **Dedicated Admin Subdomain (`v0.5.0`):** Admin Control now runs on `admin-control.<domain>` (e.g. `admin-control.hypersound.space`, or `admin-control.localhost:3000` locally; optionally override via `NEXT_PUBLIC_ADMIN_HOST`). `src/middleware.ts` rewrites `/` -> `/admin-control` and `/login` -> `/admin-control/login`, serves `Disallow: /` for `/robots.txt` on the subdomain, and adds `X-Robots-Tag: noindex, nofollow, noarchive`.
- **Main-Domain Hard-Block & `/admin` Shortcut (`v0.5.3`):** Direct requests to `/admin-control`, `/admin-control/*`, `/cms`, or `/cms/*` on the main domain immediately return `404 Not Found`. Visiting `/admin` (or `/admin/*` / `/<lang>/admin`) redirects (`307`, `noindex`) to `admin-control.<domain>` (or `admin-control.localhost:<port>` locally, honoring `NEXT_PUBLIC_ADMIN_HOST` in non-local environments).
- **Admin APIs:** `/api/admin-control/*` (e.g., `/api/admin-control/fetch-yt`), with `x-forwarded-host`-aware `isSameOriginRequest` validation.
- **Telemetry & External Links:** `Tracker.tsx` ignores `admin-control.*` hostnames; the dashboard `Live Site` link resolves back to the primary domain.

## Zero-Trust Auth & CSRF Defense
- **Direct Firebase Auth Login:** Client login (`src/app/admin-control/login/page.tsx`) authenticates directly via `signInWithEmailAndPassword` without Turnstile (removed in `v0.3.3`).
- **Backend Token Verification:** `src/lib/admin-auth.ts` provides Cloudflare Workers-compatible RS256 Web-Crypto verification of Firebase ID tokens (`Authorization: Bearer <token>`), fetching Google's JWKS keys cleanly without Node-only `firebase-admin` native binaries.
- **Same-Origin Guard:** `isSameOriginRequest(req)` rejects cross-site mutation requests on sensitive routes.
- **Client Helper:** `src/lib/admin-client.ts` exports `adminFetch()` to attach current Firebase user ID tokens automatically across admin UI actions (`ArtistEditor`, `SettingsEditor`, `Overview`, IndexNow pinger).

## Protected Endpoints
- `POST /api/admin-control/fetch-yt` — Requires `verifyAdminRequest` + `isSameOriginRequest` (enriches first 12 albums while preserving full discography).
- `POST /api/revalidate` — Supports both singular `{ tag, path }` and arrays `{ tags, paths }`, protected via `verifyAdminRequest`.
- `POST /api/indexnow` — Auto-triggered when saving published artists or Discover articles; requires `verifyAdminRequest`.
- `POST /api/seed-settings` & `POST /api/seed-artists` — Gated via `verifyAdminRequest` + `ADMIN_SEED_SECRET` (unauthenticated `GET /api/seed-settings` removed in `v0.3.0`).
- Demo inbox route (`/api/demos`) and `DemoSubmissionsViewer` archived to `archives/demos-submit-backup.zip` in `v0.3.2`.

## Editors & Telemetry Fixes (`v0.3.0`)
- **`DiscoverArticleEditor.tsx`:** Light Studio Tailwind styling, slug validation, preserves `createdAt`, auto-revalidates + pings IndexNow on Published save; parent dashboard keys component by article slug.
- **`TiptapEditor.tsx`:** `immediatelyRender: false`, `type="button"` on toolbar controls, syncs external `content` changes.
- **`ArtistEditor.tsx`:** Dynamic Tiptap import, `songs` merged in YT release fetch, Official Identifiers (`wikidataUrl`, `musicBrainzId`, `spotifyUrl`, `appleMusicUrl`, `bookingEmail`, `epkBioShort`) and manual release `isrcCode`/`duration`.
- **`Overview.tsx` & `/api/track`:** Mutually exclusive visitor counters and `countryName`/`cityName` display with dark-on-light badges.

## UI Feature Indicators (`AGENTS.md`)
- **Yellow Dot (Updated):** Overview, SEO Trends & Queue, Artist Roster, Label Divisions, and Settings tabs.

## UI/UX Architecture (`v0.5.2`)
- **Login Console (`src/app/admin-control/login/page.tsx` + `login.module.css`):** Styled explicitly in Light Studio Indigo & Slate tokens (fixing earlier undefined CSS custom property collisions from `globals.css` vs `cms.css` HSL triplets), with `onAuthStateChanged` session auto-redirect, password visibility toggle, Firebase Auth error translation, and subdomain-aware `Main Site` link.
- **Dashboard Shell (`src/app/admin-control/page.tsx`):** Responsive mobile slide-over drawer (`< lg`) with backdrop, live sidebar quick-search (`sidebarQuery`) filtering artists, labels, and articles, artist avatar/initial previews, and a contextual workspace breadcrumb (`← Overview` + optional live page preview).
- **Overview & Editors (`Overview.tsx`, `ArtistEditor.tsx`):** Unified Studio card surfaces, top quick-action buttons (`Add Artist`, `Reorder Roster`, `SEO Queue`), clickable `Recent Roster Updates`, and mobile-responsive 1/2-column editor grids.

## Related Notes
- [[index]]
- [[turnstile]]
- [[cloudflare]]
- [[seo]]
