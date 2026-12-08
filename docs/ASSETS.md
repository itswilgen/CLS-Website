# Assets

Source files go in `brand/`. Optimized copies for the site go in `public/` or `src/assets/` during the build.

| Asset | Where | Status | License / owner |
|---|---|---|---|
| Official CLS logo | `brand/logo/` | **Missing.** SVG best, or PNG 2000px+ with a transparent background | CLS |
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

## Logo rules (to fill in when the logo arrives)
- Clear space, minimum size, versions on dark and light backgrounds, and a one-colour version for the strobe flash.
