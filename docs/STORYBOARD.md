# Storyboard: "From silence to showtime"

Status: **proposal, 2026-12-08.** Copy is a first draft. Wilgen or CLS can change any line.
Reference frames: `docs/reference/` (house build sequence, Crocs colour shift, STYLES barber night scene).

One long page. Scroll lengths are for desktop; the mobile length is in brackets.

---

## 00 · Sound check (preloader)
- **Screen:** black. A thin mixer fader on the left slides up from 0 to 100 as the real assets load.
  Small text: `SOUND CHECK · ONE, TWO… ONE, TWO.` (English, Wilgen's choice 2026-12-08)
- **End:** the CLS logo flashes on like a strobe (2 quick flashes), then the cue opens to the hero.
- **Rules:** 2.5 s max. Skipped on repeat visits (session flag). With reduced motion it shows the logo and fades.

## 01 · The stage comes alive (hero, pinned, Three.js)
Length: 400vh [250vh]. One fixed camera that slowly moves forward. The headline changes at each cue.

| Scroll | What happens on stage | Headline |
|---|---|---|
| 0–15% | Total dark. The truss draws itself as thin white lines, like a blueprint. | **IT STARTS IN THE DARK.** |
| 15–35% | Speaker stacks rise from the floor. Line arrays drop down and lock onto the truss. A low hum. | **THEN WE BRING THE SOUND.** |
| 35–60% | The moving heads switch on one by one in **red**. Beams cut through the haze. | **THEN THE LIGHTS.** |
| 60–85% | Full show. Beams sweep and cycle **sky → pink → amber**. The camera pulls back over crowd silhouettes. | **THEN IT'S SHOWTIME.** |
| 85–100% | The lights settle into red. The CLS logo lock-up appears. | **COTEJAR LIGHTS AND SOUNDS** · *Professional lights and sound rental from Bindoy, Negros Oriental.* · [Book CLS] [See packages] |

- **Mobile:** fewer lights (4 instead of 8), no bloom, shorter scroll.
- **Reduced motion / no WebGL:** one still render of the full show, with the final headline and buttons.

> Lighting cue →

## 02 · Feel the bass
- **Screen:** one huge speaker cone (front view, photo-real or 3D render) on the left. On the right, short lines of copy.
- **Motion:** while you scroll, the cone "kicks" on a beat (scale 1 → 1.04 → 1), and a waveform line draws across the section.
- **Copy:**
  - **YOU FEEL IT BEFORE YOU HEAR IT.**
  - Clear vocals for the wedding vows. Heavy bass for the fiesta dance. One sound system tuned for each venue.
  - Three short facts (to confirm with CLS): *line-array sound for open-air events · wireless mics for programs and church · an operator on site for every event*.

## 03 · Light show (pinned, colour washes)
Length: 300vh [200vh]. Like the Crocs reference: the whole screen floods with one light colour at a time.
A giant word bleeds off the screen edge, and the real fixture sits inside the letters.

| Panel | Wash | Giant word | Gear (to confirm) | Line |
|---|---|---|---|---|
| 1 | **Red** (bone text) | **MOVE** | Moving-head beams | Lights that follow the music. |
| 2 | **Sky blue** (ink text) | **WASH** | LED PAR / wash lights | Fill the whole venue with one mood. |
| 3 | **Pink** (ink text) | **GLOW** | Uplights, lasers, effects | Make the photos look unreal. |
| 4 | **Yellow** (ink text) | **SPOT** | Follow spot, strobes | Every entrance gets its moment. |

- **Motion:** the wash colour changes with scroll (scrubbed). The word slides in sideways. The fixture rotates a little.
- **Mobile:** the same, with smaller words and shorter panels.

> Lighting cue →

## 04 · Build your show (package picker)
Like the "Try it on before we build it" picker in the house reference.
- **Inputs:** event type chips (Wedding, Fiesta, Concert, Debut, Corporate, School / Church) · indoor / outdoor.
  (Crowd size was removed on 2026-12-09, Wilgen's request.)
- **Output:** a small stage preview that adds speakers and lights as the choice grows, and a **suggested package** card:
  name, what is included, `starts at ₱___`, and an [Ask about this package] button that fills in the booking form.
- **Logic:** a pure function `recommendPackage(input)`, written test-first.
- **Note:** the prices and package contents come from CLS. Until then the card says "Ask for a quote".

## 05 · Packages
- **Layout:** the CLS price list by group: centered pill tabs (Small venue · Big venue · Indoor stage · Outdoor stage ·
  Band gear · LED wall only) over a coverflow of that group's packages only (Wilgen's request 2026-12-09, replaced the
  table). Each group opens with its middle card in front. Each cover shows the package's stage drawing and what it
  includes (a red "No" where it is not included).
  The gear list was removed on 2026-12-09 at Wilgen's request: the covers already say what each setup includes.
- **Motion:** the center cover faces forward; side covers turn about 58° toward it and glide as you move (swipe,
  arrows, keys). None with reduced motion.
- **Not:** three identical icon cards.

> Lighting cue →

## 06 · Events gallery (pinned horizontal on desktop)
- **Screen:** big real photos moving sideways as you scroll down. Each has a label: event type · town · month and year.
- **Headline:** **NIGHTS WE LIT UP.**
- **Mobile:** a native swipe row (no pin).
- **Needs:** 10–20 real CLS photos.

## 07 · How it works (a "cue sheet")
Written like a stage manager's cue list:
- **CUE 01: INQUIRE.** Send the date, the venue and the package you like.
- **CUE 02: PLAN.** CLS suggests the right sound and lights, and gives a quote.
- **CUE 03: SET UP AND SOUND CHECK.** The team arrives early, builds and tests everything.
- **CUE 04: SHOWTIME.** An operator runs the sound and lights for your whole event.
- **Layout (Wilgen's request 2026-12-09):** one row of four narrow boxes on every screen. The hovered, focused or
  tapped box widens to 5× the others on a spring and shows its title and text; narrow boxes show the cue number and
  the title turned sideways. Cue 01 starts open; the last one opened stays open.

## 08 · FAQ and service area
- **FAQ (draft questions):** How early should I book? · Do you travel outside Bindoy? · Is an operator included? ·
  What if there is a brownout? (generator) · Do you need a deposit? · How long is the setup?
- **Service area:** a simple drawn map of Negros Oriental with Bindoy marked and the served towns listed.

## 09 · Book CLS and footer
- **Headline:** **LET'S LIGHT UP YOUR EVENT.**
- **Form:** name · mobile number · event type · date · package (every package and price from the CLS price list, or
  "Not sure yet"; replaced crowd size on 2026-12-09) · venue and town · message · privacy consent.
- **Quick buttons:** Messenger · Call · SMS.
- **Footer:** logo, contacts, Facebook link, *"Serving Negros Oriental from Bindoy."*, © year.

---

## Global pieces
- **Header:** CLS logo (left) · nav: Sound, Lights, Packages, Events, FAQ · a **Sound** toggle (off by default) · [Book now].
  It hides on scroll down and shows on scroll up.
- **Sound toggle:** when on, short audio stings play at the hero cues and at the 3 lighting cues. Made in code with Web Audio (0 KB of files; Wilgen's choice 2026-12-08).
- **Bisaya touches:** the preloader line, the footer sign-off, and maybe one line in the booking section. Everything else is English.
