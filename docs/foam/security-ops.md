# Root Security, Firestore Rules & UX Boundaries

Infrastructure, HTTP security, database rules, and App Router error/loading handling added in `v0.4.0`.

## Cloud Firestore Security (`firestore.rules`)
- **Public Read Catalog:** `artists`, `labels`, `releases`, `app_settings`, `settings`.
- **Draft Isolation (`discovery_articles`):** Unauthenticated visitors may only read `Published` articles; signed-in admins may read drafts and write articles.
- **Controlled Queue & Telemetry:**
  - `discovery_sitemap_queue`: Allows valid slug document creates matching `^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$` with `slug`/`lastModified` only; update/delete restricted to authenticated admins.
  - `page_views`: Allows telemetry `create` with required `path` + `createdAt`; reads, updates, and deletes restricted to authenticated admins.
- **Admin Requirement:** When `ADMIN_EMAILS` is unset, disable public user sign-ups in Firebase Authentication Console so only provisioned admin accounts can obtain Firebase ID tokens.

## HTTP Security Headers (`next.config.ts`)
- Enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` (allowing Firebase, Google Fonts, `youtube-nocookie.com`, IndexNow, and Cloudflare Insights), while scoping `Strict-Transport-Security` and CSP `upgrade-insecure-requests` strictly to `NODE_ENV === 'production'` so local HTTP development on Safari works cleanly.

## App Router Fallbacks & PWA
- **Root Fallbacks:** `src/app/not-found.tsx` and `src/app/global-error.tsx`.
- **Localized Boundaries:** `src/app/[lang]/not-found.tsx` (EN/TH/ZH/KO), `src/app/[lang]/error.tsx`, `src/app/[lang]/loading.tsx`.
- **Web App Manifest:** `src/app/manifest.ts` (`/manifest.webmanifest`).

## Related Notes
- [[index]]
- [[admin-control]]
- [[cloudflare]]

