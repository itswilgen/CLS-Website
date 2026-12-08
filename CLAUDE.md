# CLAUDE.md

@AGENTS.md

## How Claude works in this project

### At the start of every build session
Give Wilgen a short reminder (about 5 lines, simple English) before touching code:
1. The current phase in `docs/ROADMAP.md` (the first phase whose gate is not met).
2. The next 2–3 unticked tasks in that phase.
3. The gate that ends the phase.
4. Anything open: items in "Waiting on Wilgen" in `docs/TODO.md`, uncommitted work.

If a request is outside the current phase, say so in one line and ask: do it now, or after the phase?

### Before a new feature or section
1. Show the planned output first: what the visitor sees and what moves, in plain words (and the storyboard lines it covers).
2. Ask the 2–4 questions that change what gets built.
3. Build only after the answers. For logic (form validation, the package picker), write the tests first.

### UI work
- Follow the `senior-ui-designer` skill and `docs/DESIGN.md`. Keep the approved design. Improve it (bugs, a11y, states),
  but do not restyle it without asking.
- After a visual change, open the dev server in the browser preview, check it at 375px and 1440px, check the console,
  and show a screenshot.

### Before saying "ship it"
Run typecheck, lint, tests and the production build. Check Lighthouse (mobile) against the budget,
check reduced-motion, and check a slow 4G throttle. Report the real numbers.

### Talking to Wilgen
Basic English. Short sentences. Show changed files as a list of paths.
Wilgen's vault note for this project: `~/Wilgen's_Knowledge/01-projects/cls-website.md`. Add a log line there when a phase gate is met.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:5190 (preview config name: `cls-web`) |
| `npm run build` | Typecheck and build for production (`dist/`) |
| `npm run lint` | oxlint |
| `npm run typecheck` | `tsc -b --noEmit` |
| `npm test` | Vitest unit tests (jsdom) |

## Code map
| Path | What lives there |
|---|---|
| `src/styles/theme.css` | Tailwind `@theme` tokens: the only place colours, type, radius and eases are defined |
| `src/lib/gsap.ts` | GSAP with plugins registered. Always import gsap from here. |
| `src/lib/motion.ts` | Motion tokens (durations, eases) and media queries for `gsap.matchMedia()` |
| `src/three/palette.ts` | Theme colours for Three.js materials (keep in step with `theme.css`) |
| `src/components/` | Shared UI: `Button`, `Chip`, `Field` |
| `src/sections/` | Page sections (Phase 1+) |
| `src/three/` | 3D stage parts and shaders |
| `src/content/` | Business content as data (Phase 1+) |
| `src/dev/` | The token preview page (Phase 0 gate) |
