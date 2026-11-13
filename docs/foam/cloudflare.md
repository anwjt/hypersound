# Cloudflare Workers Hosting Architecture (`@opennextjs/cloudflare`)

Migration blueprint and runtime adaptations powering `hypersound.space` on Cloudflare Workers.

## Build & Deployment Pipeline
- **Adapter:** `@opennextjs/cloudflare` + `wrangler` (`nodejs_compat` + `global_fetch_strictly_public` compatibility flags).
- **Config Files:**
  - `open-next.config.ts`: `defineCloudflareConfig()`
  - `wrangler.jsonc`: Worker entry `.open-next/worker.js`, static assets binding `ASSETS` at `.open-next/assets`, self-reference service binding `WORKER_SELF_REFERENCE`.
  - `.dev.vars.example`: Local development secrets template for Wrangler preview.
- **NPM Scripts:** `build:cf`, `preview:cf`, `deploy:cf`, `cf-typegen`.

## Platform Adaptations
- **Images (`next.config.ts`):** `images.unoptimized: true` disables Next's standalone `/_next/image` optimization server; `ReleaseCard` / `useDarkestColor.ts` reads source cover URLs directly with `crossOrigin="anonymous"`.
- **Analytics (`src/app/[lang]/layout.tsx`):** Removed `@vercel/analytics` and `@vercel/speed-insights` and `next-sitemap`; added optional Cloudflare Web Analytics beacon controlled by `NEXT_PUBLIC_CF_ANALYTICS_TOKEN`.
- **Edge Geolocation (`src/app/api/track/route.ts`):** Replaced blocking external `freeipapi.com` network calls with Cloudflare's zero-latency request headers (`cf-connecting-ip`, `cf-ipcountry`, `cf-ipcity`, `request.cf`).
- **YouTube Music Subrequest Guard (`src/lib/ytmusic.ts`):** Wrapped `fetchYTMusicArtist` (1800s TTL) and `fetchYTMusicRelease` (3600s TTL) in `unstable_cache`, capped album enrichment batches, and prevented Workers subrequest limits during SSR.
- **JWT Verification (`src/lib/admin-auth.ts`):** Uses Web Crypto (`crypto.subtle`) RS256 verification instead of Node-native Firebase Admin SDKs.

## Related Notes
- [[index]]
- [[admin-control]]
- [[seo]]
