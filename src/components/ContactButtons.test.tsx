import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ContactButtons } from './ContactButtons'

describe('ContactButtons', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows "coming soon" buttons, switched off, until CLS sends the facts', () => {
    render(<ContactButtons facts={{ messengerPage: null, mobile: null }} />)
    for (const name of [/Messenger/, /Call/, /SMS/]) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
  })

  it('turns into real links once the facts are in', () => {
    render(<ContactButtons facts={{ messengerPage: 'cotijarlightsandsounds', mobile: '0917 123 4567' }} />)
    const messenger = screen.getByRole('link', { name: /Messenger/ })
    expect(messenger).toHaveAttribute('href', 'https://m.me/cotijarlightsandsounds')
    expect(messenger).toHaveAttribute('target', '_blank')
    expect(messenger).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(screen.getByRole('link', { name: /Call/ })).toHaveAttribute('href', 'tel:+639171234567')
    expect(screen.getByRole('link', { name: /SMS/ })).toHaveAttribute('href', 'sms:+639171234567')
    expect(screen.queryByText(/coming soon/)).not.toBeInTheDocument()
  })

  it('counts a click by its button name only', () => {
    const umami = { track: vi.fn() }
    vi.stubGlobal('umami', umami)
    render(<ContactButtons facts={{ messengerPage: 'cotijarlightsandsounds', mobile: '0917 123 4567' }} />)
    fireEvent.click(screen.getByRole('link', { name: /Call/ }))
    expect(umami.track).toHaveBeenCalledWith('contact-call')
  })
})
