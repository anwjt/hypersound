# Cloudflare Turnstile Verification (Removed in `v0.3.3`)

Bot protection via `@marsidev/react-turnstile` and `/api/verify-turnstile` was completely removed in `v0.3.3` per user request after both `/submit` and `/demos` portals were archived.

## Previous History
- **v0.2.0:** Hardened `/api/verify-turnstile` for production and archived `/submit` to `archives/submit-system-backup.zip`.
- **v0.3.2:** Archived `/demos` to `archives/demos-submit-backup.zip` and enforced live env keys.
- **v0.3.3:** Removed Turnstile UI, `/api/verify-turnstile`, and `@marsidev/react-turnstile` dependency; `/admin-control/login` now signs in directly via Firebase Authentication.

## Related Notes
- [[index]]
- [[admin-control]]
- [[cloudflare]]
