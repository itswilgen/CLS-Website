import { describe, expect, it } from 'vitest'
import { fpsStats } from './fps'

const frames = (fps: number, seconds: number, start = 0) =>
  Array.from({ length: Math.round(fps * seconds) }, (_, i) => start + (i * 1000) / fps)

describe('fpsStats (the ?fps speed meter)', () => {
  it('a steady 60 fps gives 60 average and 60 lowest', () => {
    const s = fpsStats(frames(60, 3))
    expect(s.avg).toBe(60)
    expect(s.low).toBe(60)
    expect(s.seconds).toBe(3)
  })

  it('one slow second shows in the lowest, not hidden by the average', () => {
    const t = [...frames(60, 2), ...frames(30, 1, 2000), ...frames(60, 2, 3000)]
    const s = fpsStats(t)
    expect(s.low).toBe(30)
    expect(s.avg).toBeGreaterThan(50)
  })

  it('needs at least one full second before it shows a lowest', () => {
    expect(fpsStats(frames(60, 0.5)).low).toBeNull()
    expect(fpsStats([]).avg).toBe(0)
  })

  it('does not count time when the page was hidden (screen locked, other app): runs are measured apart', () => {
    // 3 s at 60 fps, the screen locks for 60 s, then 2 s more at 60 fps
    const s = fpsStats([frames(60, 3), frames(60, 2, 63000)])
    expect(s.avg).toBe(60)
    expect(s.low).toBe(60)
    expect(s.seconds).toBe(5)
  })

  it('still shows a real freeze while the page was on screen', () => {
    const s = fpsStats([[...frames(60, 2), ...frames(60, 2, 3500)]])
    expect(s.low).toBeLessThan(45)
  })
})
