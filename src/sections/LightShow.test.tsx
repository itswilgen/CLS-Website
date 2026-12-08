import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LightShow } from './LightShow'

describe('03 Light show', () => {
  it('keeps all four panels as headings, in order, for screen readers', () => {
    render(<LightShow />)
    const words = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(words).toEqual(['Move', 'Wash', 'Glow', 'Spot'])
  })

  it('shows a rendered fixture in each panel (decorative: the gear is named in text)', () => {
    const { container } = render(<LightShow />)
    const shots = [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'))
    expect(shots).toEqual([
      '/stills/fixture-move.webp',
      '/stills/fixture-wash.webp',
      '/stills/fixture-glow.webp',
      '/stills/fixture-spot.webp',
    ])
    for (const img of container.querySelectorAll('img')) expect(img).toHaveAttribute('alt', '')
  })

  it('names the gear in each panel', () => {
    render(<LightShow />)
    for (const gear of [/Moving-head beams/, /LED PAR and wash lights/, /Uplights/, /Follow spot/]) {
      expect(screen.getByText(gear)).toBeInTheDocument()
    }
  })

  describe('with reduced motion', () => {
    afterEach(() => vi.restoreAllMocks())

    it('shows the four panels standing still, one after another (no pinned screen, nothing clipped)', () => {
      const real = window.matchMedia
      vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ ...real(q), matches: q.includes('reduce') }))
      const { container } = render(<LightShow />)
      expect(container.querySelector('.sticky')).not.toBeInTheDocument()
      for (const article of container.querySelectorAll('article')) expect(article.style.clipPath).toBe('')
      expect(container.querySelectorAll('article')).toHaveLength(4)
    })
  })
})
