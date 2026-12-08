import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Booking } from './Booking'

describe('Book CLS (Phase 1: layout, not connected yet)', () => {
  it('has every field with a visible label', () => {
    render(<Booking />)
    for (const label of ['Your name', 'Mobile number', 'Event type', 'Event date', 'Venue and town', 'Crowd size', 'Message']) {
      expect(screen.getByLabelText(label)).toBeInTheDocument()
    }
  })

  it('asks for privacy consent, never pre-ticked (RA 10173)', () => {
    render(<Booking />)
    const consent = screen.getByRole('checkbox', { name: /CLS may use my details/ })
    expect(consent).not.toBeChecked()
    expect(consent).toBeRequired()
  })

  it('shows the contact buttons as coming soon until CLS sends the numbers', () => {
    render(<Booking />)
    for (const name of [/Messenger/, /Call/, /SMS/]) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
  })

  it('tells the visitor honestly that the form is not connected yet', () => {
    render(<Booking />)
    fireEvent.submit(screen.getByRole('form', { name: 'Booking inquiry' }))
    expect(screen.getByRole('status')).toHaveTextContent('Online booking opens soon')
  })
})
