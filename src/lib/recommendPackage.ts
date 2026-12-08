/**
 * DRAFT rule for the package picker (04 · Build your show). CLS has not confirmed it yet:
 * the site says so next to the result, and CLS picks the real package with each quote.
 * TODO(content): CLS to confirm the crowd sizes per package and the "one step up" rules.
 */
export const PACKAGES = ['Basic', 'Standard', 'Pro', 'Concert'] as const
export type PackageName = (typeof PACKAGES)[number]

/** The package each crowd size starts at (index into PACKAGES). */
const BY_CROWD: Record<string, number> = {
  'Up to 100': 0,
  'Up to 300': 1,
  'Up to 500': 2,
  'Up to 1,000': 2,
  '1,000+': 3,
}
const FALLBACK = 1 // Standard: the middle choice when the input is unknown

export type ShowChoice = { eventType: string; crowd: string; venue: string }
export type Recommendation = {
  name: PackageName
  level: number
  /** Which "one step up" rules moved the package. */
  steps: { outdoor: boolean; concert: boolean }
}

export function recommendPackage({ eventType, crowd, venue }: ShowChoice): Recommendation {
  const base = BY_CROWD[crowd]
  if (base === undefined) return { name: PACKAGES[FALLBACK], level: FALLBACK, steps: { outdoor: false, concert: false } }
  const steps = { outdoor: venue === 'Outdoor', concert: eventType === 'Concert' }
  const level = Math.min(PACKAGES.length - 1, base + Number(steps.outdoor) + Number(steps.concert))
  return { name: PACKAGES[level], level, steps }
}
