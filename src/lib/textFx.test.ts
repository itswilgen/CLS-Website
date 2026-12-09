import { describe, expect, it } from 'vitest'
import { FX, flickerDelays, magnetOffset, scrambleText } from './textFx'

// a fixed "random" so the tests are repeatable
const always = (v: number) => () => v

describe('LED-style labels (scrambleText)', () => {
  it('shows the real text when done', () => {
    expect(scrambleText('05 · GEAR', 1, Math.random)).toBe('05 · GEAR')
  })

  it('keeps the same length, spaces and separators the whole time, so the label never jumps', () => {
    for (const p of [0, 0.2, 0.5, 0.9]) {
      const out = scrambleText('06 · EVENTS / 12', p, Math.random)
      expect(out).toHaveLength('06 · EVENTS / 12'.length)
      expect(out[2]).toBe(' ')
      expect(out[3]).toBe('·')
      expect(out[12]).toBe('/')
    }
  })

  it('settles from left to right', () => {
    const half = scrambleText('ABCDEFGH', 0.5, always(0))
    expect(half.slice(0, 4)).toBe('ABCD')
    expect(half.slice(4)).not.toBe('EFGH')
  })

  it('shows only LED glyphs for the letters not settled yet', () => {
    const start = scrambleText('SOUND', 0, Math.random)
    for (const ch of start) expect(FX.ledGlyphs).toContain(ch)
  })
})

describe('headline flicker (flickerDelays)', () => {
  it('gives every letter a start time, all inside the short flicker window', () => {
    const delays = flickerDelays(24)
    expect(delays).toHaveLength(24)
    for (const d of delays) {
      expect(d).toBeGreaterThanOrEqual(0)
      expect(d).toBeLessThanOrEqual(FX.flickerSpread)
    }
  })

  it('is the same every time (no random jumps between renders), but letters do not all start together', () => {
    expect(flickerDelays(12)).toEqual(flickerDelays(12))
    expect(new Set(flickerDelays(12)).size).toBeGreaterThan(6)
  })

  it('keeps the whole flicker quieter than the hero: under one second', () => {
    expect(FX.flickerSpread + FX.flickerDuration).toBeLessThan(1)
  })
})

describe('magnetic buttons (magnetOffset)', () => {
  const rect = { left: 100, top: 100, width: 200, height: 48 }

  it('does not move when the mouse is at the centre', () => {
    expect(magnetOffset(200, 124, rect)).toEqual({ x: 0, y: 0 })
  })

  it('leans a little toward the mouse', () => {
    const { x, y } = magnetOffset(280, 140, rect)
    expect(x).toBeGreaterThan(0)
    expect(y).toBeGreaterThan(0)
  })

  it('never moves more than a few pixels, even far from the centre', () => {
    const { x, y } = magnetOffset(2000, -2000, rect)
    expect(Math.abs(x)).toBeLessThanOrEqual(FX.magnetMax)
    expect(Math.abs(y)).toBeLessThanOrEqual(FX.magnetMax)
  })
})
