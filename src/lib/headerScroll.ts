/** Above this scroll position (px) the header always shows. */
export const HEADER_TOP = 80
/** Moves smaller than this (px) keep the header as it is, so a shaky trackpad does not flicker it. */
const NUDGE = 4

/** The header hides on scroll down and shows on scroll up (STORYBOARD, global pieces). */
export function nextHeaderHidden({ y, lastY, hidden }: { y: number; lastY: number; hidden: boolean }) {
  if (y < HEADER_TOP) return false
  const moved = y - lastY
  if (moved > NUDGE) return true
  if (moved < -NUDGE) return false
  return hidden
}
