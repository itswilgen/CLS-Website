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

/** How much of the sound wave is drawn, 0..1, left to right. */
export function waveDrawn(p: number) {
  return smooth(segment(p, 0.1, 0.7))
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
