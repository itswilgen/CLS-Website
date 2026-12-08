# Security and privacy

The site is static (Vite build on Vercel) with one form. It stays small, but it still collects personal data
(names, mobile numbers), so the Philippine **Data Privacy Act (RA 10173)** applies.

## Booking form
- **Where it goes:** a form service that emails CLS (Web3Forms or Formspree), or a Vercel serverless function
  that sends the email (for example with Resend). Pick one in Phase 4. Write the choice here.
- **Validation:** checked in the browser (zod schema) **and** on the receiving side (the service rules or the function).
  - Name: 2–80 characters. Mobile: a Philippine format (`09XXXXXXXXX` or `+639XXXXXXXXX`).
  - Event date: today or later. Message: max 1,000 characters. Plain text only. Strip HTML.
- **Spam:** a hidden honeypot field, a minimum fill time, and the provider's rate limit (or a rate limit in the function).
- **No data stored on our side** in v1. Nothing goes to `localStorage` except an unsent draft, which is cleared after sending.

## Privacy (RA 10173)
- A consent checkbox (not pre-ticked): *"I agree that CLS may use my details to reply to this inquiry."*
- A short privacy notice: what is collected, why (to reply and quote), who sees it (CLS only),
  how long it is kept, and how to ask for deletion (the CLS contact).
- Personal data never goes in URLs or query strings. Tracking events (clicks) carry no personal data.
- Photos that show guests' faces are used only with CLS's permission.

## Secrets
- Keys live in `.env` and the Vercel project settings. `.env*` is in `.gitignore`. Add a `.env.example` with names only.
- Only values that are safe to be public may use the `VITE_` prefix (they end up in the browser bundle).
  A form-service "access key" meant for public forms is fine. An email API key is **not**; it stays in a serverless function.

## Headers (Vercel `vercel.json`)
- `Content-Security-Policy`: self, plus only the form endpoint and the analytics domain. No inline scripts beyond the JSON-LD.
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy` (camera, microphone and geolocation off).

## Dependencies
- Install only well-known packages. Run `npm audit` before each release. Pin versions with the lockfile.
- No scripts from random CDNs. Fonts are self-hosted.

## Release check
- [ ] `npm audit` has no high or critical issues
- [ ] No secrets in the bundle (search `dist/` for key names)
- [ ] The form rejects bad input and spam (tested)
- [ ] The privacy notice and consent box are live
- [ ] Security headers are present (check with securityheaders.com after deploy)
