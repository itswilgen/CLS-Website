import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { LightingCues } from './LightingCues'
import { CUE_SECTIONS, shouldPlayCue } from '../lib/lightingCue'

describe('shouldPlayCue', () => {
  it('plays when the visitor scrolls into the next section at a normal speed', () => {
    expect(shouldPlayCue({ velocity: 900, playing: false })).toBe(true)
  })

  it('skips a cue during a fast jump (a menu link gliding past several sections)', () => {
    expect(shouldPlayCue({ velocity: 6000, playing: false })).toBe(false)
    expect(shouldPlayCue({ velocity: -6000, playing: false })).toBe(false)
  })

  it('never starts a cue while another one is still playing', () => {
    expect(shouldPlayCue({ velocity: 500, playing: true })).toBe(false)
  })
})

describe('LightingCues', () => {
  afterEach(() => vi.restoreAllMocks())

  it('cues the three section changes from the storyboard', () => {
    expect(CUE_SECTIONS).toEqual(['sound', 'packages', 'events'])
  })

  it('draws a see-through black layer that never blocks clicks or screen readers', () => {
    const { container } = render(<LightingCues />)
    const layer = container.querySelector('[data-cue-layer]')
    expect(layer).toHaveAttribute('aria-hidden', 'true')
    expect(layer).toHaveClass('pointer-events-none')
    expect(layer).toHaveStyle({ opacity: '0' })
  })

  it('is left out completely with reduced motion', () => {
    const real = window.matchMedia
    vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ ...real(q), matches: q.includes('reduce') }))
    const { container } = render(<LightingCues />)
    expect(container.querySelector('[data-cue-layer]')).not.toBeInTheDocument()
  })
})
