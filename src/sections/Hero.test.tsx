import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

// WebGL is not available in jsdom; the stage is tested in the browser.
vi.mock('../three/StageScene', () => ({ default: () => null }))
const gl = vi.hoisted(() => ({ ok: true }))
vi.mock('../lib/webgl', () => ({ hasWebGL: () => gl.ok }))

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
  it('tells the story in four cue headlines before the title', () => {
    render(<Hero />)
    for (const line of [/starts in the dark/i, /bring the sound/i, /then the lights/i, /showtime/i]) {
      expect(screen.getByText(line)).toBeInTheDocument()
    }
  })

  it('has a Pause show button so the moving lights can be stopped (WCAG 2.2.2)', () => {
    render(<Hero />)
    const pause = screen.getByRole('button', { name: 'Pause show' })
    expect(pause).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(pause)
    expect(pause).toHaveAttribute('aria-pressed', 'true')
  })

  describe('when the phone cannot run 3D', () => {
    beforeEach(() => {
      gl.ok = false
    })
    afterEach(() => {
      gl.ok = true
    })

    it('shows a still picture of the full show instead of the 3D stage', () => {
      const { container } = render(<Hero />)
      expect(container.querySelector('img[src^="/stills/hero-"]')).toBeInTheDocument()
    })

    it('opens on the final cue: title and buttons, no pause button and no standby screen', () => {
      render(<Hero />)
      expect(screen.getByRole('heading', { level: 1, name: /Cotijar/ })).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Pause show' })).not.toBeInTheDocument()
      expect(screen.queryByText(/Scroll to start the show/)).not.toBeInTheDocument()
    })
  })
})
