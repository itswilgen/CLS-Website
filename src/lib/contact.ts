import { normalizeMobile } from './bookingForm'

export type ContactKind = 'messenger' | 'call' | 'sms'
/** CLS's own contact facts. null until CLS sends them (TODO(content)). */
export type ContactFacts = { messengerPage: string | null; mobile: string | null }

/** A Facebook page user name: letters, numbers and dots only. */
const PAGE_NAME = /^[A-Za-z0-9.]{3,50}$/

/** The link for a contact button, or null when the fact is missing or broken (the button then stays off). */
export function contactHref(kind: ContactKind, facts: ContactFacts): string | null {
  if (kind === 'messenger') {
    const page = facts.messengerPage?.trim() ?? ''
    return PAGE_NAME.test(page) ? `https://m.me/${page}` : null
  }
  const mobile = facts.mobile ? normalizeMobile(facts.mobile) : null
  if (!mobile) return null
  return kind === 'call' ? `tel:${mobile}` : `sms:${mobile}`
}
