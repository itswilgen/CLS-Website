import type { ShowChoice } from './recommendPackage'

/** What the package picker hands to the booking form. */
export type BookingDraft = {
  /** Empty when the visitor asked from 05 · Packages: the form keeps their own choice. */
  eventType: string
  packageId: string
  packageName: string
  message: string
  /** Where the visitor asked, for the form's "Filled in from …" note. */
  source: 'Build your show' | 'Packages'
}

type Listener = (draft: BookingDraft) => void

let current: BookingDraft | null = null
const listeners = new Set<Listener>()

/**
 * A tiny store between two sections that do not share a parent state:
 * "Ask about this package" (04) sets it, the booking form (09) fills itself in.
 * Nothing is saved anywhere: it lives only while the page is open.
 */
export const bookingDraft = {
  set(draft: BookingDraft) {
    current = draft
    for (const listener of listeners) listener(draft)
  },
  get: () => current,
  clear() {
    current = null
  },
  subscribe(listener: Listener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

/** "a debut", "a corporate event": so the message reads like a person wrote it. */
const EVENT_PHRASE: Record<string, string> = {
  Corporate: 'a corporate event',
  'School / Church': 'a school or church event',
}

export const eventPhrase = (eventType: string) => EVENT_PHRASE[eventType] ?? `a ${eventType.toLowerCase()}`

/** The ready message when the visitor asks from 05 · Packages (no event yet). */
export const packageMessage = (packageName: string) => `Hi CLS, I'm interested in the ${packageName} package. Please send me a quote.`

export function draftMessage(packageName: string, { eventType, venue }: ShowChoice) {
  return `Hi CLS, I'm interested in the ${packageName} package for ${eventPhrase(eventType)}, ${venue.toLowerCase()}. Please send me a quote.`
}
