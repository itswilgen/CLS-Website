import { beforeEach, describe, expect, it, vi } from 'vitest'

const { destroy, LenisMock } = vi.hoisted(() => {
  const destroy = vi.fn()
  const LenisMock = vi.fn(function () {
    return { on: vi.fn(), raf: vi.fn(), destroy }
  })
  return { destroy, LenisMock }
})
vi.mock('lenis', () => ({ default: LenisMock }))

import { startSmoothScroll } from './smoothScroll'

const fakeWindow = (reduced: boolean) =>
  ({ matchMedia: (q: string) => ({ matches: reduced && q.includes('reduce') }) }) as unknown as Window

describe('smooth scroll', () => {
  beforeEach(() => {
    LenisMock.mockClear()
    destroy.mockClear()
  })

  it('stays off when the visitor asks for less motion', () => {
    const stop = startSmoothScroll(fakeWindow(true))
    expect(LenisMock).not.toHaveBeenCalled()
    expect(() => stop()).not.toThrow()
  })

  it('smooths the wheel, keeps native touch scrolling, and cleans up', () => {
    const stop = startSmoothScroll(fakeWindow(false))
    expect(LenisMock).toHaveBeenCalledTimes(1)
    expect(LenisMock).toHaveBeenCalledWith(expect.objectContaining({ anchors: true, syncTouch: false }))
    stop()
    expect(destroy).toHaveBeenCalled()
  })
})
