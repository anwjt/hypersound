# Admin Control System (`/admin-control`)

Architecture and security model for Hypersound Music's administrative dashboard after migrating away from `/cms` in `v0.2.0`.

## Route Migration & Isolation
- **Admin Dashboard:** Moved from `/cms` to `/admin-control` (`src/app/admin-control/`).
- **Admin APIs:** Moved from `/api/cms/*` to `/api/admin-control/*` (e.g., `/api/admin-control/fetch-yt`).
- **Legacy Hard-Block:** `src/middleware.ts` immediately returns `404 Not Found` for `/cms` and `/cms/*`, preventing scanner enumeration and locale redirect leaks.
- **Indexer Exclusion:** Excluded from `robots.txt` (`src/app/robots.ts`) and `Tracker.tsx` / `PlatformMarqueeWrapper.tsx`.

## Zero-Trust Auth & CSRF Defense
- **Turnstile Pre-Gate:** Client login (`src/app/admin-control/login/page.tsx`) verifies Cloudflare Turnstile before Firebase Authentication proceeds.
- **Backend Token Verification:** `src/lib/admin-auth.ts` provides Cloudflare Workers-compatible RS256 Web-Crypto verification of Firebase ID tokens (`Authorization: Bearer <token>`), fetching Google's JWKS keys cleanly without Node-only `firebase-admin` native binaries.
- **Same-Origin Guard:** `isSameOriginRequest(req)` rejects cross-site mutation requests on sensitive routes.
- **Client Helper:** `src/lib/admin-client.ts` exports `adminFetch()` to attach current Firebase user ID tokens automatically across admin UI actions (`ArtistEditor`, `SettingsEditor`, `Overview`, IndexNow pinger).

## Protected Endpoints
- `POST /api/admin-control/fetch-yt` — Requires `verifyAdminRequest` + `isSameOriginRequest` (album enrichment capped to 12).
- `POST /api/revalidate` — Requires `verifyAdminRequest(req, process.env.REVALIDATION_SECRET)` (public `?tag=...` bypass removed).
- `POST /api/indexnow` — Requires `verifyAdminRequest`, strictly validates submitted URLs belong to `https://hypersound.space`.
- `POST /api/seed-settings` & `POST /api/seed-artists` — Gated via `verifyAdminRequest` + `ADMIN_SEED_SECRET` (`dev-seed-admin` allowed strictly in `NODE_ENV=development`).

## UI Feature Indicators (`AGENTS.md`)
- **Red Dot (New):** `[Ping IndexNow]` action in Overview sidebar.
- **Yellow Dot (Updated):** Overview, Artists, Discography, and Settings tabs.

## Related Notes
- [[index]]
- [[turnstile]]
- [[cloudflare]]
- [[seo]]
