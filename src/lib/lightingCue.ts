/** The sections a lighting cue opens (STORYBOARD: hero → 02, 03 → 04, 05 → 06). */
export const CUE_SECTIONS = ['sound', 'packages', 'events'] as const

/** Faster than this (px/s) is a jump, such as a menu link gliding past several sections: no cue. */
const FAST = 3000

export function shouldPlayCue({ velocity, playing }: { velocity: number; playing: boolean }) {
  return !playing && Math.abs(velocity) < FAST
}
