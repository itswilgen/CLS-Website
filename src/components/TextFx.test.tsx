import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FxText } from './TextFx'
import { CursorSpotlight } from './CursorSpotlight'

const motionOn = () => {
  const real = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ ...real(q), matches: q !== '(prefers-reduced-motion: reduce)' }))
}

describe('FxText', () => {
  afterEach(() => vi.restoreAllMocks())

  it('with reduced motion: plain text, nothing split or hidden', () => {
    render(
      <FxText as="h2" effect="flicker" id="t">
        Nights we lit up.
      </FxText>,
    )
    const h = screen.getByRole('heading', { name: 'Nights we lit up.' })
    expect(h).toHaveAttribute('id', 't')
    expect(h.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it.each(['flicker', 'lines', 'words', 'led', 'rise'] as const)(
    'with motion (%s): screen readers still get the whole text once',
    (effect) => {
      motionOn()
      render(
        <FxText as="h2" effect={effect} id="t">
          Four cues to showtime.
        </FxText>,
      )
      const h = screen.getByRole('heading', { name: 'Four cues to showtime.' })
      expect(h).toHaveAttribute('id', 't')
      // the animated copy is hidden from screen readers
      expect(h.querySelector('[aria-hidden="true"]')).not.toBeNull()
      // the screen-reader copy stays inside this element (it can't widen a swipe row on phones)
      expect(h).toHaveClass('relative')
    },
  )
})

describe('CursorSpotlight', () => {
  afterEach(() => vi.restoreAllMocks())

  it('is off on phones and touch screens', () => {
    const { container } = render(<CursorSpotlight />)
    expect(container).toBeEmptyDOMElement()
  })

  it('on desktop with a mouse: a light that screen readers and clicks ignore', () => {
    motionOn()
    const { container } = render(<CursorSpotlight />)
    const light = container.firstElementChild
    expect(light).toHaveAttribute('aria-hidden', 'true')
    expect(light).toHaveClass('pointer-events-none')
  })
})
