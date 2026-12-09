import { describe, expect, it } from 'vitest'
import { contactHref } from './contact'
import { contactFacts } from '../content/site'

const facts = { messengerPage: 'cotejarlightsandsounds', mobile: '0917 123 4567', email: 'hello@example.com' }

describe('contactHref (Messenger, Call and SMS links)', () => {
  it('builds each link from the CLS facts', () => {
    expect(contactHref('messenger', facts)).toBe('https://m.me/cotejarlightsandsounds')
    expect(contactHref('call', facts)).toBe('tel:+639171234567')
    expect(contactHref('sms', facts)).toBe('sms:+639171234567')
    expect(contactHref('email', facts)).toBe('mailto:hello@example.com?subject=Event%20inquiry%20from%20the%20CLS%20website')
  })

  it('gives no link while CLS has not sent the facts yet', () => {
    const none = { messengerPage: null, mobile: null, email: null }
    expect(contactHref('messenger', none)).toBeNull()
    expect(contactHref('call', none)).toBeNull()
    expect(contactHref('sms', none)).toBeNull()
    expect(contactHref('email', none)).toBeNull()
  })

  it('gives no link for a broken number or page name, instead of a link that fails', () => {
    const broken = { messengerPage: 'not a page/../x', mobile: '12345', email: 'not an email?bcc=x@y.z' }
    expect(contactHref('messenger', broken)).toBeNull()
    expect(contactHref('call', broken)).toBeNull()
    expect(contactHref('sms', broken)).toBeNull()
    expect(contactHref('email', broken)).toBeNull()
  })
})

describe("CLS's real contact facts (sent by Wilgen 2026-12-09)", () => {
  it('turns on all four buttons with the right links', () => {
    expect(contactHref('messenger', contactFacts)).toBe('https://m.me/clspro30')
    expect(contactHref('call', contactFacts)).toBe('tel:+639614684737')
    expect(contactHref('sms', contactFacts)).toBe('sms:+639614684737')
    expect(contactHref('email', contactFacts)).toMatch(/^mailto:mvrkcotejar0417@gmail\.com\?subject=/)
  })
})
