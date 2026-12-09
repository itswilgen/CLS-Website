import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ContactButtons } from './ContactButtons'

describe('ContactButtons', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows "coming soon" buttons, switched off, until CLS sends the facts', () => {
    render(<ContactButtons facts={{ messengerPage: null, mobile: null, email: null }} />)
    for (const name of [/Messenger/, /Call/, /SMS/, /Email/]) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
  })

  it('turns into real links once the facts are in', () => {
    render(<ContactButtons facts={{ messengerPage: 'cotejarlightsandsounds', mobile: '0917 123 4567', email: 'hello@example.com' }} />)
    const messenger = screen.getByRole('link', { name: /Messenger/ })
    expect(messenger).toHaveAttribute('href', 'https://m.me/cotejarlightsandsounds')
    expect(messenger).toHaveAttribute('target', '_blank')
    expect(messenger).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(screen.getByRole('link', { name: /Call/ })).toHaveAttribute('href', 'tel:+639171234567')
    expect(screen.getByRole('link', { name: /SMS/ })).toHaveAttribute('href', 'sms:+639171234567')
    expect(screen.getByRole('link', { name: /Email/ })).toHaveAttribute('href', expect.stringMatching(/^mailto:hello@example\.com/))
    expect(screen.queryByText(/coming soon/)).not.toBeInTheDocument()
  })

  it('draws every contact button as a red-outlined pill, live or coming soon', () => {
    const { unmount } = render(<ContactButtons facts={{ messengerPage: 'clspro30', mobile: '0961 468 4737', email: 'hello@example.com' }} />)
    for (const link of screen.getAllByRole('link')) expect(link).toHaveClass('rounded-full!', 'border-signal!')
    unmount()
    render(<ContactButtons facts={{ messengerPage: null, mobile: null, email: null }} />)
    for (const button of screen.getAllByRole('button')) expect(button).toHaveClass('rounded-full!', 'border-signal!')
  })

  it('counts a click by its button name only', () => {
    const umami = { track: vi.fn() }
    vi.stubGlobal('umami', umami)
    render(<ContactButtons facts={{ messengerPage: 'cotejarlightsandsounds', mobile: '0917 123 4567', email: 'hello@example.com' }} />)
    fireEvent.click(screen.getByRole('link', { name: /Call/ }))
    expect(umami.track).toHaveBeenCalledWith('contact-call')
    fireEvent.click(screen.getByRole('link', { name: /Email/ }))
    expect(umami.track).toHaveBeenCalledWith('contact-email')
  })
})
