import { describe, expect, it } from 'vitest'
import { HEADER_TOP, activeNavIndex, nextHeaderHidden } from './headerScroll'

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

describe('nav underline: which section you are in (activeNavIndex)', () => {
  // section tops and bottoms (px from the top of the screen), in nav order
  const at = (tops: number[], lastBottom: number) =>
    tops.map((top, i) => ({ top, bottom: i < tops.length - 1 ? tops[i + 1] : lastBottom }))

  it('shows no underline over the hero, before the first section', () => {
    expect(activeNavIndex(at([600, 1600, 2600], 3600), 1000)).toBe(-1)
  })

  it('underlines the section that crosses the reading line (40% down the screen)', () => {
    expect(activeNavIndex(at([-200, 1600, 2600], 3600), 1000)).toBe(0)
    expect(activeNavIndex(at([-1800, -800, 200], 1200), 1000)).toBe(2)
  })

  it('keeps the last underline through sections that are not in the menu (Gear, How it works)', () => {
    // Packages ended at 100, Events starts at 900: the reading line (400) is in Gear
    expect(activeNavIndex([{ top: -900, bottom: 100 }, { top: 900, bottom: 1900 }], 1000)).toBe(0)
  })

  it('clears after the last menu section (the booking form)', () => {
    expect(activeNavIndex(at([-3000, -2000, -1000], -100), 1000)).toBe(-1)
  })
})
