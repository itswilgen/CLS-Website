import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Info, ListChecks, MessageCircle, Phone, Smartphone } from 'lucide-react'
import { booking, picker } from '../content/site'
import { Button } from '../components/Button'
import { Checkbox, Field, SelectField, TextareaField } from '../components/Field'
import { bookingDraft, type BookingDraft } from '../lib/bookingDraft'

const contactIcons = { messenger: MessageCircle, call: Phone, sms: Smartphone } as const

/**
 * Phase 1: layout only. The form is not connected yet, so submitting says so honestly.
 * Phase 4 adds input checks and sending (see docs/SECURITY.md).
 */
export function Booking() {
  const [notice, setNotice] = useState(false)
  const [filled, setFilled] = useState<string | null>(null)
  const form = useRef<HTMLFormElement>(null)
  /** The last message the picker wrote, so a newer pick may replace it (but never the visitor's own words). */
  const lastDraft = useRef('')

  // "Ask about this package" (04) fills in event type, crowd size and a ready message.
  useEffect(() => {
    const fill = (draft: BookingDraft) => {
      const el = form.current?.elements
      if (!el) return
      const set = (name: string, value: string) => {
        const field = el.namedItem(name)
        if (field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) field.value = value
      }
      set('eventType', draft.eventType)
      set('crowd', draft.crowd)
      const message = el.namedItem('message')
      if (message instanceof HTMLTextAreaElement && (message.value.trim() === '' || message.value === lastDraft.current)) {
        message.value = draft.message
        lastDraft.current = draft.message
      }
      setFilled(draft.packageName)
    }
    const waiting = bookingDraft.get()
    if (waiting) fill(waiting)
    return bookingDraft.subscribe(fill)
  }, [])

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setNotice(true)
  }

  return (
    <section id="book" aria-labelledby="book-title" className="border-t border-line bg-ink-900">
      <div className="mx-auto grid max-w-360 gap-14 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <p className="type-label mb-4 text-xs text-ash">{booking.eyebrow}</p>
          <h2 id="book-title" className="type-display text-5xl md:text-6xl">
            {booking.title}
          </h2>
          <p className="mt-6 max-w-[40ch] text-lg text-ash">{booking.body}</p>

          <div className="mt-10">
            <p className="type-label text-xs text-ash">Or reach CLS directly</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {booking.contacts.map((c) => {
                const Icon = contactIcons[c.kind]
                return (
                  <li key={c.kind}>
                    {/* Disabled until CLS sends the real page and number (TODO(content)). */}
                    <Button variant="ghost" disabled>
                      <span className="inline-flex items-center gap-2">
                        <Icon aria-hidden="true" className="size-4" strokeWidth={1.5} />
                        {c.label} · coming soon
                      </span>
                    </Button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <form
          ref={form}
          aria-label="Booking inquiry"
          onSubmit={onSubmit}
          className="grid gap-6 border border-line bg-ink-950 p-5 sm:grid-cols-2 md:p-8 lg:col-span-7"
        >
          {filled && (
            <p role="status" className="flex items-start gap-2 border-l-2 border-signal pl-3 text-sm text-bone sm:col-span-2">
              <ListChecks aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ash" strokeWidth={1.5} />
              {picker.filledNote.replace('{package}', filled)}
            </p>
          )}
          <Field label="Your name" name="name" autoComplete="name" required className="sm:col-span-2" />
          <Field label="Mobile number" name="mobile" type="tel" autoComplete="tel" inputMode="tel" required />
          <SelectField label="Event type" name="eventType" options={picker.eventTypes} placeholder="Choose one" required />
          <Field label="Event date" name="date" type="date" required />
          <SelectField label="Crowd size" name="crowd" options={picker.crowdSizes} placeholder="Choose one" required />
          <Field label="Venue and town" name="venue" required className="sm:col-span-2" />
          <TextareaField
            label="Message"
            name="message"
            hint="Optional. Program, start time, anything we should know."
            className="sm:col-span-2"
          />
          <Checkbox label={booking.consent} name="consent" required className="sm:col-span-2" />

          <div className="flex flex-col gap-4 sm:col-span-2">
            <Button type="submit" className="sm:self-start">
              Send inquiry
            </Button>
            {notice && (
              <p role="status" className="flex items-start gap-2 text-sm text-bone">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-light-sky" strokeWidth={1.5} />
                {booking.notConnected}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
