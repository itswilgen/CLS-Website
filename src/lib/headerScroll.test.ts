import { describe, expect, it } from 'vitest'
import { HEADER_TOP, nextHeaderHidden } from './headerScroll'

describe('nextHeaderHidden (header hides on scroll down, shows on scroll up)', () => {
  it('always shows near the top of the page', () => {
    expect(nextHeaderHidden({ y: HEADER_TOP - 1, lastY: 20, hidden: true })).toBe(false)
  })

  it('hides when scrolling down', () => {
    expect(nextHeaderHidden({ y: 400, lastY: 380, hidden: false })).toBe(true)
  })

  it('shows again as soon as the visitor scrolls up', () => {
    expect(nextHeaderHidden({ y: 380, lastY: 400, hidden: true })).toBe(false)
  })

  it('ignores tiny moves (a shaky trackpad does not flicker it)', () => {
    expect(nextHeaderHidden({ y: 402, lastY: 400, hidden: false })).toBe(false)
    expect(nextHeaderHidden({ y: 398, lastY: 400, hidden: true })).toBe(true)
  })
})
