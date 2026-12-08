import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { BuildYourShow } from './BuildYourShow'
import { Booking } from './Booking'
import { bookingDraft } from '../lib/bookingDraft'

describe('BuildYourShow (package picker)', () => {
  afterEach(() => bookingDraft.clear())

  it('offers event type, crowd size and venue as radio groups', () => {
    render(<BuildYourShow />)
    const event = screen.getByRole('group', { name: 'Event type' })
    expect(within(event).getAllByRole('radio')).toHaveLength(6)
    const crowd = screen.getByRole('group', { name: 'Crowd size' })
    expect(within(crowd).getAllByRole('radio')).toHaveLength(5)
    const venue = screen.getByRole('group', { name: 'Venue' })
    expect(within(venue).getAllByRole('radio')).toHaveLength(2)
  })

  it('starts with Wedding, up to 300 guests, indoor, and suggests Standard', () => {
    render(<BuildYourShow />)
    expect(screen.getByRole('radio', { name: 'Wedding' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Up to 300' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Indoor' })).toBeChecked()
    expect(screen.getByTestId('show-summary')).toHaveTextContent('Wedding · Up to 300 guests · Indoor')
    expect(screen.getByTestId('package-name')).toHaveTextContent('Standard')
  })

  it('changes the suggestion as the choices grow, and says why', () => {
    render(<BuildYourShow />)
    fireEvent.click(screen.getByRole('radio', { name: 'Fiesta' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Up to 500' }))
    expect(screen.getByTestId('package-name')).toHaveTextContent('Pro')
    fireEvent.click(screen.getByRole('radio', { name: 'Outdoor' }))
    expect(screen.getByTestId('show-summary')).toHaveTextContent('Fiesta · Up to 500 guests · Outdoor')
    expect(screen.getByTestId('package-name')).toHaveTextContent('Concert')
    expect(screen.getByText(/open air/i)).toBeInTheDocument()
  })

  it('never shows a made-up price, and says the rule is a guide CLS confirms', () => {
    render(<BuildYourShow />)
    expect(screen.getByText('Ask for a quote')).toBeInTheDocument()
    expect(screen.queryByText(/₱/)).not.toBeInTheDocument()
    expect(screen.getByText(/CLS confirms/i)).toBeInTheDocument()
  })

  it('fills in the booking form when the visitor asks about the package', () => {
    render(
      <>
        <BuildYourShow />
        <Booking />
      </>,
    )
    fireEvent.click(screen.getByRole('radio', { name: 'Debut' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Outdoor' }))
    const ask = screen.getByRole('link', { name: 'Ask about this package' })
    expect(ask).toHaveAttribute('href', '#book')
    fireEvent.click(ask)

    const form = screen.getByRole('form', { name: 'Booking inquiry' })
    expect(within(form).getByLabelText(/Event type/)).toHaveValue('Debut')
    expect(within(form).getByLabelText(/Crowd size/)).toHaveValue('Up to 300')
    expect(within(form).getByLabelText(/Message/)).toHaveValue(
      "Hi CLS, I'm interested in the Pro package for a debut, up to 300 guests, outdoor. Please send me a quote.",
    )
    expect(within(form).getByRole('status')).toHaveTextContent(/Filled in from Build your show/)
  })

  it('keeps a message the visitor already wrote', () => {
    render(
      <>
        <BuildYourShow />
        <Booking />
      </>,
    )
    const form = screen.getByRole('form', { name: 'Booking inquiry' })
    fireEvent.change(within(form).getByLabelText(/Message/), { target: { value: 'Starts at 6 pm.' } })
    fireEvent.click(screen.getByRole('link', { name: 'Ask about this package' }))
    expect(within(form).getByLabelText(/Message/)).toHaveValue('Starts at 6 pm.')
    expect(within(form).getByLabelText(/Event type/)).toHaveValue('Wedding')
  })
})
