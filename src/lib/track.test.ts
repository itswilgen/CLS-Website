import { describe, expect, it, vi } from 'vitest'
import { track } from './track'

describe('track (cookieless click counting, no personal data)', () => {
  it('sends only the event name to the analytics tool', () => {
    const umami = { track: vi.fn() }
    track('contact-call', { umami } as unknown as Window)
    expect(umami.track).toHaveBeenCalledWith('contact-call')
  })

  it('also works with Cloudflare Zaraz', () => {
    const zaraz = { track: vi.fn() }
    track('contact-sms', { zaraz } as unknown as Window)
    expect(zaraz.track).toHaveBeenCalledWith('contact-sms')
  })

  it('does nothing when no analytics tool is set up yet', () => {
    expect(() => track('contact-messenger', {} as Window)).not.toThrow()
  })

  it('never breaks the page when the analytics tool fails', () => {
    const umami = {
      track: () => {
        throw new Error('blocked by an ad blocker')
      },
    }
    expect(() => track('inquiry-sent', { umami } as unknown as Window)).not.toThrow()
  })
})
