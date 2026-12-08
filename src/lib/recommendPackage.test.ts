import { describe, expect, it } from 'vitest'
import { picker } from '../content/site'
import { PACKAGES, recommendPackage } from './recommendPackage'

const pick = (eventType: string, crowd: string, venue: string) => recommendPackage({ eventType, crowd, venue })

describe('recommendPackage (draft rule, CLS to confirm)', () => {
  it('sizes an indoor wedding by its crowd', () => {
    expect(pick('Wedding', 'Up to 100', 'Indoor').name).toBe('Basic')
    expect(pick('Wedding', 'Up to 300', 'Indoor').name).toBe('Standard')
    expect(pick('Wedding', 'Up to 500', 'Indoor').name).toBe('Pro')
    expect(pick('Wedding', 'Up to 1,000', 'Indoor').name).toBe('Pro')
    expect(pick('Wedding', '1,000+', 'Indoor').name).toBe('Concert')
  })

  it('moves an outdoor event up one step, so the sound carries in the open air', () => {
    const r = pick('Debut', 'Up to 100', 'Outdoor')
    expect(r.name).toBe('Standard')
    expect(r.steps).toEqual({ outdoor: true, concert: false })
  })

  it('moves a concert up one step for a full stage show', () => {
    const r = pick('Concert', 'Up to 300', 'Indoor')
    expect(r.name).toBe('Pro')
    expect(r.steps).toEqual({ outdoor: false, concert: true })
  })

  it('never goes past the biggest package', () => {
    expect(pick('Concert', '1,000+', 'Outdoor').name).toBe('Concert')
    expect(pick('Concert', 'Up to 1,000', 'Outdoor').name).toBe('Concert')
  })

  it('gives a package for every choice the picker offers', () => {
    for (const eventType of picker.eventTypes)
      for (const crowd of picker.crowdSizes)
        for (const venue of picker.venues) {
          const r = pick(eventType, crowd, venue)
          expect(PACKAGES).toContain(r.name)
          expect(r.level).toBe(PACKAGES.indexOf(r.name))
        }
  })

  it('falls back to Standard for a choice it does not know, and says no step applied', () => {
    const r = pick('Birthday', 'Lots', 'Beach')
    expect(r.name).toBe('Standard')
    expect(r.steps).toEqual({ outdoor: false, concert: false })
  })
})
