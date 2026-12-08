import { Vector3 } from 'three'
import { palette } from './palette'

/**
 * A real moving head hangs from its base: the yoke pans (turns around Y) and the
 * head tilts inside the yoke (around X). The stage keeps its beam aims as a simple
 * x/z rotation, so this turns that aim into yoke pan and head tilt.
 */
export function aimToPanTilt(x: number, z: number) {
  // where an Euler (x, 0, z) turn sends "straight down"
  const dx = Math.sin(z)
  const dy = -Math.cos(z) * Math.cos(x)
  const dz = -Math.cos(z) * Math.sin(x)
  const tilt = Math.acos(Math.min(1, Math.max(-1, -dy)))
  const pan = Math.atan2(-dx, -dz)
  return { pan, tilt }
}

/** Beam direction for a yoke pan and head tilt (used by the tests). */
export function panTiltDirection(pan: number, tilt: number) {
  return new Vector3(-Math.sin(tilt) * Math.sin(pan), -Math.cos(tilt), -Math.sin(tilt) * Math.cos(pan))
}

/** Where each moving head sits on the truss and where its beam aims before the show. */
export type Fixture = { x: number; tiltZ: number; tiltX: number; color: string; intensity: number }

export function makeFixtures(count: number, span: number): Fixture[] {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const x = -span + t * span * 2
    const inward = -x / span // +1 on the far left, -1 on the far right
    const crossing = i % 2 === 0 ? 1 : -0.55 // alternate beams cross over
    const isCentre = i === Math.floor(count / 2)
    return {
      x,
      tiltZ: inward * 0.36 * crossing,
      tiltX: 0.22 + (i % 3) * 0.05,
      color: isCentre ? palette.bone : palette.signal,
      intensity: isCentre ? 0.7 : 1.5,
    }
  })
}
