import { describe, expect, it } from 'vitest'
import { faderLevel, logoLit, shouldSoundCheck, SOUND_CHECK, SOUND_CHECK_KEY, soundCheckTotal, trackLoading } from './soundCheck'

describe('sound check preloader (STORYBOARD 00)', () => {
  it('never runs longer than 2.5 seconds in all', () => {
    expect(soundCheckTotal()).toBeLessThanOrEqual(2.5)
  })

  it('slides the fader up with the real loading', () => {
    expect(faderLevel(0, 0)).toBe(0)
    expect(faderLevel(0.3, 1)).toBeGreaterThanOrEqual(0.3)
  })

  it('still slides visibly when everything is already loaded (cached visit)', () => {
    expect(faderLevel(1, 0)).toBe(0)
    expect(faderLevel(1, SOUND_CHECK.fastest / 2)).toBeCloseTo(0.5)
    expect(faderLevel(1, SOUND_CHECK.fastest)).toBe(1)
  })

  it('reaches the top on time even if loading is slow', () => {
    expect(faderLevel(0, SOUND_CHECK.fader)).toBe(1)
    expect(faderLevel(0.2, SOUND_CHECK.fader * 2)).toBe(1)
  })

  it('flashes the logo exactly twice, then leaves it on', () => {
    let flashes = 0
    let was = false
    for (let s = 0; s < SOUND_CHECK.flash; s += 0.01) {
      const on = logoLit(s)
      if (on && !was) flashes++
      was = on
    }
    expect(flashes).toBe(2)
    expect(logoLit(SOUND_CHECK.flash - 0.01)).toBe(true)
  })

  it('runs once per visit', () => {
    const store = new Map<string, string>()
    const storage = { getItem: (k: string) => store.get(k) ?? null }
    expect(shouldSoundCheck(storage)).toBe(true)
    store.set(SOUND_CHECK_KEY, '1')
    expect(shouldSoundCheck(storage)).toBe(false)
  })

  it('still runs when the browser blocks storage', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked')
      },
    }
    expect(shouldSoundCheck(blocked)).toBe(true)
    expect(shouldSoundCheck(null)).toBe(true)
  })

  it('counts loaded files, and a failed file still counts as done', async () => {
    const seen: number[] = []
    let fail: (e: Error) => void = () => {}
    const failing = new Promise((_, reject) => {
      fail = reject
    })
    const done = trackLoading([Promise.resolve(), failing], (f) => seen.push(f))
    fail(new Error('404'))
    await done
    expect(seen).toEqual([0.5, 1])
  })
})
