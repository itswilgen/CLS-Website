import { describe, expect, it } from 'vitest'
import { BASS_KICKS, RING_MAX_SCALE, coneKick, lightShowAt, soundRings, waveClip, waveDrawn } from './sectionMotion'

const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n)

describe('02 Feel the bass: the cone kicks as you scroll', () => {
  it('only ever moves between rest and 4% bigger', () => {
    for (const p of steps(2000)) {
      const s = coneKick(p)
      expect(s).toBeGreaterThanOrEqual(1)
      expect(s).toBeLessThanOrEqual(1.04 + 1e-9)
    }
  })

  it('is at rest before and after the section', () => {
    expect(coneKick(0)).toBe(1)
    expect(coneKick(1)).toBeCloseTo(1, 3)
  })

  it(`kicks ${BASS_KICKS} times, each one a quick push and a slower release`, () => {
    let kicks = 0
    let was = 1
    let rising = false
    for (const p of steps(4000)) {
      const s = coneKick(p)
      if (s > was) rising = true
      if (s < was && rising) {
        kicks++
        rising = false
      }
      was = s
    }
    expect(kicks).toBe(BASS_KICKS)
    // the push takes a small part of a beat; the peak is near its start
    const beat = 1 / BASS_KICKS
    expect(coneKick(beat * 0.1)).toBeCloseTo(1.04, 2)
    expect(coneKick(beat * 0.5)).toBeLessThan(1.015)
  })

  it('draws the sound wave from left to right while the section crosses the screen', () => {
    expect(waveDrawn(0)).toBe(0)
    expect(waveDrawn(1)).toBe(1)
    let last = 0
    for (const p of steps(100)) {
      expect(waveDrawn(p)).toBeGreaterThanOrEqual(last)
      last = waveDrawn(p)
    }
  })
})

describe('03 Light show: four colour washes on one pinned screen', () => {
  it('starts on red with the first word', () => {
    const show = lightShowAt(0)
    expect(show.active).toBe(0)
    expect(show.panels[0].reveal).toBe(1)
    expect(show.panels.slice(1).every((p) => p.reveal === 0)).toBe(true)
  })

  it('floods in each next colour, in order: red, sky, pink, yellow', () => {
    for (let i = 1; i < 4; i++) {
      const before = lightShowAt(i / 4 - 0.1)
      const after = lightShowAt(i / 4 + 0.06)
      expect(before.panels[i].reveal).toBe(0)
      expect(after.panels[i].reveal).toBe(1)
      expect(after.active).toBe(i)
    }
    expect(lightShowAt(1).active).toBe(3)
  })

  it('a colour only ever grows while you scroll down (no flicker)', () => {
    for (let i = 0; i < 4; i++) {
      let last = 0
      for (const p of steps(400)) {
        const r = lightShowAt(p).panels[i].reveal
        expect(r).toBeGreaterThanOrEqual(last)
        last = r
      }
    }
  })

  it('slides each giant word in from the right and keeps it moving left', () => {
    for (let i = 0; i < 4; i++) {
      const start = lightShowAt(i / 4).panels[i].wordX
      const end = lightShowAt((i + 1) / 4).panels[i].wordX
      expect(end).toBeLessThan(start)
    }
  })

  it('turns each fixture a little, never more than 10 degrees either way', () => {
    for (const p of steps(400)) {
      for (const panel of lightShowAt(p).panels) expect(Math.abs(panel.turn)).toBeLessThanOrEqual(10)
    }
  })
})

describe('02 Feel the bass: sound rings and wave lines', () => {
  it('shows no rings before the first kick', () => {
    for (const ring of soundRings(0)) expect(ring.opacity).toBe(0)
  })

  it('sends rings out from the cone: they grow and fade as they travel', () => {
    const beat = 1 / BASS_KICKS
    const young = soundRings(beat * 2.3)[0]
    const old = soundRings(beat * 2.9)[0]
    expect(old.scale).toBeGreaterThan(young.scale)
    expect(old.opacity).toBeLessThan(young.opacity)
  })

  it('keeps every ring between the cone edge and just outside the speaker, and faint', () => {
    for (const p of steps(800)) {
      for (const ring of soundRings(p)) {
        expect(ring.scale).toBeGreaterThanOrEqual(1)
        expect(ring.scale).toBeLessThanOrEqual(RING_MAX_SCALE)
        expect(ring.opacity).toBeGreaterThanOrEqual(0)
        expect(ring.opacity).toBeLessThanOrEqual(0.6)
      }
    }
  })

  it('draws the extra wave lines a little after the main one, all fully drawn by the end', () => {
    expect(waveDrawn(0.4, 1)).toBeLessThan(waveDrawn(0.4, 0))
    expect(waveDrawn(0.4, 2)).toBeLessThan(waveDrawn(0.4, 1))
    for (const line of [0, 1, 2]) expect(waveDrawn(0.9, line)).toBe(1)
  })
})

describe('02 Feel the bass: wave reveal reaches the right edge', () => {
  it('hides the whole line before it starts and nothing once it is drawn', () => {
    expect(waveClip(0)).toBe('inset(0 100% 0 0)')
    expect(waveClip(0.25)).toBe('inset(0 75% 0 0)')
    // fully drawn: no clip at all, so the line always reaches the right edge
    expect(waveClip(1)).toBe('none')
  })
})
