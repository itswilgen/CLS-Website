import { Mail, MessageCircle, Phone, Smartphone } from 'lucide-react'
import { booking, contactFacts } from '../content/site'
import { contactHref, type ContactFacts } from '../lib/contact'
import { track } from '../lib/track'
import { Button, ButtonLink } from './Button'

const icons = { messenger: MessageCircle, call: Phone, sms: Smartphone, email: Mail } as const

/**
 * Contact buttons only: red outline and fully round ends (pill), Wilgen's request 2026-12-09.
 * `!` wins over the ghost button's grey border and sharp corners.
 */
const pill = 'rounded-full! border-signal! hover:border-signal-bright! hover:bg-signal/10'

/**
 * Messenger, Call, SMS and Email, built from CLS's contact facts (src/content/site.ts).
 * A missing or broken fact gives an honest "coming soon" button that is switched off.
 */
export function ContactButtons({ facts = contactFacts }: { facts?: ContactFacts }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-3">
      {booking.contacts.map((c) => {
        const Icon = icons[c.kind]
        const href = contactHref(c.kind, facts)
        const content = (
          <span className="inline-flex items-center gap-2">
            <Icon aria-hidden="true" className="size-4" strokeWidth={1.5} />
            {href ? c.label : `${c.label} · coming soon`}
          </span>
        )
        return (
          <li key={c.kind}>
            {href ? (
              <ButtonLink
                variant="ghost"
                className={pill}
                href={href}
                onClick={() => track(`contact-${c.kind}`)}
                {...(c.kind === 'messenger' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {content}
              </ButtonLink>
            ) : (
              <Button variant="ghost" className={pill} disabled>
                {content}
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
