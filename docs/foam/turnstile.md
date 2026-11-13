# Cloudflare Turnstile Verification

Bot protection configuration protecting privileged authentication endpoints.

## Active Protected Flows
- `/admin-control/login` (`src/app/admin-control/login/page.tsx`) — Requires interactive Turnstile widget completion prior to Firebase email/password login.
- `/api/verify-turnstile` (`src/app/api/verify-turnstile/route.ts`) — Verifies tokens strictly against Cloudflare's `siteverify` endpoint using `TURNSTILE_SECRET_KEY` and extracts client IP from `cf-connecting-ip` / `x-forwarded-for`.

## Security Hardening (`v0.2.0`)
- Removed production dummy-token bypass and hardcoded test-secret fallback when `NODE_ENV !== 'development'`.
- Removed archived demo submission Turnstile integration (`/submit` moved to `archives/submit-system-backup.zip`).

## Related Notes
- [[index]]
- [[admin-control]]
- [[cloudflare]]
