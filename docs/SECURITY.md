# Security and privacy

The site is static (Vite build on Cloudflare Pages) with one form. It stays small, but it still collects personal data
(names, mobile numbers), so the Philippine **Data Privacy Act (RA 10173)** applies.

## Booking form
- **Where it goes:** **Web3Forms** (Wilgen's choice 2026-12-08). It emails CLS. Its access key is meant for public
  forms, so it may live in a `VITE_` variable. Wilgen creates the account himself; the key is tied to CLS's email.
- **Validation:** checked in the browser (our own small tested checks, no zod, to keep the bundle light) **and** by
  Web3Forms on the receiving side (its spam filter and limits).
  - Name: 2–80 characters. Mobile: a Philippine format (`09XXXXXXXXX` or `+639XXXXXXXXX`).
  - Event date: today or later. Message: max 1,000 characters. Plain text only. Strip HTML.
- **Spam:** a hidden honeypot field (`company`), a 3 s minimum fill time, and Web3Forms' own spam filter and limits.
  Bots get the normal thank-you message, so they learn nothing, and nothing is sent.
- **No data stored on our side** in v1. Nothing goes to `localStorage` except an unsent draft, which is cleared after sending.

## Privacy (RA 10173)
- A consent checkbox (not pre-ticked): *"I agree that CLS may use my details to reply to this inquiry."*
- A short privacy notice: what is collected, why (to reply and quote), who sees it (CLS only),
  how long it is kept, and how to ask for deletion (the CLS contact).
- Personal data never goes in URLs or query strings. Tracking events (clicks) carry no personal data.
- Photos that show guests' faces are used only with CLS's permission.

## Secrets
- Keys live in `.env` and the Cloudflare Pages project settings. `.env*` is in `.gitignore`. Add a `.env.example` with names only.
- Only values that are safe to be public may use the `VITE_` prefix (they end up in the browser bundle).
  A form-service "access key" meant for public forms is fine. An email API key is **not**; it stays in a serverless function.

## Headers (Cloudflare Pages `public/_headers`, built 2026-12-09)
- `Content-Security-Policy`: everything from this site only (`'self'`). No inline scripts and no eval (the JSON-LD block is data, not a script).
  Exceptions, each for a reason: `connect-src` adds `https://api.web3forms.com` (the booking form) and `blob:`;
  `img-src` adds `data:` and `blob:`. The 3D loader unpacks the textures inside our own GLB files as `blob:` links.
  `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`.
  Phase 5: add the cookieless analytics tool chosen at launch to `script-src` and `connect-src`.
- Fonts are never inlined as `data:` links (`build.assetsInlineLimit`), so `font-src` stays `'self'`.
- `Strict-Transport-Security` (1 year), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`,
  `Permissions-Policy` (camera, microphone, geolocation, payment and USB off).
- Cache: `/assets/*` 1 year immutable (hashed names); photos, stills and 3D people 30 days.
- Tested in `src/lib/headers.test.ts`. `npm run preview` sends the same headers (`tools/seoPlugin.ts`), so the policy is checked
  on this computer before launch: on 2026-12-09 the full page at 1440 and 375 px had no blocked items.
- Phone test over Wi-Fi (`PREVIEW_LAN=1`): the same headers minus the two that only work on https (the https upgrade and COOP).
  Only for the test on your own Wi-Fi; the live site always sends all of them.

## Dependencies
- Install only well-known packages. Run `npm audit` before each release. The project's `.npmrc` sets the official npm registry (this Mac's default is a mirror with no audit service), so the lockfile links work on Cloudflare too. Pin versions with the lockfile.
- Lighthouse is a dev dependency only (it brings puppeteer-core and axe-core, used by `tools/a11yCheck.mjs`); none of it ships to visitors.
- No scripts from random CDNs. Fonts are self-hosted.

## Release check
- [x] `npm audit` has no high or critical issues (0 of any kind, 2026-12-09)
- [x] No secrets in the bundle (searched `dist/` 2026-12-09: no keys, no source maps, no dev pages)
- [x] The form rejects bad input and spam (tested: field rules, honeypot, 3 s minimum)
- [ ] The privacy notice and consent box are live
- [x] Security headers written and checked locally with `npm run preview` (2026-12-09)
- [ ] Security headers are present on the live site (check with securityheaders.com after deploy)
