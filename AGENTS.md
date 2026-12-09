# AGENTS.md: Rules for AI agents in the CLS website

This file is for every AI agent working here (Claude, Codex, Cursor, Copilot).

## What this project is
A cinematic, scroll-driven marketing website for **Cotejar Lights and Sounds (CLS)**, a professional
lights and sound rental based in **Bindoy, Negros Oriental, Philippines**.
The site tells one story as you scroll: **"From silence to showtime"**. A dark, empty stage comes
alive (truss, speakers, lights, beams). Then the visitor sees the gear, real events, and books CLS.

Owner of the build: Wilgen (freelance full-stack developer). Client: CLS.

## Read these first
| File | What it holds |
|---|---|
| `docs/GOAL.md` | Why the site exists, who it is for, what success means |
| `docs/ROADMAP.md` | Phases, tasks and gates. **Work only inside the current phase.** |
| `docs/TODO.md` | The short list: now, next, waiting on Wilgen |
| `docs/STORYBOARD.md` | Every scroll chapter: what moves, from where, to where |
| `docs/DESIGN.md` | Tokens, type, colour rules, layout, motion rules, accessibility |
| `docs/CONTENT.md` | Real copy, services, contacts. Never invent business facts. |
| `docs/ASSETS.md` | Logo, photos, fonts, and their licenses |
| `docs/SECURITY.md` | Form, privacy (RA 10173), secrets, dependencies |
| `docs/reference/` | Frames from the reference video Wilgen chose |

## Stack
- **Vite + React + TypeScript** (strict mode)
- **Tailwind CSS v4**, with tokens defined once in `@theme` (see `docs/DESIGN.md`)
- **GSAP 3 + ScrollTrigger** (`@gsap/react` and `useGSAP`) for all scroll and UI animation
- **Three.js** through **React Three Fiber + drei** for the 3D stage
- **Lucide React** for icons (the only icon set)
- Hosting: **Vercel**

Do not add a second animation library (no Motion or Framer, no anime.js). GSAP does it all.
Do not add a smooth-scroll library in v1. Native scroll first.

## Rules (must follow)
1. **Tokens only.** No raw hex, px font sizes or random radii in components. Use the Tailwind theme tokens.
2. **Accent rule.** Sky blue, pink and yellow appear only as *light*: beams, gels and section colour shifts.
   Never use them as button, border or text colours. Red is the only UI accent.
3. **Real content only.** No fake testimonials, invented client logos, made-up counters or prices.
   If a fact is missing, leave a clear `TODO(content)` and list it in `docs/TODO.md`.
4. **Motion with respect.** Every animation has a `prefers-reduced-motion` path that shows the final state.
   Animate only `transform`, `opacity` (and `filter` sparingly). At most 2 pinned scroll scenes per page.
5. **Mobile first.** Most visitors use Android phones on mobile data. Check 375, 768, 1280 and 1440px.
   The 3D stage has a lighter mobile version. Keep to the performance budget in `docs/DESIGN.md`.
6. **Accessible.** Semantic HTML, visible focus, labels on inputs, alt text on every photo, AA contrast.
7. **No secrets in git.** Keys go in `.env` (git-ignored). Only `VITE_` values that are safe to be public may reach the browser.
8. **Small commits, clear messages.** Commit only when Wilgen asks.

## Naming
- Components: `PascalCase.tsx` in `src/components/` or `src/sections/`
- Hooks: `useThing.ts` in `src/hooks/`
- 3D: `src/three/` (scene, stage parts, materials)
- Files and folders otherwise: `kebab-case`

## Done means
A task is done when: it matches the storyboard and design spec, typecheck + lint + build pass,
it works at 375px and 1440px, reduced-motion works, there are no console errors,
and Wilgen has seen it in the browser.
