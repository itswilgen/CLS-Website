/**
 * Scroll motion for sections 02 and 03 (STORYBOARD), as plain numbers so it is easy to test.
 * Each section's scroll progress 0..1 goes in; sizes, positions and colours come out.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const segment = (p: number, start: number, end: number) => clamp01((p - start) / (end - start))
const smooth = (t: number) => t * t * (3 - 2 * t)

/* ---------- 02 Feel the bass ---------- */

/** Beats while the section crosses the screen. */
export const BASS_KICKS = 8
/** Share of a beat the cone takes to push out; the rest is the release. */
const ATTACK = 0.1
const KICK = 0.04

/** Cone scale at progress p: 1 at rest, 1.04 at the top of each kick. Only moves while you scroll. */
export function coneKick(p: number) {
  const beats = clamp01(p) * BASS_KICKS
  const t = beats - Math.floor(beats)
  const push = t < ATTACK ? t / ATTACK : (1 - (t - ATTACK) / (1 - ATTACK)) ** 3
  return 1 + KICK * push
}

/** How much of a sound wave line is drawn, 0..1, left to right. Line 1 and 2 follow the main line (0) a little later. */
export function waveDrawn(p: number, line = 0) {
  const lag = 0.05 * line
  return smooth(segment(p, 0.1 + lag, 0.7 + lag))
}

/**
 * CSS clip for a wave line drawn d (0..1) from the left. Fully drawn means no clip at all,
 * so the line always reaches the right edge. (A dash trick breaks when the wave is stretched to the screen width.)
 */
export function waveClip(d: number) {
  const hidden = Math.round((1 - clamp01(d)) * 1000) / 10
  return hidden <= 0 ? 'none' : `inset(0 ${hidden}% 0 0)`
}

/** Rings in the air at once, and how far out they travel (scale of the cone edge, 1 = the edge). */
const RINGS = 3
export const RING_MAX_SCALE = 1.7

export type Ring = { scale: number; opacity: number }

/**
 * Sound rings at progress p: each kick sends a ring out from the cone edge. It grows and fades over
 * 3 beats, so up to 3 are in the air. Before the first kick there are none. Only moves while you scroll.
 */
export function soundRings(p: number): Ring[] {
  const beats = clamp01(p) * BASS_KICKS
  const phase = beats - Math.floor(beats)
  return Array.from({ length: RINGS }, (_, k) => {
    if (Math.floor(beats) - k < 0) return { scale: 1, opacity: 0 }
    const age = (phase + k) / RINGS
    return { scale: 1 + (RING_MAX_SCALE - 1) * age, opacity: 0.5 * (1 - age) * clamp01(age * 12) }
  })
}

/* ---------- 03 Light show ---------- */

const PANELS = 4

export type PanelMotion = {
  /** How far this colour has flooded the screen, 0..1 (a growing circle from the fixture). */
  reveal: number
  /** Giant word offset, in vw: comes in from the right, keeps drifting left. */
  wordX: number
  /** Fixture turn, in degrees. */
  turn: number
}

/** The pinned light show at progress p: which panel leads and how each one moves. */
export function lightShowAt(p: number) {
  const panels: PanelMotion[] = Array.from({ length: PANELS }, (_, i) => {
    const slot = i / PANELS
    const reveal = i === 0 ? 1 : smooth(segment(p, slot - 0.08, slot + 0.04))
    const local = segment(p, slot - 0.08, slot + 1 / PANELS)
    return { reveal, wordX: 18 - 30 * local, turn: -8 + 16 * local }
  })
  const active = panels.reduce((lead, panel, i) => (panel.reveal >= 0.5 ? i : lead), 0)
  return { active, panels }
}
