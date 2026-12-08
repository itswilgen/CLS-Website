import { MessageCircle, Phone, Smartphone } from 'lucide-react'
import { booking, contactFacts } from '../content/site'
import { contactHref, type ContactFacts } from '../lib/contact'
import { track } from '../lib/track'
import { Button, ButtonLink } from './Button'

const icons = { messenger: MessageCircle, call: Phone, sms: Smartphone } as const

/**
 * Messenger, Call and SMS. Real links once CLS sends its page name and mobile number;
 * until then honest "coming soon" buttons that are switched off.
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
                href={href}
                onClick={() => track(`contact-${c.kind}`)}
                {...(c.kind === 'messenger' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {content}
              </ButtonLink>
            ) : (
              <Button variant="ghost" disabled>
                {content}
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
