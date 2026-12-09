import { describe, expect, it, vi } from 'vitest'
import { FORM_ENDPOINT, MIN_FILL_MS, looksLikeBot, normalizeMobile, plainText, sendInquiry, validateInquiry } from './bookingForm'

const TODAY = '2026-12-08'
const good = {
  name: '  Maria  Santos ',
  mobile: '0917 123 4567',
  eventType: 'Wedding',
  date: '2027-01-15',
  package: 'standard-1',
  venue: 'Bindoy plaza',
  message: 'Starts at 6 pm.',
  consent: 'on',
}

describe('validateInquiry (checks in the browser, docs/SECURITY.md)', () => {
  it('accepts a good inquiry and cleans it up', () => {
    const r = validateInquiry(good, TODAY)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.data).toEqual({
      name: 'Maria Santos',
      mobile: '+639171234567',
      eventType: 'Wedding',
      date: '2027-01-15',
      package: 'standard-1',
      venue: 'Bindoy plaza',
      message: 'Starts at 6 pm.',
    })
  })

  it('accepts today as the event date', () => {
    expect(validateInquiry({ ...good, date: TODAY }, TODAY).ok).toBe(true)
  })

  it.each([
    ['name', { name: 'M' }, /at least 2/],
    ['name', { name: 'x'.repeat(81) }, /80/],
    ['mobile', { mobile: '12345' }, /mobile number/],
    ['eventType', { eventType: '' }, /event type/],
    ['eventType', { eventType: 'Birthday hack' }, /event type/],
    ['date', { date: '' }, /date/],
    ['date', { date: '2026-12-07' }, /today or later/],
    ['package', { package: '' }, /package/],
    ['package', { package: 'gold-plated' }, /package/],
    ['venue', { venue: ' ' }, /venue/],
    ['message', { message: 'x'.repeat(1001) }, /1,000/],
    ['consent', { consent: '' }, /agree/],
  ])('rejects a bad %s and says what to fix', (field, change, text) => {
    const r = validateInquiry({ ...good, ...change }, TODAY)
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors[field as keyof typeof r.errors]).toMatch(text)
  })

  it('accepts "Not sure yet" as the package', () => {
    expect(validateInquiry({ ...good, package: 'not-sure' }, TODAY).ok).toBe(true)
  })

  it('lets the message be empty (it is optional)', () => {
    expect(validateInquiry({ ...good, message: '' }, TODAY).ok).toBe(true)
  })
})

describe('normalizeMobile (Philippine mobile numbers)', () => {
  it.each(['09171234567', '0917 123 4567', '0917-123-4567', '+63 917 123 4567', '639171234567', '(0917) 123 4567'])(
    'reads %s',
    (input) => expect(normalizeMobile(input)).toBe('+639171234567'),
  )

  it.each(['12345', '0817 123 4567', '0917 123 456', '+1 917 123 4567', '0917123456789'])('rejects %s', (input) =>
    expect(normalizeMobile(input)).toBeNull(),
  )
})

describe('plainText', () => {
  it('strips HTML tags and odd control characters, keeps line breaks', () => {
    expect(plainText('<b>Hi</b> <script>alert(1)</script>there\u0007\nline two')).toBe('Hi alert(1)there\nline two')
  })
})

describe('looksLikeBot (spam checks)', () => {
  it('flags a filled hidden field', () => {
    expect(looksLikeBot({ honeypot: 'spam.com', startedAt: 0, now: 60_000 })).toBe(true)
  })

  it('flags a form sent faster than a person can fill it', () => {
    expect(looksLikeBot({ honeypot: '', startedAt: 0, now: MIN_FILL_MS - 1 })).toBe(true)
  })

  it('lets a normal visitor through', () => {
    expect(looksLikeBot({ honeypot: '', startedAt: 0, now: 45_000 })).toBe(false)
  })
})

describe('sendInquiry (Web3Forms)', () => {
  const data = {
    name: 'Maria Santos',
    mobile: '+639171234567',
    eventType: 'Wedding',
    date: '2027-01-15',
    package: 'gold',
    venue: 'Bindoy plaza',
    message: '',
  }
  const reply = (body: unknown, ok = true) => vi.fn(async () => new Response(JSON.stringify(body), { status: ok ? 200 : 500 }))

  it('says "not connected" and sends nothing when there is no access key', async () => {
    const fetcher = reply({ success: true })
    expect(await sendInquiry(data, { accessKey: '', fetcher })).toBe('not-connected')
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('posts the inquiry as JSON to Web3Forms, with a clear subject', async () => {
    const fetcher = reply({ success: true })
    expect(await sendInquiry(data, { accessKey: 'test-key', fetcher })).toBe('sent')
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(FORM_ENDPOINT)
    expect(init.method).toBe('POST')
    const body = JSON.parse(String(init.body))
    expect(body).toMatchObject({
      access_key: 'test-key',
      subject: 'New inquiry: Wedding on 2027-01-15',
      name: 'Maria Santos',
      mobile: '+639171234567',
      package: 'Gold (₱49,500)',
      venue: 'Bindoy plaza',
      consent: 'Yes',
    })
    expect(body).not.toHaveProperty('crowd_size')
  })

  it('sends "Not sure yet" when the visitor has not picked a package', async () => {
    const fetcher = reply({ success: true })
    await sendInquiry({ ...data, package: 'not-sure' }, { accessKey: 'k', fetcher })
    const [, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(String(init.body)).package).toBe('Not sure yet')
  })

  it('reports a failure when Web3Forms says no, or the network is down', async () => {
    expect(await sendInquiry(data, { accessKey: 'k', fetcher: reply({ success: false }, false) })).toBe('failed')
    const offline = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })
    expect(await sendInquiry(data, { accessKey: 'k', fetcher: offline })).toBe('failed')
  })
})
