import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { SOUND_CHECK_KEY } from '../lib/soundCheck'
import { SoundCheck } from './SoundCheck'

const never = () => [new Promise(() => {})]

describe('SoundCheck screen', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    document.documentElement.style.overflow = ''
  })

  it('shows the sound check line on the first visit', () => {
    render(<SoundCheck load={never} />)
    expect(screen.getByText(/Sound check · One, two… one, two\./i)).toBeInTheDocument()
  })

  it('opens to the page within 2.5 seconds, even if a file never loads', async () => {
    const { container } = render(<SoundCheck load={never} />)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2600)
    })
    expect(container).toBeEmptyDOMElement()
    expect(sessionStorage.getItem(SOUND_CHECK_KEY)).toBe('1')
  })

  it('stops the page scrolling while it plays, then gives it back', async () => {
    render(<SoundCheck load={never} />)
    expect(document.documentElement.style.overflow).toBe('hidden')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2600)
    })
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('is skipped on repeat visits in the same session', () => {
    sessionStorage.setItem(SOUND_CHECK_KEY, '1')
    const { container } = render(<SoundCheck load={never} />)
    expect(container).toBeEmptyDOMElement()
  })
})
