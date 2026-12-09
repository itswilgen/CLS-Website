import { findPackage } from '../content/packages'

/**
 * DRAFT rule for the package picker (04 · Build your show): event type + venue → one real CLS package.
 * Crowd size was removed on 2026-12-09 (Wilgen's request). CLS has not confirmed the rule yet: the site says so
 * next to the result, and CLS picks the real package with each quote.
 * TODO(content): CLS to confirm which package fits each event type and venue.
 */

type EventStep = 'fiesta' | 'concert' | null

/** Most events get the first package; a fiesta one step up; a concert the biggest stage of its kind. */
const RULE: Record<'indoor' | 'outdoor', Record<'base' | 'fiesta' | 'concert', string>> = {
  indoor: { base: 'standard-3', fiesta: 'package-1', concert: 'package-3' },
  outdoor: { base: 'outdoor-1', fiesta: 'outdoor-2', concert: 'outdoor-3' },
}

/** How big the stage sketch draws each package (0 to 3). */
const SKETCH_SIZE: Record<string, number> = {
  'standard-3': 1,
  'package-1': 1,
  'package-3': 2,
  'outdoor-1': 2,
  'outdoor-2': 3,
  'outdoor-3': 3,
}

export type ShowChoice = { eventType: string; venue: string }
export type Recommendation = {
  id: string
  name: string
  price: number
  /** How full the stage sketch is, 0 to 3. */
  size: number
  /** Which rules shaped the pick. */
  steps: { outdoor: boolean; event: EventStep }
}

export function recommendPackage({ eventType, venue }: ShowChoice): Recommendation {
  const outdoor = venue === 'Outdoor'
  const event: EventStep = eventType === 'Fiesta' ? 'fiesta' : eventType === 'Concert' ? 'concert' : null
  const id = RULE[outdoor ? 'outdoor' : 'indoor'][event ?? 'base']
  const pkg = findPackage(id)
  if (!pkg) throw new Error(`Unknown package: ${id}`)
  return { id, name: pkg.name, price: pkg.price, size: SKETCH_SIZE[id] ?? 1, steps: { outdoor, event } }
}
