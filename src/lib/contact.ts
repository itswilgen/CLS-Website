import { normalizeMobile } from './bookingForm'

export type ContactKind = 'messenger' | 'call' | 'sms' | 'email'
/** CLS's own contact facts. A null fact keeps its button off. */
export type ContactFacts = { messengerPage: string | null; mobile: string | null; email: string | null }

/** A Facebook page user name: letters, numbers and dots only. */
const PAGE_NAME = /^[A-Za-z0-9.]{3,50}$/
/** A plain email address: no spaces, no ?, & or extra @, so nothing can be added to the mail link. */
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
/** The subject line the email app starts with. */
const EMAIL_SUBJECT = 'Event inquiry from the CLS website'

/** The link for a contact button, or null when the fact is missing or broken (the button then stays off). */
export function contactHref(kind: ContactKind, facts: ContactFacts): string | null {
  if (kind === 'messenger') {
    const page = facts.messengerPage?.trim() ?? ''
    return PAGE_NAME.test(page) ? `https://m.me/${page}` : null
  }
  if (kind === 'email') {
    const email = facts.email?.trim() ?? ''
    return EMAIL.test(email) ? `mailto:${email}?subject=${encodeURIComponent(EMAIL_SUBJECT)}` : null
  }
  const mobile = facts.mobile ? normalizeMobile(facts.mobile) : null
  if (!mobile) return null
  return kind === 'call' ? `tel:${mobile}` : `sms:${mobile}`
}
