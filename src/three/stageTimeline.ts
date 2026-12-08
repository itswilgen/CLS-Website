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
  /** Speakers risen / dropped into place, 0..1 */
  speakers: number
  /** Moving heads switched on, 0..1 */
  lights: number
  /** Full show: sweeps and colour cycle, 0..1 (batch B) */
  show: number
  /** Lights settle back to red, 0..1 (batch B) */
  settle: number
}

export function stageAt(p: number): StageState {
  return {
    truss: segment(p, 0.02, CUES[0].end),
    speakers: segment(p, CUES[1].start, CUES[1].end),
    lights: segment(p, CUES[2].start, CUES[2].end),
    show: segment(p, CUES[3].start, CUES[3].end),
    settle: segment(p, CUES[4].start, 0.95),
  }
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
