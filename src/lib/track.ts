/** The only things the site ever counts. Names only: never names, numbers or messages. */
export type TrackEvent = 'contact-messenger' | 'contact-call' | 'contact-sms' | 'contact-email' | 'inquiry-sent'

type Tracker = { track: (event: string) => void }

/**
 * Counts one event with the cookieless analytics tool, when one is set up at launch
 * (Cloudflare Zaraz or Umami; chosen in Phase 5). Without one it does nothing.
 * It never breaks the page, even when an ad blocker stops the tool.
 */
export function track(event: TrackEvent, win: Window = window) {
  const tools = win as unknown as { zaraz?: Tracker; umami?: Tracker }
  try {
    ;(tools.zaraz ?? tools.umami)?.track(event)
  } catch {
    // counting is never worth an error for the visitor
  }
}
