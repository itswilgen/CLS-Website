import { palette } from './palette'

/**
 * Time-based light show (runs from the "showtime" cue on).
 * Plain numbers and hex strings only, so it is easy to test.
 */

/** Seconds between colour changes. */
export const COLOUR_INTERVAL = 5
/** Seconds a colour change takes (a quick colour-wheel fade). */
export const COLOUR_FADE = 0.3

/**
 * Colour pairs in order. Even heads take the first colour, odd heads the second.
 * Each pair starts with the previous pair's second colour, so every 5 s each head
 * takes the colour its neighbour just had: the colours "alternate" across the rig.
 */
export const COLOUR_PAIRS = [
  [palette.lightSky, palette.lightPink],
  [palette.lightPink, palette.lightAmber],
  [palette.lightAmber, palette.lightSky],
  [palette.signal, palette.bone],
] as const

export function colourStepAt(t: number) {
  return Math.floor(Math.max(0, t) / COLOUR_INTERVAL)
}

/** Colour of head `index` at show time t: fading `from` → `to`, `mix` 0..1. */
export function headColourAt(t: number, index: number) {
  const n = COLOUR_PAIRS.length
  const step = colourStepAt(t)
  const side = index % 2
  const to = COLOUR_PAIRS[step % n][side]
  if (step === 0) return { from: to, to, mix: 1 }
  const from = COLOUR_PAIRS[(step - 1) % n][side]
  const mix = Math.min(1, (t - step * COLOUR_INTERVAL) / COLOUR_FADE)
  return { from, to, mix }
}

/** Largest pan swing, in radians. */
export const SWEEP_PAN = 0.42
const SWEEP_TILT = 0.12
/** Seconds for one full side-to-side sweep. */
const SWEEP_PERIOD = 4.8

/**
 * Pan and tilt offsets for head `index` of `count`. The left half mirrors the
 * right half; the centre head swings less. Tilt moves twice as fast: a figure 8.
 */
export function sweepAt(t: number, index: number, count: number) {
  const offset = index - (count - 1) / 2
  const side = offset === 0 ? 0 : Math.sign(offset)
  const reach = side === 0 ? 0 : 1
  const phase = (2 * Math.PI * t) / SWEEP_PERIOD
  return {
    pan: -side * reach * SWEEP_PAN * Math.sin(phase),
    tilt: SWEEP_TILT * Math.sin(2 * phase + Math.abs(offset) * 0.6),
  }
}

/** Beats per minute for the DJ and crowd bob. */
export const BPM = 124

/** 1 on each beat, easing down to 0 before the next. */
export function beatAt(t: number) {
  const phase = (t * BPM) / 60
  return (1 - (phase - Math.floor(phase))) ** 3
}

/** The show's own clock. It only moves while playing, so Pause freezes every light and figure. */
export function createShowClock(paused = false) {
  const listeners = new Set<() => void>()
  const clock = {
    time: 0,
    paused,
    /** Advance by dt seconds (clamped, so a frame after a long idle does not jump). */
    tick(dt: number) {
      if (!clock.paused) clock.time += Math.min(Math.max(dt, 0), 0.1)
    },
    pause() {
      if (clock.paused) return
      clock.paused = true
      listeners.forEach((fn) => fn())
    },
    play() {
      if (!clock.paused) return
      clock.paused = false
      listeners.forEach((fn) => fn())
    },
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
  return clock
}

export type ShowClock = ReturnType<typeof createShowClock>
