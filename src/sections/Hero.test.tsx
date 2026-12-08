import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

// WebGL is not available in jsdom; the stage is tested in the browser.
vi.mock('../three/StageScene', () => ({ default: () => null }))

import { Hero } from './Hero'

describe('Hero (scroll story)', () => {
  it('keeps the page title and the main actions reachable at every cue', () => {
    render(<Hero />)
    expect(screen.getByRole('heading', { level: 1, name: /Cotijar/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Book CLS' })).toHaveAttribute('href', '#book')
    expect(screen.getByRole('link', { name: 'See packages' })).toHaveAttribute('href', '#packages')
  })
  it('jumps to the end of the scroll story when a keyboard user tabs into the hidden buttons', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    render(<Hero />)
    fireEvent.focus(screen.getByRole('link', { name: 'Book CLS' }))
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'instant' }))
    vi.unstubAllGlobals()
  })
  it('starts on a standby screen with the official logo before any scroll', () => {
    const { container } = render(<Hero />)
    expect(screen.getByText(/Standby/)).toBeInTheDocument()
    expect(screen.getByText(/Scroll to start the show/)).toBeInTheDocument()
    expect(container.querySelector('img[src="/brand/cls-logo.svg"]')).toBeInTheDocument()
  })
})
