import { Color } from 'three'
import { COLOUR_PAIRS, headColourAt } from './showClock'

// One THREE.Color per hex, made once (the render loop must not allocate).
const cache = new Map<string, Color>()
const toColor = (hex: string) => {
  let c = cache.get(hex)
  if (!c) {
    c = new Color(hex)
    cache.set(hex, c)
  }
  return c
}
COLOUR_PAIRS.flat().forEach(toColor)

const timed = new Color()

/**
 * Writes the colour of head `index` into `target`: its base colour before the
 * show, blending into the timed 5-second colours as `live` goes 0 → 1.
 */
export function showColour(target: Color, base: Color, t: number, index: number, live: number) {
  const { from, to, mix } = headColourAt(t, index)
  timed.lerpColors(toColor(from), toColor(to), mix)
  return target.lerpColors(base, timed, live)
}
