import { describe, expect, it } from 'vitest'
import { picker } from '../content/site'
import { findPackage } from '../content/packages'
import { recommendPackage } from './recommendPackage'

const pick = (eventType: string, venue: string) => recommendPackage({ eventType, venue })

describe('recommendPackage (draft rule by event type and venue, CLS to confirm)', () => {
  it('suggests Standard 3 indoors and Outdoor 1 outdoors for most events', () => {
    for (const eventType of ['Wedding', 'Debut', 'Corporate', 'School / Church']) {
      expect(pick(eventType, 'Indoor').name).toBe('Standard 3')
      expect(pick(eventType, 'Outdoor').name).toBe('Outdoor 1')
    }
  })

  it('gives a fiesta a truss stage', () => {
    const indoor = pick('Fiesta', 'Indoor')
    expect(indoor.name).toBe('Package 1')
    expect(indoor.steps).toEqual({ outdoor: false, event: 'fiesta' })
    expect(pick('Fiesta', 'Outdoor').name).toBe('Outdoor 2')
  })

  it('gives a concert the biggest stage of its kind', () => {
    expect(pick('Concert', 'Indoor').name).toBe('Package 3')
    const outdoor = pick('Concert', 'Outdoor')
    expect(outdoor.name).toBe('Outdoor 3')
    expect(outdoor.price).toBe(60_000)
    expect(outdoor.steps).toEqual({ outdoor: true, event: 'concert' })
  })

  it('gives a real package with its price for every choice the picker offers', () => {
    for (const eventType of picker.eventTypes)
      for (const venue of picker.venues) {
        const r = pick(eventType, venue)
        expect(findPackage(r.id)?.name).toBe(r.name)
        expect(r.price).toBe(findPackage(r.id)?.price)
        expect([0, 1, 2, 3]).toContain(r.size)
      }
  })

  it('grows the stage sketch with the package', () => {
    expect(pick('Wedding', 'Indoor').size).toBeLessThan(pick('Concert', 'Indoor').size)
    expect(pick('Concert', 'Outdoor').size).toBe(3)
  })

  it('falls back to Standard 3 for a choice it does not know', () => {
    const r = pick('Birthday', 'Beach')
    expect(r.name).toBe('Standard 3')
    expect(r.steps).toEqual({ outdoor: false, event: null })
  })
})
