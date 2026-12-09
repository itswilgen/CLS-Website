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

/** The reading line for the nav underline: 40% down the screen. */
const READING_LINE = 0.4

/**
 * Which menu section you are in (index in nav order), or -1 for none (the hero, the booking form).
 * `rects`: each menu section's top and bottom on screen (px), in nav order. Sections that are not in the
 * menu (Gear, How it works) keep the last underline, so it does not blink on and off.
 */
export function activeNavIndex(rects: { top: number; bottom: number }[], viewportHeight: number) {
  const line = viewportHeight * READING_LINE
  let index = -1
  rects.forEach((r, i) => {
    if (r.top <= line) index = i
  })
  if (index === rects.length - 1 && rects[index].bottom <= line) return -1
  return index
}
