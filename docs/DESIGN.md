# Design spec

Status: **proposal, 2026-12-08.** Waiting for Wilgen's approval.

## Brief
- **Tone:** bold, nocturnal, confident.
- **Idea:** the website is a stage. It starts dark. CLS brings the sound and the light.
- **Style:** one direction only: *cinematic stage-night*. There's a lot of black, huge condensed type, and real light.
  It's not "neon AI": the light comes from the stage (beams, washes, photos), never from glowing UI borders.
- **Density:** spacious marketing page. Big type, lots of dark space.
- **Signature detail (the only one):** the **lighting cue**. Between major sections the screen blacks out for a beat,
  then a spotlight opens on the next section, like a light operator calling the next cue.

## Colour tokens

### Base (does 90% of the work)
| Token | Hex | Use |
|---|---|---|
| `ink-950` | `#0A0A0B` | Page background (tinted black, not pure #000) |
| `ink-900` | `#121214` | Raised surfaces |
| `ink-800` | `#1C1C1F` | Inputs, hover surfaces |
| `line` | `rgb(244 241 236 / 0.10)` | Hairline borders and dividers |
| `bone` | `#F4F1EC` | Main text on dark |
| `ash` | `#A39E98` | Secondary text on dark (7.8:1 on ink-950) |

### Brand red (the only UI accent)
| Token | Hex | Use |
|---|---|---|
| `signal` | `#E10600` | Primary buttons, selected chips and the red wash, always with `on-signal` text; large display words, active states |
| `on-signal` | `#FFFFFF` | Text on `signal` (5.0:1). Bone on signal is only 4.4:1, under AA for small text (found in the batch D check, 2026-12-09; a test scans for it) |
| `signal-bright` | `#FF3B30` | Small red text or icons on dark (5.6:1) |
| `signal-deep` | `#9E0400` | Pressed state |

Red text on `ink-950` is 4.0:1, so it's only for large text (24px+ bold, or any display size). Small red text uses `signal-bright`.

### Light colours (stage only)
| Token | Hex | Where |
|---|---|---|
| `light-sky` | `#4CFFFF` | Logo dot (cyan). Beams, washes, the "Sky" panel in the light show |
| `light-pink` | `#EE55D4` | Logo dot (magenta). Beams, washes, the "Pink" panel |
| `light-amber` | `#FCF948` | Logo dot (yellow). Beams, washes, the "Yellow" panel |

Changed 2026-12-08 to match the three dots in the official CLS logo. Ink text on each: 16.1 / 6.5 / 17.7 : 1 (AA). `src/styles/theme.test.ts` keeps CSS and `src/three/palette.ts` in step.

**Accent rule:** these three appear only as **light**: 3D beams, glow in photos, and the full-screen colour
washes in section 03. They are never used for buttons, borders, links or body text.
On a full colour wash, text is `ink-950` (sky 9.9:1, pink 6.6:1, amber 13:1). On the red wash, text is `bone`.

## Typography
| Role | Font | Notes |
|---|---|---|
| Display | **Overlord** (extra condensed sans) | Uppercase, line-height 0.85–0.9, tracking -0.01em |
| Display stand-in | **Saira Extra Condensed** 700–900 (OFL, self-hosted via Fontsource) | Used until the Overlord files and license arrive. Swapping is one token change. |
| Body / UI | **Manrope** variable (OFL, self-hosted) | 400 / 500 / 700. Body 16–18px, line-height 1.55, max 65ch |

Type scale (px): `12 · 14 · 16 · 18 · 24 · 32 · 48 · 72 · 120`, plus a fluid hero size
`clamp(72px, 18vw, 260px)`, and `text-giant` `clamp(128px, 34vw, 544px)` used only for the light-show words that
bleed off the edge. Numbers in specs and prices use `tabular-nums`.

Two families only. No italics in display.

## Shape, surfaces, depth
- **Radius scale:** `0` for big blocks and images (stage-hard edges), `2px` for buttons and inputs, `999px` only for chips and tabs.
- **Tabs** (05 Packages; `src/components/Tabs.tsx`): WAI-ARIA pill tabs, centered over the cards (Wilgen's request 2026-12-09). Selected: `bone` fill with `ink-950` text; others: `line` outline, `ash` text, white on hover. Arrow keys, Home and End move between tabs. The row wraps (no sideways scroll). Phones: 32px high, 11px text, two rows; 40px from tablets up.
- **Packages coverflow** (05 Packages, Wilgen's request 2026-12-09, replaced the table): one coverflow per group tab, never all packages at once. A group opens with its middle card in front (3 cards → the 2nd; 5 → the 3rd; 2 → the 2nd), the others to its left and right. The center cover faces forward with a `signal` red frame; side covers turn 58° toward it (`src/lib/coverflow.ts`), sit back in depth, and darken with distance; both edges fade into the dark. Each cover: stage drawing, group, name, price, LED wall / Sound / Lights / Mics / Extras (not included = red "No" in `signal-bright`, read as "No, not included"), mixer upgrades for band gear, and "Ask about this package" (center cover only; fills the booking form's Package, keeps the visitor's event type). Moves with ← → buttons, arrow / Home / End keys, swipe or drag (covers follow the finger), or a click on a side cover. No autoplay. WAI-ARIA carousel pattern: side covers are `aria-hidden`, a polite live line says "Gold, ₱49,500. 5 of 5". Glide 500 ms ease-out; none with reduced motion.
- **Cue boxes** (07 How it works, Wilgen's request 2026-12-09): one row of four boxes on every screen (phones too). The open box is 5× a narrow one (`flex-grow` 5 vs 1, basis 0, padding inside so the ratio is exact), with a `signal` border; narrow boxes show the cue number and the title sideways (long titles wrap to a second line). Hover, focus or tap opens a box; the last one opened stays open; Cue 01 starts open. Widens on `--ease-spring` (a damped spring traced with `linear()`, about 13% overshoot) over 900 ms; the text fades in after 150 ms. No motion with reduced motion. All text stays in the page for screen readers.
- **Separation:** hairline `line` borders, not shadows. The only "glow" in the site is real light in the 3D scene and photos.
- **Texture:** none, except a very light film grain over the hero canvas (it hides banding in the dark gradients).

## Layout
- 12-column grid, max width 1440px. Gutters: 16px (mobile), 24px (tablet), 40px (desktop).
- Spacing on a 4/8px scale: `4 8 12 16 24 32 48 64 96 128 192`.
- Text is left-aligned. Only the short hero lines are centred.
- Break the grid once on purpose: the giant words in the light show bleed off the screen edge.
- Breakpoints to check: 375, 768, 1280, 1440.

## Components (all states required)
Every interactive element has: default, hover, focus-visible (2px `bone` ring with a 2px offset), pressed, disabled, loading.
- **Primary button:** `signal` background, `on-signal` (white) text, uppercase Manrope 700, 14px, tracking 0.08em. Hover: a thin light sweep passes once. The background stays `signal`, because a lighter red would drop the text contrast below 4.5:1.
- **Ghost button:** `line` border, `bone` text. Hover: the border turns `bone`.
- **Chip** (event type picker): `line` border, `999px` radius. Selected: `signal` background.
- **Inputs:** `ink-800` background, `line` border, 2px radius, label always visible above (no placeholder-only labels). Error text in `signal-bright` with an icon.
- **Accordion (FAQ):** full-width rows split by hairlines. Lucide `Plus` rotates to an ×.
- **Icons:** Lucide only, 1.5px stroke, sizes 16 / 20 / 24. No emoji in the UI.

## Motion rules
- **Engine:** GSAP + ScrollTrigger for everything (scroll scenes and micro-interactions). Register plugins once.
- **Scroll:** native scroll. `scrub: 1` for story scenes. After fonts and images load, call `ScrollTrigger.refresh()`.
- **Pins:** the hero, the light show and the gallery pin on desktop and on phones. The gallery pins on phones too since 2026-12-09 (Wilgen's request: the swipe row left big gaps under the wide photos). Every gallery photo has the same height (50svh desktop, 44svh phones) and its own width, never cropped. With reduced motion the gallery is a native swipe row with the same equal heights and loose snapping.
- **Entrances:** 8–24px up + fade, 350–450ms, `power3.out`, stagger 50–70ms, once only.
- **Micro-interactions:** 150–200ms. Buttons press to scale 0.98.
- **Lighting cue (signature):** blackout 200ms, then a circular spotlight mask opens over 450ms (`power2.inOut`). Used about 4 times, not on every section.
- **Text effects (2026-12-09):** section titles flicker on letter by letter (under 1 s); eyebrow labels and gallery counters settle like an LED display (0.6 s); short texts rise line by line; one key sentence per section lights up word by word with the scroll; gallery poster titles rise letter by letter. Screen readers always get the plain text once (`FxText`).
- **Pointer (desktop with a mouse only):** a soft follow spot (bone at 7%) trails the mouse; primary buttons lean up to 6px toward it.
- **Only `transform`, `opacity`** (and sometimes `filter`/`clip-path` for the cue) are animated.
- **Reduced motion:** `gsap.matchMedia()` with `(prefers-reduced-motion: reduce)`. Show the final states, no pins, a still hero image, and no audio.
- **Background glow (2026-12-09, Wilgen's request):** 4 soft radial gradients behind the dark parts, one per logo colour (red 10%, sky 7%, pink 9%, yellow 6%). Plain gradients, no blur filter. They drift with the scroll and rest when you stop; still with reduced motion. Grey text keeps AA even where all 4 overlap (tested).
- **Sound section:** each kick sends a ring out from the speaker edge (3 in the air, red/sky/red, faint); 3 wave lines (red, sky, pink) are revealed left to right with a clip (not a dash trick, which breaks when the wave is stretched) while they come up the screen, the soft ones a little later; fully drawn they reach both edges.
- **Contact buttons (Messenger, Call, SMS, Email):** red outline (signal, 3.7:1 on the booking panel) and pill shape (rounded-full), Wilgen's request 2026-12-09. The only pill buttons; other buttons keep the sharp 2px corners.
- **Header nav:** a red underline (signal, 2px) slides to the link you click and then follows the section you are in (40% reading line). With a mouse it also slides to the hovered link (or the keyboard-focused one) and back on leave; hovering never changes the current link. The active link gets `aria-current="location"`. Transform only; no slide with reduced motion.
- **No** infinite floating blobs (blobs only move with the scroll), no constant pulsing UI, no parallax on body text.

## 3D stage look (Three.js / React Three Fiber)
- Matte black stage floor with a soft reflection. Truss in brushed silver. Speakers matte black with grilles.
- **Beams:** cone meshes with an additive, soft-edged gradient shader (cheap fake volumetric light). Haze: fog plus a few large, slow particle sprites.
- **Bloom** (postprocessing) only on desktop.
- Colours of the light come from the red, sky, pink and amber tokens.

## Performance budget
| Item | Budget |
|---|---|
| First JS (without the 3D chunk) | ≤ 180 KB gzip |
| 3D chunk (lazy-loaded) | ≤ 350 KB gzip |
| LCP on 4G mobile | ≤ 2.5 s (the hero shows a still poster until the 3D is ready). 1.8 s on 2026-12-09: the logo is preloaded |
| Layout shift (CLS score) | ≤ 0.1 |
| Frame rate | 60fps desktop, 45fps+ on a mid-range Android (measure with `?fps`, see `docs/PHONE_TEST.md`). 2026-12-09: avg 60, low 45 on Wilgen's Android |
| Start-up work | Text effects split their text only when a screen away; the glow drift starts when the browser is idle |
| Images | AVIF/WebP, responsive `srcset`, lazy below the fold |
| Renderer | DPR cap 1.5 desktop / 1 mobile, rendering paused when the hero is off-screen |

## Accessibility
- Semantic landmarks (`header`, `nav`, `main`, `section` with headings, `footer`) and a skip link.
- Every photo has real alt text (what event, where). Decorative canvases are `aria-hidden`.
- The 3D scene carries no information that is not also in text.
- Audio is never automatic. The sound button has `aria-pressed`.
- AA contrast everywhere (numbers above), including every step of an effect: the "words light up" effect goes from
  `ash` (7.5:1) to `bone`, never dimmer (Wilgen's choice 2026-12-09; it used to start at 30% opacity, 1.6:1).
- Form fields show the focus ring with `:focus-within`, so the date field's own calendar button gets it too.
- `npm run check:a11y` (with the preview running) checks WCAG 2.1 AA with axe, sideways scrolling at 320 px, and a
  keyboard walk (every stop named, visible, with a ring) at 1440 and 375 px, with and without reduced motion.

## Not allowed here (anti-slop)
Purple-to-blue gradients, gradient-text headlines, glass cards over blurred blobs, a centred SaaS hero,
three identical icon cards, fake reviews, logos or counters, sparkle and rocket icons,
filler words (seamless, elevate, unlock, cutting-edge), and glowing neon borders on UI.

## Design tool notes
ui-ux-pro-max (2026-12-08) suggested slate/indigo with Inter and a brutalist style. Rejected, because it
clashes with the CLS brand colours and the cinematic direction. Kept from it: sharp corners, bold type,
asymmetric layout, max 1–2 heavy pins on mobile, `ScrollTrigger.refresh()` after loads, and reduced-motion via `matchMedia`.
