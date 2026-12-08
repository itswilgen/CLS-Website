import { describe, expect, it } from 'vitest'
import { LAYOUT } from './stageLayout'
import { boneName, CLIPS, crowdCast, fitScale, MODELS, PERSON_HEIGHT, shouldLoadPeople } from './peopleCast'
import { CUES } from './stageTimeline'

describe('real 3D people (Mixamo)', () => {
  it('uses the files Wilgen downloads: a DJ, three audience members and five moves', () => {
    expect(MODELS).toEqual(['dj', 'person-1', 'person-2', 'person-3'])
    expect(CLIPS).toEqual(['dj-move', 'cheering', 'clapping', 'dance-1', 'dance-2'])
  })

  it('puts fewer people on phones, to keep them fast', () => {
    expect(crowdCast(LAYOUT.wide)).toHaveLength(8)
    expect(crowdCast(LAYOUT.compact)).toHaveLength(4)
  })

  it('stands everyone in the front row, inside the crowd area, facing the stage', () => {
    for (const layout of [LAYOUT.wide, LAYOUT.compact]) {
      for (const p of crowdCast(layout)) {
        expect(Math.abs(p.x)).toBeLessThanOrEqual(layout.crowdSpread)
        // the camera is behind the crowd: backs and three-quarter views, never facing us
        expect(Math.abs(p.turn - Math.PI)).toBeLessThanOrEqual(0.7)
        expect(MODELS.slice(1)).toContain(p.model)
        expect(CLIPS.slice(1)).toContain(p.clip)
      }
    }
  })

  it('never puts two look-alikes side by side, and nobody moves in sync', () => {
    const cast = crowdCast(LAYOUT.wide)
    for (let i = 1; i < cast.length; i++) {
      const [a, b] = [cast[i - 1], cast[i]]
      expect(a.model === b.model && a.clip === b.clip).toBe(false)
    }
    expect(new Set(cast.map((p) => p.offset.toFixed(3))).size).toBe(cast.length)
  })

  it('is the same on every visit', () => {
    expect(crowdCast(LAYOUT.wide)).toEqual(crowdCast(LAYOUT.wide))
  })

  it('scales any model to a real person height', () => {
    expect(fitScale(180)).toBeCloseTo(PERSON_HEIGHT / 180)
    expect(fitScale(1.75) * 1.75).toBeCloseTo(PERSON_HEIGHT)
  })

  it('gives every Mixamo skeleton the same bone names, so any move fits any person', () => {
    expect(boneName('mixamorig9Hips')).toBe('mixamorigHips')
    expect(boneName('mixamorig12LeftHandIndex1')).toBe('mixamorigLeftHandIndex1')
    expect(boneName('mixamorigSpine2')).toBe('mixamorigSpine2')
    // names that are not Mixamo bones stay as they are
    expect(boneName('Body')).toBe('Body')
  })

  it('loads the people right away on desktop', () => {
    expect(shouldLoadPeople(0, LAYOUT.wide)).toBe(true)
  })

  it('on phones waits for the lights cue, to save mobile data for people who stop early', () => {
    expect(shouldLoadPeople(0, LAYOUT.compact)).toBe(false)
    expect(shouldLoadPeople(CUES[2].start - 0.01, LAYOUT.compact)).toBe(false)
    expect(shouldLoadPeople(CUES[2].start, LAYOUT.compact)).toBe(true)
  })
})
