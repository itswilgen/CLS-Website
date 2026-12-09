/**
 * CLS packages and prices, typed from the CLS price-list posters (2026-12-09).
 * The posters stay local in brand/price-list/ (they show the owner's TIN, which never goes on the site).
 * "Includes" lists only what a poster names or clearly shows.
 *
 * TODO(content): CLS to confirm
 * - Package 2 (indoor stage): no poster was sent, so it is left out.
 * - LED wall sizes: the "LED wall only" poster and the package posters give different sizes for the same
 *   panel count (for example 72 panels: 26.24 × 8.2 ft vs 20 × 10 ft). The site uses the "LED wall only" sizes.
 */

/** What the stage drawing shows (src/components/PackageStage.tsx). */
export type Stage = {
  speakers: 'stands' | 'stands-subs' | 'line-array' | 'truss' | 'none'
  /** Speakers on stands: 2 or 4. */
  speakerCount?: number
  /** Indoor: rows of truss over the stage. Outdoor: 1 frame, 2 bigger frame, 3 bigger frame with a second span. */
  truss: 0 | 1 | 2 | 3
  outdoor: boolean
  band: boolean
  movingHeads: boolean
}

export type Package = {
  id: string
  name: string
  /** In pesos, as on the poster. */
  price: number
  /** LED wall panels (P3), if the package has one. */
  led?: number
  sound?: string
  lights?: string
  mics?: number
  extras?: string[]
  stage: Stage
  /** Every line above, for lists and the booking text. */
  includes: string[]
}
export type AddOn = { name: string; price: number }
export type PackageGroup = {
  id: string
  label: string
  blurb: string
  packages: Package[]
  addOns?: AddOn[]
}

export const PRICE_NOTE = 'Prices may vary due to discounts.'

/** LED wall sizes from the "LED wall only" poster (see the TODO above). */
export const LED_SIZES: Record<number, { width: number; height: number }> = {
  24: { width: 10, height: 7 },
  35: { width: 12, height: 8.2 },
  40: { width: 13.5, height: 8.2 },
  50: { width: 17, height: 8.2 },
  72: { width: 26.24, height: 8.2 },
}
const ledSize = (panels: number) => `${LED_SIZES[panels].width} × ${LED_SIZES[panels].height} ft`

type Spec = Omit<Package, 'includes' | 'stage'> & { stage: Partial<Stage> }

function pkg(spec: Spec): Package {
  const stage: Stage = { speakers: 'none', truss: 0, outdoor: false, band: false, movingHeads: false, ...spec.stage }
  const includes = [
    spec.led && `LED wall, ${spec.led} panels (${ledSize(spec.led)})`,
    spec.sound,
    spec.lights,
    spec.mics && `${spec.mics} wireless mics`,
    ...(spec.extras ?? []),
  ].filter((line): line is string => Boolean(line))
  return { ...spec, stage, includes }
}

const BARS = '2 PAR light bars'
const venueLights = (par: number) => `Moving heads, ${BARS}, ${par} PAR LED`
const haze = (n: number) => (n === 1 ? '1 haze machine' : `${n} haze machines`)
const SMALL = (n: number, subs = false): Partial<Stage> => ({
  speakers: subs ? 'stands-subs' : 'stands',
  speakerCount: n,
  movingHeads: true,
})
const BIG: Partial<Stage> = { speakers: 'line-array', movingHeads: true }
const BAND = 'stage monitors, mic stands'

export const packageGroups: PackageGroup[] = [
  {
    id: 'small',
    label: 'Small venue',
    blurb: 'Speakers on stands, for a small hall or room.',
    packages: [
      pkg({ id: 'standard-1', name: 'Standard 1', price: 10_000, sound: '2 speakers on stands', lights: venueLights(8), mics: 2, extras: [haze(1)], stage: SMALL(2) }),
      pkg({ id: 'standard-2', name: 'Standard 2', price: 12_000, sound: '4 speakers on stands, 2 subwoofers', lights: venueLights(8), mics: 4, extras: [haze(1)], stage: SMALL(4, true) }),
      pkg({ id: 'plus-led-1', name: 'Plus LED 1', price: 21_000, led: 24, sound: '2 speakers on stands', lights: venueLights(8), mics: 4, extras: [haze(2)], stage: SMALL(2) }),
    ],
  },
  {
    id: 'big',
    label: 'Big venue',
    blurb: 'Line-array speakers, for a big hall.',
    packages: [
      pkg({ id: 'standard-3', name: 'Standard 3', price: 16_000, sound: 'Line-array speakers', lights: venueLights(16), mics: 4, extras: [haze(2)], stage: BIG }),
      pkg({ id: 'plus-led-2', name: 'Plus LED 2', price: 25_000, led: 24, sound: 'Line-array speakers', lights: venueLights(8), mics: 4, extras: [haze(2)], stage: BIG }),
      pkg({ id: 'plus-led-3', name: 'Plus LED 3', price: 30_000, led: 35, sound: 'Line-array speakers', lights: venueLights(16), mics: 4, extras: [haze(2)], stage: BIG }),
      pkg({ id: 'premium', name: 'Premium', price: 39_500, led: 50, sound: 'Line-array speakers', lights: venueLights(16), mics: 4, extras: [haze(2)], stage: BIG }),
      pkg({ id: 'gold', name: 'Gold', price: 49_500, led: 72, sound: 'Line-array speakers', lights: venueLights(16), mics: 4, extras: [haze(2), '2 spark machines'], stage: BIG }),
    ],
  },
  {
    id: 'indoor',
    label: 'Indoor stage',
    blurb: 'A truss stage with lights, for a covered court or gym.',
    packages: [
      pkg({ id: 'package-1', name: 'Package 1', price: 20_000, sound: 'Line-array speakers', lights: `1 truss row of lights, ${BARS}`, mics: 4, extras: [haze(2)], stage: { speakers: 'line-array', truss: 1 } }),
      pkg({ id: 'package-3', name: 'Package 3', price: 30_000, sound: 'Line-array speakers', lights: `2 truss rows of lights, ${BARS}`, mics: 4, extras: [haze(2)], stage: { speakers: 'line-array', truss: 2 } }),
      pkg({ id: 'package-4', name: 'Package 4', price: 40_000, sound: 'Line-array speakers', lights: `3 truss rows of lights, ${BARS}`, mics: 4, extras: [haze(2)], stage: { speakers: 'line-array', truss: 3 } }),
    ],
  },
  {
    id: 'outdoor',
    label: 'Outdoor stage',
    blurb: 'A truss frame with lights and speakers, for a field or plaza.',
    packages: [
      pkg({ id: 'outdoor-1', name: 'Outdoor 1', price: 40_000, sound: 'Speakers on the truss', lights: `Truss frame with lights, ${BARS}`, mics: 4, stage: { speakers: 'truss', truss: 1, outdoor: true } }),
      pkg({ id: 'outdoor-2', name: 'Outdoor 2', price: 50_000, sound: 'Line-array speakers', lights: `Bigger truss frame with lights, ${BARS}`, mics: 8, stage: { speakers: 'line-array', truss: 2, outdoor: true } }),
      pkg({ id: 'outdoor-3', name: 'Outdoor 3', price: 60_000, sound: 'Line-array speakers', lights: `Bigger truss frame, a second light span, ${BARS}`, mics: 8, stage: { speakers: 'line-array', truss: 3, outdoor: true } }),
    ],
  },
  {
    id: 'band',
    label: 'Band gear',
    blurb: 'Drums, amps and monitors for a live band.',
    packages: [
      pkg({ id: 'band-gears-1', name: 'Band Gears 1', price: 6_000, sound: `Drum set, instrument amps, ${BAND}`, stage: { band: true } }),
      pkg({ id: 'band-gears-2', name: 'Band Gears 2', price: 10_000, sound: `Drum set, more instrument amps, more ${BAND}`, stage: { band: true } }),
    ],
    addOns: [
      // Three mixers on the poster, each "+ Php … (mixer)". TODO(content): the model of each, from CLS.
      { name: 'Mixer', price: 1_000 },
      { name: 'Mixer', price: 3_000 },
      { name: 'Mixer', price: 7_000 },
    ],
  },
  {
    id: 'led',
    label: 'LED wall only',
    blurb: 'P3 LED wall panels, without sound or lights.',
    packages: [24, 35, 40, 50, 72].map((panels, i) =>
      pkg({ id: `led-${panels}`, name: `LED wall, ${panels} panels`, price: [10_000, 14_000, 16_000, 20_000, 30_000][i], led: panels, stage: {} }),
    ),
  },
]

export const allPackages: Package[] = packageGroups.flatMap((g) => g.packages)

export const findPackage = (id: string) => allPackages.find((p) => p.id === id)

/** What an empty table cell says: the package does not include it (shown in red, Wilgen's request 2026-12-09). */
export const NOT_INCLUDED = 'No'

/** The cells of one row in the packages table (NOT_INCLUDED when the package has none). */
export function tableCells(p: Package) {
  return {
    led: p.led ? `${p.led} panels, ${ledSize(p.led)}` : NOT_INCLUDED,
    sound: p.sound ?? NOT_INCLUDED,
    lights: p.lights ?? NOT_INCLUDED,
    mics: p.mics ? String(p.mics) : NOT_INCLUDED,
    extras: p.extras?.length ? p.extras.join(', ') : NOT_INCLUDED,
  }
}

/** The booking form's "Package" answer when the visitor wants CLS to choose. */
export const NOT_SURE = { id: 'not-sure', label: 'Not sure yet, help me choose', sent: 'Not sure yet' }

/** What the booking email says for a package answer: "Gold (₱49,500)", or "Not sure yet". */
export function packageChoiceText(id: string) {
  if (id === NOT_SURE.id) return NOT_SURE.sent
  const p = findPackage(id)
  return p ? `${p.name} (${peso(p.price)})` : null
}

/** ₱49,500 */
export const peso = (amount: number) => `₱${amount.toLocaleString('en-US')}`

const prices = allPackages.map((p) => p.price)
export const priceRange = { min: Math.min(...prices), max: Math.max(...prices) }
