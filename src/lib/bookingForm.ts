import { booking, picker } from '../content/site.ts'
import { packageChoiceText } from '../content/packages.ts'

/**
 * The booking form's rules (docs/SECURITY.md): checked in the browser here, and again by
 * Web3Forms on the receiving side (spam filter and limits). Plain functions, so they are easy to test.
 */

export const FORM_ENDPOINT = 'https://api.web3forms.com/submit'
/** A person needs at least this long (ms) to fill the form. Faster is a bot. */
export const MIN_FILL_MS = 3000

/** Fields in the order they appear, so focus can go to the first problem. */
export const FIELDS = ['name', 'mobile', 'eventType', 'date', 'package', 'venue', 'message', 'consent'] as const
export type FieldName = (typeof FIELDS)[number]
export type FormValues = Record<FieldName, string>
export type Inquiry = Omit<FormValues, 'consent'>
export type Errors = Partial<Record<FieldName, string>>

const errors = booking.errors

/** Removes HTML tags and odd control characters. Keeps line breaks. */
export function plainText(value: string) {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') // eslint-disable-line no-control-regex
    .trim()
}

/** One line of text: tags removed, runs of spaces made single. */
const oneLine = (value: string) => plainText(value).replace(/\s+/g, ' ')

/** A Philippine mobile number as +639XXXXXXXXX, or null if it is not one. */
export function normalizeMobile(value: string) {
  const digits = value.replace(/[\s\-().]/g, '')
  const match = /^(?:\+?63|0)(9\d{9})$/.exec(digits)
  return match ? `+63${match[1]}` : null
}

/** Today's date on the visitor's own clock, as YYYY-MM-DD. */
export function localToday(now = Date.now()) {
  const d = new Date(now)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))

export function validateInquiry(values: FormValues, today: string): { ok: true; data: Inquiry } | { ok: false; errors: Errors } {
  const found: Errors = {}
  const name = oneLine(values.name)
  if (name.length < 2) found.name = errors.nameShort
  else if (name.length > 80) found.name = errors.nameLong

  const mobile = normalizeMobile(values.mobile)
  if (!mobile) found.mobile = errors.mobile

  if (!(picker.eventTypes as readonly string[]).includes(values.eventType)) found.eventType = errors.eventType

  if (!isDate(values.date)) found.date = errors.date
  else if (values.date < today) found.date = errors.datePast

  // A package from the CLS price list, or "Not sure yet" (the crowd size question was removed 2026-12-09)
  if (!packageChoiceText(values.package)) found.package = errors.package

  const venue = oneLine(values.venue)
  if (venue.length < 2 || venue.length > 120) found.venue = errors.venue

  const message = plainText(values.message)
  if (message.length > 1000) found.message = errors.message

  if (!values.consent) found.consent = errors.consent

  if (Object.keys(found).length > 0 || !mobile) return { ok: false, errors: found }
  return {
    ok: true,
    data: { name, mobile, eventType: values.eventType, date: values.date, package: values.package, venue, message },
  }
}

/** Spam checks: a filled hidden field, or a form sent faster than a person can fill it. */
export function looksLikeBot({ honeypot, startedAt, now }: { honeypot: string; startedAt: number; now: number }) {
  return honeypot.trim() !== '' || now - startedAt < MIN_FILL_MS
}

export type SendResult = 'sent' | 'failed' | 'not-connected'

/**
 * Sends the inquiry to Web3Forms, which emails CLS. The access key is meant for public forms,
 * so it may sit in the browser bundle (VITE_WEB3FORMS_KEY). Without a key nothing is sent.
 */
export async function sendInquiry(
  data: Inquiry,
  { accessKey, fetcher = fetch }: { accessKey: string; fetcher?: typeof fetch },
): Promise<SendResult> {
  if (!accessKey) return 'not-connected'
  try {
    const res = await fetcher(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `New inquiry: ${data.eventType} on ${data.date}`,
        from_name: 'CLS website',
        name: data.name,
        mobile: data.mobile,
        event_type: data.eventType,
        event_date: data.date,
        package: packageChoiceText(data.package) ?? data.package,
        venue: data.venue,
        message: data.message || '(none)',
        consent: 'Yes',
      }),
    })
    const reply = (await res.json().catch(() => null)) as { success?: boolean } | null
    return res.ok && reply?.success === true ? 'sent' : 'failed'
  } catch {
    return 'failed'
  }
}
