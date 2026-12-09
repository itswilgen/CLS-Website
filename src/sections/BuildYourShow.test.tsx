import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { BuildYourShow } from './BuildYourShow'
import { Booking } from './Booking'
import { bookingDraft } from '../lib/bookingDraft'

describe('BuildYourShow (package picker)', () => {
  afterEach(() => bookingDraft.clear())

  it('offers event type and venue as radio groups (no crowd size, Wilgen\'s request 2026-12-09)', () => {
    render(<BuildYourShow />)
    const event = screen.getByRole('group', { name: 'Event type' })
    expect(within(event).getAllByRole('radio')).toHaveLength(6)
    expect(screen.queryByRole('group', { name: 'Crowd size' })).not.toBeInTheDocument()
    expect(screen.queryByText(/Up to \d/)).not.toBeInTheDocument()
    const venue = screen.getByRole('group', { name: 'Venue' })
    expect(within(venue).getAllByRole('radio')).toHaveLength(2)
  })

  it('starts with Wedding, indoor, and suggests Standard 3', () => {
    render(<BuildYourShow />)
    expect(screen.getByRole('radio', { name: 'Wedding' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Indoor' })).toBeChecked()
    expect(screen.getByTestId('show-summary')).toHaveTextContent('Wedding · Indoor')
    expect(screen.getByTestId('package-name')).toHaveTextContent('Standard 3')
  })

  it('changes the suggestion as the choices grow, and says why', () => {
    render(<BuildYourShow />)
    fireEvent.click(screen.getByRole('radio', { name: 'Fiesta' }))
    expect(screen.getByTestId('package-name')).toHaveTextContent('Package 1')
    fireEvent.click(screen.getByRole('radio', { name: 'Outdoor' }))
    expect(screen.getByTestId('show-summary')).toHaveTextContent('Fiesta · Outdoor')
    expect(screen.getByTestId('package-name')).toHaveTextContent('Outdoor 2')
    expect(screen.getByTestId('package-price')).toHaveTextContent('₱50,000')
    expect(screen.getByText(/open air/i)).toBeInTheDocument()
  })

  it('shows the price from the CLS price list, the discount note, and that the rule is a guide', () => {
    render(<BuildYourShow />)
    expect(screen.getByTestId('package-price')).toHaveTextContent('₱16,000')
    expect(screen.getByText('Prices may vary due to discounts.')).toBeInTheDocument()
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
    expect(within(form).getByLabelText(/Package/)).toHaveValue('outdoor-1')
    expect(within(form).queryByLabelText(/Crowd size/)).not.toBeInTheDocument()
    expect(within(form).getByLabelText(/Message/)).toHaveValue(
      "Hi CLS, I'm interested in the Outdoor 1 package for a debut, outdoor. Please send me a quote.",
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
