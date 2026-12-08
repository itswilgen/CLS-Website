import { describe, expect, it } from 'vitest'
import { palette } from './palette'
import { COLOUR_INTERVAL, createShowClock, headColourAt, SWEEP_PAN, sweepAt } from './showClock'

describe('show clock', () => {
  it('changes colour every 5 seconds', () => {
    expect(COLOUR_INTERVAL).toBe(5)
    expect(headColourAt(1, 0).to).not.toBe(headColourAt(6, 0).to)
    expect(headColourAt(1, 0).to).toBe(headColourAt(4.9, 0).to)
  })

  it('alternates: neighbours differ, and each head takes the colour its neighbour just had', () => {
    expect(headColourAt(1, 0).to).toBe(palette.lightSky)
    expect(headColourAt(1, 1).to).toBe(palette.lightPink)
    expect(headColourAt(1, 2).to).toBe(palette.lightSky)
    // 5 s later the even heads take what the odd heads had
    expect(headColourAt(6, 0).to).toBe(headColourAt(1, 1).to)
    for (const t of [1, 6, 11, 16]) expect(headColourAt(t, 0).to).not.toBe(headColourAt(t, 1).to)
  })

  it('uses the logo colours, then red and white, and loops', () => {
    const seen = [0, 1, 2, 3].map((step) => headColourAt(step * COLOUR_INTERVAL + 1, 0).to)
    expect(seen).toEqual([palette.lightSky, palette.lightPink, palette.lightAmber, palette.signal])
    expect(headColourAt(4 * COLOUR_INTERVAL + 1, 0).to).toBe(palette.lightSky)
  })

  it('fades quickly from the old colour to the new one', () => {
    const start = headColourAt(5.05, 0)
    expect(start.from).toBe(headColourAt(4.9, 0).to)
    expect(start.mix).toBeGreaterThan(0)
    expect(start.mix).toBeLessThan(1)
    expect(headColourAt(5.6, 0).mix).toBe(1)
  })

  it('sweeps mirrored left and right, inside safe limits', () => {
    for (const t of [0.4, 1.3, 2.7]) {
      expect(sweepAt(t, 0, 7).pan).toBeCloseTo(-sweepAt(t, 6, 7).pan)
      for (let i = 0; i < 7; i++) expect(Math.abs(sweepAt(t, i, 7).pan)).toBeLessThanOrEqual(SWEEP_PAN)
    }
    expect(sweepAt(0, 0, 7).pan).toBe(0)
  })

  it('stops time while paused (WCAG 2.2.2) and skips long gaps', () => {
    const clock = createShowClock()
    clock.tick(0.05)
    clock.pause()
    clock.tick(1)
    expect(clock.time).toBeCloseTo(0.05)
    clock.play()
    clock.tick(3) // a frame after a long idle: clamped
    expect(clock.time).toBeLessThan(0.2)
  })

  it('tells listeners when it is paused or played', () => {
    const clock = createShowClock()
    const states: boolean[] = []
    clock.subscribe(() => states.push(clock.paused))
    clock.pause()
    clock.play()
    expect(states).toEqual([true, false])
  })
})
