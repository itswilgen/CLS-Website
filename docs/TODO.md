# To do

## Now (Phase 1: still layout)
- [x] Phase 1 questions answered: defaults (labelled placeholders, 3 batches, picker logic in Phase 3, Three.js hero)
- [x] Batch 1: header + mobile menu, hero (still 3D render), Feel the bass, Light show
- [x] Batch 1 reviewed and committed
- [x] Batch 2: Build your show (choices + summary), Gear and rentals (tabs + packages), Events gallery (swipe row)
- [x] Batch 2 reviewed and committed
- [x] Batch 3: How it works (cue sheet), FAQ (6 draft answers) and towns, Book CLS form (not connected) + footer
- [x] Batch 3 reviewed and committed. Phase 1 gate met 2026-12-08
- [x] Phase 2 defaults approved: flat crowd shapes, no sound until Phase 3, "CLS." wordmark until the logo, batches A/B/C
- [x] Phase 2 batch A: pinned hero (400vh, 250vh on phones), truss draws as blueprint lines, speakers rise and drop, moving heads switch on one by one, title at the last cue
- [x] Batch A approved and committed
- [x] New requests 2026-12-08 planned with defaults: standby screen, LED wall, DJ booth, beam motion with 5-second alternating colours, official logo, smoother scroll
- [x] Batch B: official logo (header, menu, footer, favicon, standby), logo colours as secondary tokens, Lenis smooth scroll, standby screen
- [x] Batch B approved and committed
- [x] Batch C built: LED wall, DJ booth + silhouette, beam sweeps, colours change every 5 s and alternate, "Pause show" button, cue headlines, haze, crowd shapes, camera pull-back
- [x] Batch C extras (requested 2026-12-08): moving heads redrawn like the reference photo (base, U-yoke, round head, lens with hot centre), truss corner elbows and floor plates, small CLS logo on the bottom line-array box and the top bass box, scroll-linked fade for the standby screen and the headlines. Dev close-up at /fixture
- [x] Real 3D people: Mixamo chosen. Loader built (DJ + 8 people on desktop, 4 on phones; the DJ silhouette stays until the files load), dev converter at /people-convert (dev server only)
- [x] Mixamo files downloaded into `brand/3d/mixamo/` (Remy as DJ; James, Megan, Louise in the crowd; moves: Just Listening, cheering, clapping, two dances) and converted to `public/people/` (about 2.5 MB per person, 11 MB in all, loaded after the page)
- [x] Converter fixes: shared vertices, 512 px JPEG colour maps, no bump maps; one bone naming for all skeletons; each move's hip height fitted to the body (Remy is twice the others' size)
- [x] 2D silhouette audience removed (Wilgen's request, 2026-12-08); only the real 3D people stay
- [x] Batch C and extras approved and committed (2026-12-08)
- [ ] Later (batch D speed test): if 11 MB is too slow on a mid-range phone, load fewer people on phones or swap to lighter characters
- [x] Batch D decisions (2026-12-08): English preloader line; still picture for reduced motion and no-3D phones (no 3D download); on phones the people load when the show is near (lights cue); phone speed test moved to the end, when the whole site is done
- [x] Batch D approved and committed (2026-12-08): sound-check preloader (fader + meter, 2 logo flashes, 2.5 s max, once per visit), still hero pictures in `public/stills/` (made at /hero-still, dev only) for reduced motion and no-WebGL, people load at the lights cue on phones, phone render at 1.25x
- [x] Phase 3 plan and decisions (2026-12-08): 3 batches; draft package rule (marked for CLS); own 3D fixture pictures in the light show; Web Audio stings; header hides on scroll down
- [x] Phase 3 batch A approved and committed (2026-12-08): 02 cone kicks 8 times and the wave draws as you scroll; 03 pinned light show (300vh, 200vh on phones), each colour floods out from its fixture, giant words slide, fixtures turn; four fixture pictures made at /fixture-shots (dev only, generic fixtures, not CLS gear)
- [x] Phase 3 batch B approved and committed (2026-12-08): draft rule in `src/lib/recommendPackage.ts` (crowd → package, outdoor and concerts one step up, capped at Concert), stage sketch grows with the package, package card ("Ask for a quote", "CLS confirms" note), "Ask about this package" fills event type, crowd size and message in the booking form (never overwrites the visitor's own message)
- [x] Phase 3 batch C decisions (2026-12-08): each lighting cue plays once per visit; sounds at the hero cues and the section cues
- [x] Phase 3 batch C approved and committed (2026-12-08): lighting cues before 02, 04, 06 (`src/components/LightingCues.tsx`), sounds made in code (`src/lib/sound.ts`), header hides on scroll down
- [x] Phase 4 plan and decisions (2026-12-08): 4 batches; Web3Forms; Cloudflare Pages hosting; cookieless analytics; gallery keeps placeholders
- [x] Phase 4 batch A approved and committed (2026-12-08): checks in `src/lib/bookingForm.ts`, errors under each field (focus goes to the first), Sending / Thank you / not sent states, hidden `company` honeypot, 3 s minimum fill time, privacy notice, `.env.example`
- [ ] CLS confirms the privacy notice: how long inquiries are kept, and the contact for requests to see or delete details
- [x] Phase 4 batch B approved and committed (2026-12-08): pinned gallery on desktop, photo setup + /photo-prep (dev only, strips GPS), contact buttons from `contactFacts`, `track()` for clicks and sent inquiries; 12 real CLS photos as posters (title, 01 / 12, photo credit), each at its own shape
- [x] Extras approved and committed (2026-12-09): text effects (flicker, LED labels, lines, words, poster titles), cursor spotlight, magnetic buttons, background glow, sound rings and wave lines, sliding red nav underline (click, scroll and hover). Then Phase 4 batch C (SEO, share picture, headers): its 3 questions (web address, share photo, Google Business Profile) are still open
- [x] Phase 4 batch C approved and committed (2026-12-09, abb082e): share picture, share tags, LocalBusiness JSON-LD, robots.txt, sitemap.xml (with SITE_URL), security headers, home-screen icon
- [x] Phase 4 batch D approved and committed (2026-12-09): Lighthouse mobile 95 / 100 / 100 / 100, accessibility and release checks pass, the ?fps meter, `docs/PHONE_TEST.md`, and the gallery pinned on phones too
- [x] First deploy on Cloudflare Pages (2026-12-09): https://cls-website-4nt.pages.dev, built from GitHub `main` (itswilgen/CLS-Website, private). Checked live: all security headers, caching, title and JSON-LD, the full page at 1440 and 375 px with nothing blocked and no console errors
- [ ] Unknown addresses (like /no-such-page or /sitemap.xml) answer "200" with the home page, because Pages serves index.html when there is no 404.html. Search engines may count these as duplicate pages; a real 404 page would fix it
- [ ] At launch: set `SITE_URL` in Cloudflare Pages (build settings), then check the share preview with Facebook's Sharing Debugger and the headers with securityheaders.com
- [ ] Phase 5: choose the click-counting tool (Cloudflare Web Analytics counts visits only): Cloudflare Zaraz (needs the domain on Cloudflare) or Umami
- [x] `npm audit`: 0 vulnerabilities (2026-12-09). npm here uses a mirror (registry.npmmirror.com) that has no audit service, which is why it failed on 2026-12-08. Fixed 2026-12-09: the project's `.npmrc` now uses the official registry, so plain `npm audit` works
- [ ] Wilgen creates a free Web3Forms account and puts the access key in `.env` (never in git)
- [x] Android speed test passed (2026-12-09, Wilgen's phone, Chrome): avg 60, low 45 fps (goal: low 45+). Right at the line, so re-test after any heavy change. The first run showed "low 0" because the meter counted locked-screen time; fixed
- [ ] Note which phone model the speed test ran on (for the record)

## Waiting on Wilgen / CLS
- [x] Official CLS logo received (480px JPG), redrawn as SVG
- [ ] Ask CLS for the original logo file (AI, SVG or PDF)
- [x] Phone, Facebook page and email received (2026-12-09); Messenger, Call, SMS and Email buttons are live
- [ ] Contact facts still missing: address in Bindoy, years in business
- [ ] Confirm the services list and the towns served (see `CONTENT.md`)
- [ ] CLS confirms the 6 FAQ draft answers (see `CONTENT.md` → FAQ drafts)
- [ ] Gear brands and models (speakers, mixer, moving heads, LED wall)
- [x] Package names and prices from the CLS price list (2026-12-09): `src/content/packages.ts`, shown in 05 Packages (group tabs, each a coverflow of its packages with stage drawings; earlier one table; the gear list was removed 2026-12-09), in Build your show and in the FAQ
- [ ] CLS confirms: the missing Package 2, the LED wall sizes that differ between posters, "Cotejar's" vs "Cotejar", the mixer models (`docs/CONTENT.md`)
- [ ] CLS confirms the draft package rule (event type + venue; crowd size removed 2026-12-09): indoor → Standard 3, fiesta → Package 1, concert → Package 3; outdoor → Outdoor 1, fiesta → Outdoor 2, concert → Outdoor 3 (`src/lib/recommendPackage.ts`)
- [x] Booking form: "Package" (every package and price, grouped, or "Not sure yet") replaced "Crowd size" (2026-12-09); the email says e.g. "Gold (₱49,500)"
- [ ] AI videos from `docs/VIDEO_PROMPTS.md` (#1 speaker cone, #2 four fixture clips), into `brand/video/`
- [x] 13 real event photos received (2026-12-08); 12 used in the gallery
- [ ] Town and month for each gallery photo (`src/content/site.ts` → gallery)
- [ ] FDS (photographer) says OK to use their 3 photos, with the credit
- [ ] Original, bigger photo files from CLS and FDS (the Facebook copies are small)
- [x] Official spelling: "Cotejar" (Wilgen, 2026-12-09); changed everywhere, share picture remade
- [ ] Overlord font files (.otf/.woff2) and the web license, into `brand/fonts/`
- [ ] Domain name (if any)
- [ ] Ask CLS: do they have a Google Business Profile (Google Maps listing)? If not, CLS makes one with their own Google account:
      google.com/business → add the business name and category (for example "Audio visual equipment rental service"),
      Bindoy as the area served, the phone 0961 468 4737 and the website once it is live; Google then sends a code to verify it.
      It often matters more than the website for searches like "sound rental Bindoy".

## Next (Phase 1)
- [ ] Layout shell and the 10 still sections
- [ ] Content data files in `src/content/`

## Done
- [x] 2026-12-08: reference video studied, plan agreed, defaults chosen
- [x] 2026-12-08: project folder, `CLAUDE.md`, `AGENTS.md` and docs created
- [x] 2026-12-08: storyboard and design approved
- [x] 2026-12-08: app scaffolded, tokens + fonts + token preview page built (5 tests pass, build within budget)
- [x] 2026-12-08: Phase 0 gate met, the token preview page was approved, first commit made
