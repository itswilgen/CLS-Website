import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertCircle, CircleCheck, Info, ListChecks } from 'lucide-react'
import { booking, picker } from '../content/site'
import { Button } from '../components/Button'
import { Checkbox, Field, SelectField, TextareaField } from '../components/Field'
import { ContactButtons } from '../components/ContactButtons'
import { track } from '../lib/track'
import { bookingDraft, type BookingDraft } from '../lib/bookingDraft'
import { FxText } from '../components/TextFx'
import { NOT_SURE, packageGroups, peso } from '../content/packages'

/** Every package from the CLS price list, grouped like the packages table: "Gold · ₱49,500". */
const PACKAGE_GROUPS = packageGroups.map((g) => ({
  label: g.label,
  options: g.packages.map((p) => ({ value: p.id, label: `${p.name} · ${peso(p.price)}` })),
}))
import {
  FIELDS,
  localToday,
  looksLikeBot,
  sendInquiry,
  validateInquiry,
  type Errors,
  type FieldName,
  type FormValues,
} from '../lib/bookingForm'

type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'not-connected'

/**
 * The booking form. Checked in the browser, then sent to CLS by email through Web3Forms
 * (docs/SECURITY.md). Without an access key it says honestly that it is not connected yet.
 */
export function Booking() {
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const [filled, setFilled] = useState<BookingDraft | null>(null)
  const form = useRef<HTMLFormElement>(null)
  /** When the visitor started on the form, for the "too fast to be a person" spam check. */
  const startedAt = useRef(0)
  const [today] = useState(() => localToday())
  /** The last message the picker wrote, so a newer pick may replace it (but never the visitor's own words). */
  const lastDraft = useRef('')

  // "Ask about this package" (04) fills in event type, the package and a ready message.
  useEffect(() => {
    const fill = (draft: BookingDraft) => {
      const el = form.current?.elements
      if (!el) return
      const set = (name: string, value: string) => {
        const field = el.namedItem(name)
        if (field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) field.value = value
      }
      if (draft.eventType) set('eventType', draft.eventType) // from 05 · Packages it is empty: keep the visitor's choice
      set('package', draft.packageId)
      const message = el.namedItem('message')
      if (message instanceof HTMLTextAreaElement && (message.value.trim() === '' || message.value === lastDraft.current)) {
        message.value = draft.message
        lastDraft.current = draft.message
      }
      setErrors((e) => ({ ...e, ...(draft.eventType && { eventType: undefined }), package: undefined }))
      setFilled(draft)
    }
    startedAt.current = Date.now()
    const waiting = bookingDraft.get()
    if (waiting) fill(waiting)
    return bookingDraft.subscribe(fill)
  }, [])

  const finish = (el: HTMLFormElement) => {
    el.reset()
    lastDraft.current = ''
    startedAt.current = Date.now()
    setFilled(null)
    setStatus('sent')
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const el = event.currentTarget
    if (status === 'sending') return
    const data = new FormData(el)
    const read = (name: string) => String(data.get(name) ?? '')
    const values = Object.fromEntries(FIELDS.map((f) => [f, read(f)])) as FormValues

    const result = validateInquiry(values, localToday())
    if (!result.ok) {
      setErrors(result.errors)
      setStatus('idle')
      const first = FIELDS.find((f) => result.errors[f])
      const field = first && el.elements.namedItem(first)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    setErrors({})

    // Bots get the same thank-you, so they learn nothing. Nothing is sent.
    if (looksLikeBot({ honeypot: read('company'), startedAt: startedAt.current, now: Date.now() })) return finish(el)

    setStatus('sending')
    const outcome = await sendInquiry(result.data, { accessKey: import.meta.env.VITE_WEB3FORMS_KEY ?? '' })
    if (outcome === 'sent') {
      track('inquiry-sent')
      finish(el)
    }
    else setStatus(outcome)
  }

  /** Typing in a field clears its old error. */
  const onChange = (event: FormEvent<HTMLFormElement>) => {
    const name = (event.target as HTMLInputElement).name as FieldName
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }))
    if (status === 'sent' || status === 'failed') setStatus('idle')
  }

  const sending = status === 'sending'

  return (
    <section id="book" aria-labelledby="book-title" className="border-t border-line bg-ink-900">
      <div className="mx-auto grid max-w-360 gap-14 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <FxText effect="led" className="type-label mb-4 text-xs text-ash">{booking.eyebrow}</FxText>
          <FxText as="h2" effect="flicker" id="book-title" className="type-display text-5xl md:text-6xl">
            {booking.title}
          </FxText>
          <FxText effect="words" className="mt-6 max-w-[40ch] text-lg text-ash">
            {booking.body}
          </FxText>

          <div className="mt-10">
            <p className="type-label text-xs text-ash">Or reach CLS directly</p>
            <ContactButtons />
          </div>
        </div>

        <form
          ref={form}
          aria-label="Booking inquiry"
          noValidate // our own messages, under each field, instead of the browser's bubbles
          onSubmit={onSubmit}
          onChange={onChange}
          className="relative grid gap-6 border border-line bg-ink-950 p-5 sm:grid-cols-2 md:p-8 lg:col-span-7"
        >
          {filled && (
            <p role="status" className="flex items-start gap-2 border-l-2 border-signal pl-3 text-sm text-bone sm:col-span-2">
              <ListChecks aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ash" strokeWidth={1.5} />
              {picker.filledNote.replace('{source}', filled.source).replace('{package}', filled.packageName)}
            </p>
          )}
          <Field label="Your name" name="name" autoComplete="name" required error={errors.name} className="sm:col-span-2" />
          <Field
            label="Mobile number"
            name="mobile"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="0917 123 4567"
            required
            error={errors.mobile}
          />
          <SelectField
            label="Event type"
            name="eventType"
            options={picker.eventTypes}
            placeholder="Choose one"
            required
            error={errors.eventType}
          />
          <Field label="Event date" name="date" type="date" min={today} required error={errors.date} />
          <SelectField
            label="Package"
            name="package"
            options={[{ value: NOT_SURE.id, label: NOT_SURE.label }]}
            groups={PACKAGE_GROUPS}
            placeholder="Choose one"
            required
            error={errors.package}
          />
          <Field label="Venue and town" name="venue" required error={errors.venue} className="sm:col-span-2" />
          <TextareaField
            label="Message"
            name="message"
            maxLength={1000}
            hint="Optional. Program, start time, anything we should know."
            error={errors.message}
            className="sm:col-span-2"
          />

          {/* Spam trap: people never see or fill this. Bots that fill every field give themselves away. */}
          <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
            <label>
              Company
              <input type="text" name="company" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <div className="flex flex-col gap-3 sm:col-span-2">
            <Checkbox label={booking.consent} name="consent" required error={errors.consent} />
            <details className="group ml-8 text-sm text-ash">
              <summary className="w-fit cursor-pointer text-bone underline decoration-line underline-offset-4 transition-colors duration-150 ease-out hover:decoration-bone">
                {booking.privacy.title}
              </summary>
              <dl className="mt-3 grid gap-2 sm:grid-cols-[auto_1fr] sm:gap-x-4">
                {booking.privacy.points.map((p) => (
                  <div key={p.label} className="contents">
                    <dt className="type-label text-xs text-bone">{p.label}</dt>
                    <dd className="max-w-[60ch]">{p.text}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>

          <div className="flex flex-col gap-4 sm:col-span-2">
            <Button type="submit" disabled={sending} className="sm:self-start">
              {sending ? booking.sending : 'Send inquiry'}
            </Button>
            {status === 'sent' && (
              <p role="status" className="flex items-start gap-2 text-sm text-bone">
                <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-light-sky" strokeWidth={1.5} />
                {booking.sent}
              </p>
            )}
            {status === 'not-connected' && (
              <p role="status" className="flex items-start gap-2 text-sm text-bone">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-light-sky" strokeWidth={1.5} />
                {booking.notConnected}
              </p>
            )}
            {status === 'failed' && (
              <p role="alert" className="flex items-start gap-2 text-sm text-signal-bright">
                <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                {booking.failed}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
