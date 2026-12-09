/**
 * Text and pointer effects (Phase 4 extras), as plain functions so they are easy to test.
 * All of them are quieter than the 3D hero: short, once, and off with reduced motion.
 */
export const FX = {
  /** Letters an LED display flicks through before it settles. */
  ledGlyphs: '0123456789ABCDEFHKLMNPRSTUXZ',
  /** Seconds the LED label takes to settle. */
  ledDuration: 0.6,
  /** Latest start (s) of a letter's flicker, and how long one flicker lasts. */
  flickerSpread: 0.35,
  flickerDuration: 0.5,
  /** Lines rising into place. */
  lineDuration: 0.7,
  lineStagger: 0.08,
  /** Poster titles rising letter by letter. */
  charDuration: 0.5,
  charStagger: 0.018,
  /** Words light up from this theme colour to that one. Both readable (AA): never dimmed below 4.5:1. */
  wordFrom: 'ash',
  wordTo: 'bone',
  /** Magnetic buttons: share of the mouse distance followed, and the most they move (px). */
  magnetPull: 0.2,
  magnetMax: 6,
} as const

/** Characters that stay put while a label scrambles, so it never jumps. */
const KEEP = /[\s·/\-.,:'&]/

/** An LED label at progress 0..1: settled letters from the left, LED glyphs for the rest. */
export function scrambleText(text: string, progress: number, random: () => number) {
  const settled = Math.floor(Math.min(1, Math.max(0, progress)) * text.length)
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    out += i < settled || KEEP.test(ch) ? ch : FX.ledGlyphs[Math.floor(random() * FX.ledGlyphs.length) % FX.ledGlyphs.length]
  }
  return out
}

/** Start time (s) of each letter's flicker. Fixed pattern (seeded), so it looks the same on every visit. */
export function flickerDelays(count: number) {
  let seed = 0x2f6b
  const next = () => {
    // mulberry32
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Array.from({ length: count }, () => Math.round(next() * FX.flickerSpread * 1000) / 1000)
}

type Rect = { left: number; top: number; width: number; height: number }

/** How far (px) a magnetic button leans toward the mouse at (x, y). */
export function magnetOffset(x: number, y: number, rect: Rect) {
  const clamp = (v: number) => Math.max(-FX.magnetMax, Math.min(FX.magnetMax, v))
  const dx = x - (rect.left + rect.width / 2)
  const dy = y - (rect.top + rect.height / 2)
  return { x: clamp(Math.round(dx * FX.magnetPull * 10) / 10) || 0, y: clamp(Math.round(dy * FX.magnetPull * 10) / 10) || 0 }
}
