# Assets

Source files go in `brand/`. Optimized copies for the site go in `public/` or `src/assets/` during the build.

| Asset | Where | Status | License / owner |
|---|---|---|---|
| Official CLS logo | `brand/logo/` | **Received 2026-12-08** as a 480px JPG (`cls-logo-official-480.jpg`). Redrawn as `public/brand/cls-logo.svg`. Still ask CLS for the original vector (AI/SVG/PDF) | CLS |
| Event photos (10–20) | `brand/photos/` | **Missing** | CLS. Get permission to use photos that show guests' faces. |
| Event videos (optional) | `brand/photos/` | Missing | CLS |
| Overlord font (.otf/.woff2) | `brand/fonts/` | **Missing.** It looks like a paid font, so we need the **web** license. | Font foundry |
| Saira Extra Condensed (stand-in) | npm `@fontsource/saira-extra-condensed` | Planned | SIL OFL (free for web) |
| Manrope (body) | npm `@fontsource-variable/manrope` | Planned | SIL OFL (free for web) |
| Lucide icons | npm `lucide-react` | Planned | ISC |
| 3D stage | built in code (Three.js) | Planned | Ours |
| Audio stings (sound toggle) | `public/audio/` | Planned. Made by us or from a royalty-free source. | Record the source here |
| Reference frames | `docs/reference/` | Saved 2026-12-08 | Third-party social media reels. **For inspiration only. Never ship them or copy their branding.** |

## Photo rules
- Export as AVIF + WebP fallback, widths 640 / 1280 / 1920.
- Every photo gets alt text: event type, town, what is shown.
- Remove location metadata (EXIF GPS) before upload.

## Logo rules
- Use only `public/brand/cls-logo.svg` through the `Logo` component. Never recolour, stretch or retype it.
- The SVG is a redraw: ring and dots are exact circles, the letters are traced from CLS's file
  (checked against it pixel by pixel). Swap in CLS's original vector when it arrives.
- Minimum size 40px (header). Clear space: at least 1/4 of the logo width on every side.
- It sits on dark backgrounds only (its own black disc). Light backgrounds: ask CLS for a version first.
- Favicon: `public/favicon.svg`, same drawing.
