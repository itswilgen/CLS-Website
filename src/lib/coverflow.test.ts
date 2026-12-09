import { describe, expect, it } from 'vitest'
import { COVER_ANGLE, VISIBLE_REACH, coverPlacement, dragSteps, middleOf } from './coverflow'

const W = 300 // card width in px

describe('coverPlacement (where each cover sits around the center one)', () => {
  it('turns the side covers about 58 degrees toward the center', () => {
    expect(COVER_ANGLE).toBe(58)
    expect(coverPlacement(0, W).transform).toContain('rotateY(0deg)')
    expect(coverPlacement(-1, W).transform).toContain('rotateY(58deg)') // left side faces right
    expect(coverPlacement(1, W).transform).toContain('rotateY(-58deg)') // right side faces left
    expect(coverPlacement(4, W).transform).toContain('rotateY(-58deg)')
  })

  it('keeps the center cover forward and on top', () => {
    const center = coverPlacement(0, W)
    expect(center.transform).toContain('translate3d(0px, 0px, 0px)')
    expect(center.zIndex).toBeGreaterThan(coverPlacement(1, W).zIndex)
    expect(coverPlacement(1, W).zIndex).toBeGreaterThan(coverPlacement(2, W).zIndex)
  })

  it('stacks the far covers closer together than the first one', () => {
    const x = (d: number) => Number(/translate3d\((-?[\d.]+)px/.exec(coverPlacement(d, W).transform)![1])
    expect(x(1)).toBeGreaterThan(0)
    expect(x(-1)).toBe(-x(1))
    expect(x(2) - x(1)).toBeLessThan(x(1) - x(0))
  })

  it('turns smoothly while dragging between two covers', () => {
    expect(coverPlacement(0.5, W).transform).toContain('rotateY(-29deg)')
  })

  it('hides covers far from the center', () => {
    expect(coverPlacement(VISIBLE_REACH, W).visible).toBe(true)
    expect(coverPlacement(VISIBLE_REACH + 1, W).visible).toBe(false)
  })
})

describe('dragSteps (how far a swipe moves)', () => {
  it('ignores a tiny move, so a tap is still a tap', () => {
    expect(dragSteps(10, 150)).toBe(0)
  })
  it('moves at least one cover for a short swipe, the right way round', () => {
    expect(dragSteps(-40, 150)).toBe(1) // swipe left → next
    expect(dragSteps(40, 150)).toBe(-1) // swipe right → previous
  })
  it('moves more covers for a long swipe', () => {
    expect(dragSteps(-450, 150)).toBe(3)
  })
})

describe('middleOf (the card in front when a group opens)', () => {
  it('is the middle card, so the others sit left and right', () => {
    expect(middleOf(3)).toBe(1)
    expect(middleOf(5)).toBe(2)
    expect(middleOf(2)).toBe(1) // two cards: the second in front, the first to its left
    expect(middleOf(1)).toBe(0)
  })
})
