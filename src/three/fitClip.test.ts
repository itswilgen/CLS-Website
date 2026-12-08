import { describe, expect, it } from 'vitest'
import { AnimationClip, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three'
import { fitClip } from './fitClip'

const move = () =>
  new AnimationClip('dance', 1, [
    new VectorKeyframeTrack('mixamorigHips.position', [0, 1], [0, 100, 0, 2, 90, 4]),
    new QuaternionKeyframeTrack('mixamorigSpine.quaternion', [0, 1], [0, 0, 0, 1, 0, 0, 0, 1]),
  ])

describe('fitting a move to a body of another size', () => {
  it('scales the hip height and sway to the body', () => {
    const fitted = fitClip(move(), 2)
    expect(Array.from(fitted.tracks[0].values)).toEqual([0, 200, 0, 4, 180, 8])
  })

  it('leaves the joint rotations alone', () => {
    expect(Array.from(fitClip(move(), 2).tracks[1].values)).toEqual([0, 0, 0, 1, 0, 0, 0, 1])
  })

  it('does not change the shared move other people use', () => {
    const shared = move()
    fitClip(shared, 2)
    expect(Array.from(shared.tracks[0].values)).toEqual([0, 100, 0, 2, 90, 4])
  })

  it('reuses the shared move when the body is already the same size', () => {
    const shared = move()
    expect(fitClip(shared, 1)).toBe(shared)
  })
})
