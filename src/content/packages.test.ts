import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { NOT_INCLUDED, PRICE_NOTE, allPackages, findPackage, packageGroups, peso, priceRange, tableCells } from './packages'

/** Every package and price, copied from the CLS price-list posters (brand/price-list/, 2026-12-09). */
const POSTER_PRICES: Record<string, number> = {
  'Standard 1': 10_000,
  'Standard 2': 12_000,
  'Plus LED 1': 21_000,
  'Standard 3': 16_000,
  'Plus LED 2': 25_000,
  'Plus LED 3': 30_000,
  Premium: 39_500,
  Gold: 49_500,
  'Package 1': 20_000,
  'Package 3': 30_000,
  'Package 4': 40_000,
  'Outdoor 1': 40_000,
  'Outdoor 2': 50_000,
  'Outdoor 3': 60_000,
  'Band Gears 1': 6_000,
  'Band Gears 2': 10_000,
  'LED wall, 24 panels': 10_000,
  'LED wall, 35 panels': 14_000,
  'LED wall, 40 panels': 16_000,
  'LED wall, 50 panels': 20_000,
  'LED wall, 72 panels': 30_000,
}

describe('CLS packages (from the price-list posters)', () => {
  it('has every poster package at its poster price, and nothing more', () => {
    const got = Object.fromEntries(allPackages.map((p) => [p.name, p.price]))
    expect(got).toEqual(POSTER_PRICES)
  })

  it('sorts them into six groups, each with a short line and at least one package', () => {
    expect(packageGroups.map((g) => g.label)).toEqual([
      'Small venue',
      'Big venue',
      'Indoor stage',
      'Outdoor stage',
      'Band gear',
      'LED wall only',
    ])
    for (const g of packageGroups) {
      expect(g.blurb.length).toBeGreaterThan(10)
      expect(g.packages.length).toBeGreaterThan(0)
    }
  })

  it('lists what each package includes', () => {
    for (const p of allPackages) expect(p.includes.length, p.name).toBeGreaterThan(0)
    expect(findPackage('gold')?.includes).toContain('2 spark machines')
    expect(findPackage('standard-1')?.includes).toContain('2 wireless mics')
    expect(findPackage('outdoor-3')?.includes).toContain('8 wireless mics')
  })

  it('gives each package the cells of the packages table', () => {
    expect(tableCells(findPackage('gold')!)).toEqual({
      led: '72 panels, 26.24 × 8.2 ft',
      sound: 'Line-array speakers',
      lights: 'Moving heads, 2 PAR light bars, 16 PAR LED',
      mics: '4',
      extras: '2 haze machines, 2 spark machines',
    })
    expect(tableCells(findPackage('standard-1')!).led).toBe(NOT_INCLUDED)
    expect(NOT_INCLUDED).toBe('No')
    expect(tableCells(findPackage('package-4')!).lights).toBe('3 truss rows of lights, 2 PAR light bars')
    expect(tableCells(findPackage('led-40')!)).toMatchObject({ led: '40 panels, 13.5 × 8.2 ft', sound: 'No', mics: 'No' })
    expect(tableCells(findPackage('band-gears-1')!).sound).toBe('Drum set, instrument amps, stage monitors, mic stands')
  })

  it('describes each stage for the drawing', () => {
    for (const p of allPackages) expect(p.stage, p.name).toBeDefined()
    expect(findPackage('gold')?.stage).toMatchObject({ speakers: 'line-array', truss: 0 })
    expect(findPackage('package-3')?.stage).toMatchObject({ truss: 2, outdoor: false })
    expect(findPackage('outdoor-3')?.stage).toMatchObject({ truss: 3, outdoor: true })
    expect(findPackage('band-gears-2')?.stage.band).toBe(true)
  })

  it('keeps the band gear mixer upgrades', () => {
    const band = packageGroups.find((g) => g.id === 'band')
    expect(band?.addOns?.map((a) => a.price)).toEqual([1_000, 3_000, 7_000])
  })

  it('has unique ids that findPackage can look up', () => {
    const ids = allPackages.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(findPackage(id)?.id).toBe(id)
    expect(findPackage('nope')).toBeUndefined()
  })

  it('writes prices the Philippine way', () => {
    expect(peso(6000)).toBe('₱6,000')
    expect(peso(49_500)).toBe('₱49,500')
    expect(priceRange).toEqual({ min: 6_000, max: 60_000 })
  })

  it('keeps the poster note about discounts', () => {
    expect(PRICE_NOTE).toBe('Prices may vary due to discounts.')
  })
})

/** The posters show the owner's TIN. It must never reach the code, the site or git. */
describe('no TIN anywhere in the site', () => {
  const roots = ['src', 'public', 'docs', 'index.html']
  const files: string[] = []
  const walk = (path: string) => {
    if (statSync(path).isDirectory()) for (const f of readdirSync(path)) walk(join(path, f))
    else if (/\.(ts|tsx|css|html|md|json|txt|svg|xml)$|_headers$/.test(path)) files.push(path)
  }
  for (const r of roots) walk(r)

  it('finds no TIN number in any text file', () => {
    expect(files.length).toBeGreaterThan(20)
    const tin = /\d{3}-\d{3}-\d{3}-\d{3}/ // the shape of a Philippine TIN
    const hits = files.filter((f) => !f.endsWith('packages.test.ts') && tin.test(readFileSync(f, 'utf8')))
    expect(hits).toEqual([])
  })
})
