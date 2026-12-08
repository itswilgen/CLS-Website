import { describe, expect, it } from 'vitest'
import { Euler, Vector3 } from 'three'
import { aimToPanTilt, panTiltDirection } from './fixtureAim'

/** Where the old head pointed: straight down, turned by Euler (x, 0, z). */
const eulerDirection = (x: number, z: number) => new Vector3(0, -1, 0).applyEuler(new Euler(x, 0, z))

describe('moving head aim (yoke pans, head tilts)', () => {
  it('points straight down at rest', () => {
    const { pan, tilt } = aimToPanTilt(0, 0)
    expect(tilt).toBeCloseTo(0)
    expect(Number.isFinite(pan)).toBe(true)
  })

  it('aims the beam where the old rotation aimed it', () => {
    for (const [x, z] of [
      [0.22, 0.36],
      [0.27, -0.2],
      [0.32, 0],
      [0.1, 0.8],
      [0.3, -0.75],
    ]) {
      const want = eulerDirection(x, z)
      const { pan, tilt } = aimToPanTilt(x, z)
      const got = panTiltDirection(pan, tilt)
      expect(got.distanceTo(want)).toBeLessThan(1e-6)
    }
  })
})
