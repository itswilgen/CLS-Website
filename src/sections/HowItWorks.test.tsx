import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { HowItWorks } from './HowItWorks'
import { howItWorks } from '../content/site'

const cues = () => within(screen.getByRole('list', { name: 'Four cues to showtime' })).getAllByRole('listitem')
const grow = (el: HTMLElement) => el.style.flexGrow

describe('07 · How it works: a row of narrow boxes, the open one 5× wider (Wilgen\'s request 2026-12-09)', () => {
  it('shows the four cues in order, as one row on every screen (phones too)', () => {
    render(<HowItWorks />)
    const list = screen.getByRole('list', { name: 'Four cues to showtime' })
    expect(list.className).toMatch(/\bflex\b/)
    expect(list.className).not.toMatch(/flex-col|grid/)
    expect(cues()).toHaveLength(4)
    howItWorks.cues.forEach((cue, i) => {
      expect(within(cues()[i]).getByRole('heading', { level: 3, name: cue.title })).toBeInTheDocument()
      expect(cues()[i]).toHaveTextContent(`Cue ${String(i + 1).padStart(2, '0')}`)
    })
  })

  it('starts with Cue 01 open, five times wider than the others', () => {
    render(<HowItWorks />)
    expect(cues().map(grow)).toEqual(['5', '1', '1', '1'])
    expect(cues()[0]).toHaveAttribute('data-open', 'true')
  })

  it('opens the box you hover, and keeps it open when the mouse leaves', () => {
    render(<HowItWorks />)
    fireEvent.mouseEnter(cues()[2])
    expect(cues().map(grow)).toEqual(['1', '1', '5', '1'])
    fireEvent.mouseLeave(cues()[2])
    expect(cues().map(grow)).toEqual(['1', '1', '5', '1'])
  })

  it('opens the box that gets keyboard focus, and every box is in the Tab order', () => {
    render(<HowItWorks />)
    for (const cue of cues()) expect(cue).toHaveAttribute('tabindex', '0')
    fireEvent.focus(cues()[3])
    expect(cues().map(grow)).toEqual(['1', '1', '1', '5'])
  })

  it('opens a box with a tap on phones', () => {
    render(<HowItWorks />)
    fireEvent.click(cues()[1])
    expect(cues().map(grow)).toEqual(['1', '5', '1', '1'])
  })

  it('keeps every cue\'s text for screen readers, even in a narrow box', () => {
    render(<HowItWorks />)
    howItWorks.cues.forEach((cue, i) => expect(cues()[i]).toHaveTextContent(cue.text))
  })

  it('widens on a spring, with no motion for people who turn it off', () => {
    render(<HowItWorks />)
    for (const cue of cues()) {
      expect(cue.className).toMatch(/transition-\[flex-grow/)
      expect(cue.className).toMatch(/ease-spring/)
      expect(cue.className).toMatch(/motion-reduce:transition-none/)
    }
  })
})
