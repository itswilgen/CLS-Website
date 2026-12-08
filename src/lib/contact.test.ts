import { describe, expect, it } from 'vitest'
import { contactHref } from './contact'

const facts = { messengerPage: 'cotijarlightsandsounds', mobile: '0917 123 4567' }

describe('contactHref (Messenger, Call and SMS links)', () => {
  it('builds each link from the CLS facts', () => {
    expect(contactHref('messenger', facts)).toBe('https://m.me/cotijarlightsandsounds')
    expect(contactHref('call', facts)).toBe('tel:+639171234567')
    expect(contactHref('sms', facts)).toBe('sms:+639171234567')
  })

  it('gives no link while CLS has not sent the facts yet', () => {
    const none = { messengerPage: null, mobile: null }
    expect(contactHref('messenger', none)).toBeNull()
    expect(contactHref('call', none)).toBeNull()
    expect(contactHref('sms', none)).toBeNull()
  })

  it('gives no link for a broken number or page name, instead of a link that fails', () => {
    const broken = { messengerPage: 'not a page/../x', mobile: '12345' }
    expect(contactHref('messenger', broken)).toBeNull()
    expect(contactHref('call', broken)).toBeNull()
    expect(contactHref('sms', broken)).toBeNull()
  })
})
