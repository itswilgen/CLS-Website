import type { AnimationClip } from 'three'

/**
 * Mixamo moves store the hip height of the skeleton they were made on (about 100 units).
 * A bigger or smaller character would sink or float, so the hip track is scaled by
 * `ratio` (the body's rest hip height / the move's). Rotations need no change.
 * Returns a copy; the shared move stays as it is for the other people.
 */
export function fitClip(clip: AnimationClip, ratio: number) {
  if (Math.abs(ratio - 1) < 0.02) return clip
  const fitted = clip.clone()
  for (const track of fitted.tracks) {
    if (!/Hips\.position$/.test(track.name)) continue
    track.values = track.values.map((v) => v * ratio)
  }
  return fitted
}
