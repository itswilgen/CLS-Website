/**
 * Coverflow math for 05 · Packages (Wilgen's request 2026-12-09): the center cover faces forward,
 * the side covers turn about 58 degrees toward it. Plain functions, so they are easy to test.
 */

/** How far the side covers turn toward the center, in degrees. */
export const COVER_ANGLE = 58
/** Covers further than this from the center are hidden (saves painting, and they would be off screen). */
export const VISIBLE_REACH = 5

const round = (n: number) => Math.round(n * 100) / 100 || 0 // "|| 0" turns -0 into 0

/**
 * Where a cover sits, `d` covers away from the center (negative = left). `d` can be a fraction while dragging.
 * `width` is the card width in px.
 */
export function coverPlacement(d: number, width: number) {
  const near = Math.min(Math.abs(d), 1) // 0 at the center, 1 from the first side cover on
  const far = Math.max(Math.abs(d) - 1, 0) // how far past the first side cover
  const side = Math.sign(d)
  const x = side * (near * width * 0.66 + far * width * 0.2)
  const z = -near * width * 0.5
  const angle = -side * near * COVER_ANGLE
  return {
    transform: `translate3d(${round(x)}px, 0px, ${round(z)}px) rotateY(${round(angle)}deg)`,
    zIndex: 100 - Math.round(Math.abs(d) * 10),
    /** How dark the cover's shade is: none at the center, deeper further out. */
    shade: round(Math.min(near * 0.55 + far * 0.07, 0.85)),
    visible: Math.abs(d) <= VISIBLE_REACH,
  }
}

/** The card in front when a group opens: the middle one, so the others sit to its left and right. */
export const middleOf = (count: number) => Math.floor(count / 2)

/** How many covers a swipe of `dx` px moves (swipe left = next). A tiny move is a tap, not a swipe. */
export function dragSteps(dx: number, spacing: number) {
  if (Math.abs(dx) < 30) return 0
  const steps = Math.round(-dx / spacing)
  return steps === 0 ? -Math.sign(dx) : steps
}
