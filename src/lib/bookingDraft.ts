import type { ShowChoice } from './recommendPackage'

/** What the package picker hands to the booking form. */
export type BookingDraft = { eventType: string; crowd: string; packageName: string; message: string }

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

export function draftMessage(packageName: string, { eventType, crowd, venue }: ShowChoice) {
  const event = EVENT_PHRASE[eventType] ?? `a ${eventType.toLowerCase()}`
  return `Hi CLS, I'm interested in the ${packageName} package for ${event}, ${crowd.toLowerCase()} guests, ${venue.toLowerCase()}. Please send me a quote.`
}
