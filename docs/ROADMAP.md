# Roadmap

Status: **proposal, written 2026-12-08.** Wilgen confirms the storyboard and design before work goes past Phase 0.

```
Phase 0 ──▶ Phase 1 ──▶ Phase 2 ──▶ Phase 3 ──▶ Phase 4 ──▶ Phase 5
Setup       Still       3D stage    Section     Gallery,    Launch
& plan      layout      + story     motion      form, SEO
```

## Section status

| Section (see STORYBOARD) | Status |
|---|---|
| 00 Sound-check preloader | Done (batch D) |
| 01 Hero: the stage comes alive (3D) | Built (Phase 2 batches A–D); phone speed test after the whole site is done |
| 02 Feel the bass | Motion built (Phase 3 batch A); speaker video and facts still to confirm |
| 03 Light show (colour shifts) | Motion built (Phase 3 batch A); gear to confirm with CLS |
| 04 Build your show (package picker) | Built (Phase 3 batch B); package rule and package contents to confirm with CLS |
| 05 Packages | Done: group tabs, each a coverflow of its packages with stage drawings (replaced the table 2026-12-09; gear list removed 2026-12-09) |
| 06 Events gallery | Partial (still layout done) |
| 07 How it works | Partial (still layout done) |
| 08 FAQ + service area | Partial (still layout done, answers are drafts) |
| 09 Booking + footer | Partial (layout done, form not connected) |

---

## Phase 0: Setup and plan
**Goal:** everything needed before feature code.
- [x] Project folder, `CLAUDE.md`, `AGENTS.md`, docs
- [x] Reference video studied, frames saved in `docs/reference/`
- [x] Wilgen approves `STORYBOARD.md` and `DESIGN.md` (2026-12-08)
- [ ] Get the official logo (SVG or high-res PNG) into `brand/logo/`
- [ ] Fill the business facts in `CONTENT.md` (contacts, services, gear). Packages and prices done 2026-12-09 from the CLS price list
- [x] Scaffold: Vite 8 + React 19 + TS 7 + Tailwind v4 + GSAP + R3F + Lucide, oxlint, Vitest, `git init` (2026-12-08)
- [x] Design tokens in `src/styles/theme.css` and the fonts loaded (Saira Extra Condensed stand-in until Overlord arrives)
- [x] A token preview page: colours, type scale, buttons in all states, the lighting cue, a 3D beam check

**Gate:** Wilgen approves the storyboard, the design tokens and the token preview page.
✅ **Gate met 2026-12-08.** The logo and business facts are still open. They carry into Phase 1, which uses clear placeholders until they arrive.

## Phase 1: Still layout
**Goal:** the whole page built, with no scroll animation yet. Real content, responsive.
- [x] Layout shell: header (wordmark, nav, sound toggle, "Book now"), mobile menu, `main`, footer
- [x] All sections 01–09 as still layouts with real copy and placeholder art where photos are missing (3 batches done 2026-12-08; the 00 preloader belongs to Phase 2)
- [x] Mobile nav, focus states, skip link
- [x] Content data in `src/content/site.ts` (services, gear, packages, FAQ, towns)

**Gate:** Wilgen approves the layout at 375px and 1440px in the browser.
✅ **Gate met 2026-12-08.** Photos, logo, contacts and FAQ answers still come from CLS; placeholders stay until then.

## Phase 2: The 3D stage and the scroll story
**Goal:** the hero moment. The stage builds itself and lights up on scroll.
- [x] Scroll progress system: one pinned ScrollTrigger → a shared progress value → the 3D scene (batch A, `src/three/stageTimeline.ts`)
- [x] Stage parts: floor, truss (draws on as lines), speaker stacks, moving heads, beam cones, haze (batches A and C)
- [x] Camera path and light cues tied to scroll (see STORYBOARD 01)
- [x] Mobile scene (lighter: 1.25x render, people load at the lights cue) and a still picture for reduced motion and no WebGL (batch D)
- [x] Sound-check preloader (00) (batch D)
- [x] Standby screen before scrolling: official logo, "Standby", scroll hint (batch B)
- [x] Smooth scroll: Lenis on wheel and trackpad, synced to ScrollTrigger; off for reduced motion (batch B)
- [x] LED wall, DJ booth, real 3D DJ and crowd from Mixamo (batch C)
- [x] Beam sweeps; colours change every 5 s and alternate between heads; "Pause show" button (batch C)

**Gate:** smooth on a desktop (60fps) and on a mid-range Android (45fps or more). Wilgen approves the feel.
✅ **Feel approved 2026-12-08** (batches A–D). The Android speed test moves to the end, when the whole site is built (Wilgen's choice).

## Phase 3: Section motion
**Goal:** every section after the hero has its cinematic beat.
Plan (2026-12-08): batch A = 02 bass + 03 light show; batch B = 04 picker; batch C = section transitions, sound, header.
Decisions: draft package rule marked TODO(content) (crowd steps; outdoor and concerts move up one); our own 3D fixtures
rendered as pictures inside the giant words; sound made in code with Web Audio (0 KB); header hides on scroll down.
- [x] 02 Feel the bass: speaker cone pulse + waveform (batch A)
- [x] 03 Light show: page colour shifts red → sky → pink → yellow (batch A; colours flood out from the fixture)
- [x] 04 Build your show: event type + crowd size + venue → suggested package (draft rule, tested first); the stage sketch grows; "Ask about this package" fills the booking form (batch B)
- [x] Lighting-cue transitions between sections (blackout 0.2 s → spotlight opens 0.45 s) before 02, 04 and 06; once per visit, skipped on fast jumps, off with reduced motion (batch C)
- [x] Optional "Sound on" button (off by default) with short stings made in code (Web Audio, 0 KB): 4 hero cues + the 3 lighting cues + a confirm click (batch C)
- [x] Header hides on scroll down, shows on scroll up, near the top, with the menu open and on keyboard focus (batch C)

**Gate:** Wilgen approves. Reduced-motion version works everywhere.
✅ **Phase 3 approved 2026-12-08** (batches A–C).

## Phase 4: Gallery, booking, SEO, polish
**Goal:** ready for real visitors.
Plan (2026-12-08): batch A = booking form sends; batch B = gallery + contact buttons; batch C = local SEO + headers;
batch D = Lighthouse, accessibility, real-phone tests (incl. the Android speed test from Phase 2).
Decisions: Web3Forms for the form; hosting on Cloudflare Pages (Vercel's free plan is non-commercial only);
cookieless analytics for visits and contact-button clicks (Cloudflare Web Analytics counts visits only, so the
click tool is chosen at launch: Cloudflare Zaraz or Umami; `src/lib/track.ts` works with either); gallery keeps labelled
placeholders until CLS sends real photos.
- [x] 06 Events gallery: pinned sideways scroll on desktop, swipe on phones; photo setup (3 WebP sizes, lazy, alt text, made at /photo-prep, dev only); 12 real CLS photos as posters at their own shape, with title, counter and photo credit (batch B)
- [x] 09 Booking form → Web3Forms, with checks, errors under each field, sending/sent/failed states, honeypot, 3 s minimum fill time and privacy notice (batch A; needs the access key in `.env`)
- [x] Messenger, call and SMS buttons: real links from `contactFacts` in `site.ts`, off until CLS sends the facts; clicks counted by name only (batch B)
- [x] Real contact facts in (2026-12-09): Messenger m.me/clspro30, Call and SMS 0961 468 4737, and a new Email button (mailto with a subject line)
- [x] Extras before batch C (Wilgen's request 2026-12-09): text effects (headlines flicker on, LED-style labels, lines rise, words light up on scroll, poster titles rise), cursor spotlight and magnetic buttons (desktop with a mouse only), soft logo-colour background glow that drifts with the scroll, sound rings and 2 more wave lines at the speaker (drawn edge to edge), a sliding red underline in the header nav, speaker caption removed; all quieter than the hero, once, off with reduced motion (`src/components/TextFx.tsx`, `src/lib/textFx.ts`)
- [x] Local SEO (batch C, 2026-12-09): share tags and a 1200×630 share picture from CLS's own "Stage in blue" photo, LocalBusiness JSON-LD (town, towns served, phone, email, Facebook), robots.txt, sitemap.xml, home-screen icon; written into the HTML at build time (`tools/seoPlugin.ts`). The links that need the full address turn on when `SITE_URL` is set at launch
- [x] Security headers in `public/_headers` (batch C), checked in a local production preview with the same headers
- [x] Lighthouse and performance pass (batch D, 2026-12-09): mobile 95 / 100 / 100 / 100, desktop 98 / 100 / 100 / 100 (Performance, Accessibility, Best Practices, SEO), steady over repeated runs. Mobile was 48: text effects now set up a screen ahead instead of all at load, the glow waits for idle time, and the logo is preloaded (LCP 2.8 → 1.8 s). `npm run lighthouse` and `npm run lighthouse:desktop` (preview running)
- [x] Accessibility pass (batch D): axe WCAG 2.1 AA clean, keyboard walk, 320 px reflow, reduced motion (`npm run check:a11y`). Fixed: white text on red (bone was 4.4:1), the gear list structure, the date field's focus ring, and the words effect (gray to white, Wilgen's choice)
- [x] Release checks (batch D): `npm audit` 0 vulnerabilities (official registry), no secrets or dev pages in the build, form guards tested, headers checked again
- [x] Gallery on phones works like desktop (2026-12-09, Wilgen's request): pinned, slides sideways as you scroll, every photo the same height; no more gaps under wide photos
- [x] Android speed test (2026-12-09, `?fps`): avg 60, low 45 fps, gate met (right at the line)
- [ ] Real phones: the rest of the `docs/PHONE_TEST.md` checklist on Android (menu, form, contact buttons, landscape, Remove animations), and Safari on iPhone if possible — Wilgen

**Gate:** mobile Lighthouse Performance 85+, Accessibility 95+, SEO 95+. Full ship check passes.

## Phase 5: Launch
- [x] First deploy to Cloudflare Pages (2026-12-09): https://cls-website-4nt.pages.dev (HTTPS), every push to `main` redeploys
- [ ] Add a domain (if CLS has one)
- [ ] Submit to Google Search Console. Ask CLS to add the link to the Facebook page.
- [ ] Handover notes for CLS: how to change photos, prices and contacts

**Gate:** live, and CLS has signed off.

---

## How to build one section
1. Read its storyboard lines and the design rules.
2. Show Wilgen the planned output, then ask the questions that matter.
3. Write tests for any logic.
4. Build the still layout first (Phase 1 style), then add motion.
5. Add the reduced-motion and mobile versions.
6. Check in the browser at 375px and 1440px, and check the console.
7. Tick the task here and in `TODO.md`.

## Later (not v1)
- Booking calendar that shows taken dates (needs a backend: Laravel or Express + PostgreSQL)
- A content admin for CLS staff
- An English/Bisaya language switch
- Customer reviews pulled from the Facebook page (only real ones, with permission)

## Open questions
- Does CLS have a domain? If not, which name (for example `cotejarlightsandsounds.com`)?
- Overlord font: are the files and the web license available?
- Which towns does CLS really serve, and is there a travel fee?
