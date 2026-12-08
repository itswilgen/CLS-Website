import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { BuildYourShow } from './BuildYourShow'

describe('BuildYourShow (Phase 1: choices + summary, no package logic yet)', () => {
  it('offers event type, crowd size and venue as radio groups', () => {
    render(<BuildYourShow />)
    const event = screen.getByRole('group', { name: 'Event type' })
    expect(within(event).getAllByRole('radio')).toHaveLength(6)
    const crowd = screen.getByRole('group', { name: 'Crowd size' })
    expect(within(crowd).getAllByRole('radio')).toHaveLength(5)
    const venue = screen.getByRole('group', { name: 'Venue' })
    expect(within(venue).getAllByRole('radio')).toHaveLength(2)
  })

  it('starts with Wedding, up to 300 guests, indoor', () => {
    render(<BuildYourShow />)
    expect(screen.getByRole('radio', { name: 'Wedding' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Up to 300' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Indoor' })).toBeChecked()
    expect(screen.getByTestId('show-summary')).toHaveTextContent('Wedding · Up to 300 guests · Indoor')
  })

  it('updates the summary when the visitor changes a choice', () => {
    render(<BuildYourShow />)
    fireEvent.click(screen.getByRole('radio', { name: 'Fiesta' }))
    fireEvent.click(screen.getByRole('radio', { name: '1,000+' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Outdoor' }))
    expect(screen.getByTestId('show-summary')).toHaveTextContent('Fiesta · 1,000+ guests · Outdoor')
  })

  it('sends the visitor to the booking form, never to a made-up price', () => {
    render(<BuildYourShow />)
    expect(screen.getByRole('link', { name: 'Ask about this setup' })).toHaveAttribute('href', '#book')
    expect(screen.getByText('Ask for a quote')).toBeInTheDocument()
  })
})
