/**
 * The hero scroll story as plain numbers (STORYBOARD 01).
 * Scroll progress 0..1 goes in; how far each part of the stage has built comes out.
 * No React and no Three.js here, so it is easy to test.
 */

export const CUES = [
  { id: 'dark', start: 0, end: 0.15 },
  { id: 'sound', start: 0.15, end: 0.35 },
  { id: 'lights', start: 0.35, end: 0.6 },
  { id: 'show', start: 0.6, end: 0.85 },
  { id: 'final', start: 0.85, end: 1 },
] as const

export const FINAL_CUE = CUES.length - 1

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** Where p sits inside [start, end], as 0..1. */
export function segment(p: number, start: number, end: number) {
  return clamp01((p - start) / (end - start))
}

/** Index of the cue playing at progress p. */
export function cueIndex(p: number) {
  const i = CUES.findIndex((c) => p < c.end)
  return i === -1 ? FINAL_CUE : i
}

export type StageState = {
  /** Truss lines drawn, 0..1 */
  truss: number
  /** Speakers, LED wall and DJ booth risen / dropped into place, 0..1 */
  speakers: number
  /** Moving heads switched on (red), 0..1 */
  lights: number
  /** LED wall powered on, 0..1 */
  led: number
  /** Timed show running: sweeps and colour changes fade in, 0..1 */
  live: number
  /** Crowd rises into view, 0..1 */
  crowd: number
  /** Showtime cue: camera pulls back, 0..1 */
  show: number
}

export function stageAt(p: number): StageState {
  return {
    truss: segment(p, 0.02, CUES[0].end),
    speakers: segment(p, CUES[1].start, CUES[1].end),
    lights: segment(p, CUES[2].start, CUES[2].end),
    led: segment(p, 0.55, 0.65),
    live: segment(p, CUES[3].start, 0.68),
    crowd: segment(p, 0.62, 0.8),
    show: segment(p, CUES[3].start, CUES[3].end),
  }
}

const smooth = (t: number) => t * t * (3 - 2 * t)

/** The standby screen fades out over the first bit of scroll. */
export function standbyFade(p: number) {
  return 1 - smooth(segment(p, 0.004, 0.045))
}

/** Scroll it takes a cue headline to fade in or out. */
const HEADLINE_FADE = 0.035

/**
 * Opacity and vertical offset (-1..1: below, in place, above) of cue headline i,
 * tied to the scroll. It rises in at the start of its cue and drifts up and out
 * at the end, so one line hands over to the next without a jump.
 */
export function cueFade(p: number, i: number) {
  const { start, end } = CUES[i]
  // the first line waits for the standby screen to clear
  const from = i === 0 ? 0.03 : start
  const fadeIn = smooth(segment(p, from, from + HEADLINE_FADE))
  const fadeOut = smooth(segment(p, end - HEADLINE_FADE, end))
  return { opacity: fadeIn * (1 - fadeOut), y: 1 - fadeIn - fadeOut }
}

/**
 * Progress for item i of count, so items happen one after another with some overlap.
 * gap 0 = all together, gap 1 = strictly one after another.
 */
export function stagger(t: number, i: number, count: number, gap = 0.35) {
  const width = 1 / (1 + (count - 1) * gap)
  const start = i * gap * width
  return segment(t, start, start + width)
}

/** A tiny shared value: the scroll writes it, the 3D scene reads it every frame. */
export function createProgress(initial = 0) {
  let value = initial
  const listeners = new Set<(v: number) => void>()
  return {
    get: () => value,
    set(next: number) {
      if (next === value) return
      value = next
      listeners.forEach((fn) => fn(next))
    },
    subscribe(fn: (v: number) => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
}

export type Progress = ReturnType<typeof createProgress>
