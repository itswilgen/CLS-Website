import { describe, expect, it } from 'vitest'
import { createProgress, cueFade, cueIndex, CUES, segment, stageAt, standbyFade, stagger } from './stageTimeline'

describe('stage timeline (STORYBOARD 01)', () => {
  it('maps a scroll range to 0..1 and clamps outside it', () => {
    expect(segment(0.1, 0.2, 0.4)).toBe(0)
    expect(segment(0.3, 0.2, 0.4)).toBeCloseTo(0.5)
    expect(segment(0.9, 0.2, 0.4)).toBe(1)
  })

  it('has five cues that cover the whole scroll with no gaps', () => {
    expect(CUES).toHaveLength(5)
    expect(CUES[0].start).toBe(0)
    expect(CUES.at(-1)?.end).toBe(1)
    for (let i = 1; i < CUES.length; i++) expect(CUES[i].start).toBe(CUES[i - 1].end)
  })

  it('knows which cue is playing', () => {
    expect(cueIndex(0)).toBe(0)
    expect(cueIndex(0.2)).toBe(1)
    expect(cueIndex(0.5)).toBe(2)
    expect(cueIndex(0.7)).toBe(3)
    expect(cueIndex(0.9)).toBe(4)
    expect(cueIndex(1)).toBe(4)
  })

  it('starts in total dark', () => {
    expect(stageAt(0)).toMatchObject({ truss: 0, speakers: 0, lights: 0 })
  })

  it('finishes the truss before the sound, and the sound before the lights', () => {
    expect(stageAt(0.15)).toMatchObject({ truss: 1, speakers: 0, lights: 0 })
    expect(stageAt(0.35)).toMatchObject({ truss: 1, speakers: 1, lights: 0 })
  })

  it('shows the full stage at the end (also the reduced-motion frame)', () => {
    expect(stageAt(1)).toMatchObject({ truss: 1, speakers: 1, lights: 1 })
  })

  it('staggers items one by one: first starts first, last ends last', () => {
    expect(stagger(0.1, 0, 4)).toBeGreaterThan(0)
    expect(stagger(0.1, 3, 4)).toBe(0)
    expect(stagger(1, 3, 4)).toBe(1)
    for (let i = 0; i < 4; i++) {
      const v = stagger(0.5, i, 4)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('shares scroll progress without React re-renders', () => {
    const progress = createProgress(0)
    const seen: number[] = []
    const stop = progress.subscribe((v) => seen.push(v))
    progress.set(0.5)
    progress.set(0.5) // same value: no extra call
    stop()
    progress.set(0.8)
    expect(seen).toEqual([0.5])
    expect(progress.get()).toBe(0.8)
  })

  it('fades the standby screen out smoothly as the first scroll starts', () => {
    expect(standbyFade(0)).toBe(1)
    const mid = standbyFade(0.025)
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(1)
    expect(standbyFade(0.06)).toBe(0)
  })

  it('fades each cue headline in from below and out upwards, with the scroll', () => {
    for (let i = 0; i < CUES.length - 1; i++) {
      const { start, end } = CUES[i]
      const middle = cueFade((start + end) / 2, i)
      expect(middle.opacity).toBe(1)
      expect(middle.y).toBe(0)
      const before = cueFade(start, i)
      expect(before.opacity).toBeLessThan(1)
      if (i > 0) expect(before.y).toBeGreaterThan(0) // waiting below
      const after = cueFade(end, i)
      expect(after.opacity).toBe(0)
      expect(after.y).toBeLessThan(0) // leaving upwards
    }
  })

  it('never shows two headlines at full strength, and none on standby or the final title', () => {
    for (let p = 0; p <= 1; p += 0.005) {
      const strong = CUES.slice(0, -1).filter((_, i) => cueFade(p, i).opacity > 0.5)
      expect(strong.length).toBeLessThanOrEqual(1)
    }
    expect(cueFade(0, 0).opacity).toBe(0)
    for (let i = 0; i < CUES.length - 1; i++) expect(cueFade(0.95, i).opacity).toBe(0)
  })
})
