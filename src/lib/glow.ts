/**
 * Soft colour blobs behind the dark parts of the page (2026-12-09), as plain numbers so they are easy to test.
 * One blob per logo colour. They drift with the scroll (never loop on their own) and stay faint enough
 * that grey text keeps AA contrast even where all of them overlap.
 */
export type Blob = {
  /** Theme colour token (without --color-). */
  color: 'signal' | 'light-sky' | 'light-pink' | 'light-amber'
  /** Home spot: centre, in % of the screen width and height. */
  x: number
  y: number
  /** Size in vmax. */
  size: number
  /** Strength at the centre, 0..1. */
  strength: number
  /** Where it drifts by the end of the page, in % of its own size. */
  dx: number
  dy: number
}

export const BLOBS: readonly Blob[] = [
  { color: 'signal', x: 12, y: 18, size: 70, strength: 0.1, dx: 30, dy: 25 },
  { color: 'light-sky', x: 88, y: 28, size: 60, strength: 0.07, dx: -35, dy: 20 },
  { color: 'light-pink', x: 22, y: 82, size: 65, strength: 0.09, dx: 25, dy: -30 },
  { color: 'light-amber', x: 80, y: 86, size: 55, strength: 0.06, dx: -30, dy: -25 },
]

/** How far blob i has drifted at page progress p (0..1), in % of its own size. */
export function blobDrift(i: number, p: number) {
  const t = Math.min(1, Math.max(0, p))
  const b = BLOBS[i]
  return { xPercent: Math.round(b.dx * t) || 0, yPercent: Math.round(b.dy * t) || 0 }
}

type Rgb = [number, number, number]
const rgb = (hex: string): Rgb => {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const toHex = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`

/** The page colour where the given colours sit on top of the ink background. */
export function blendOnInk(ink: string, layers: { hex: string; alpha: number }[]) {
  let out = rgb(ink)
  for (const { hex, alpha } of layers) {
    const c = rgb(hex)
    out = out.map((v, k) => v * (1 - alpha) + c[k] * alpha) as Rgb
  }
  return toHex(out)
}

const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two colours (1 to 21). */
export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
