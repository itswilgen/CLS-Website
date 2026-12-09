import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { PackageStage } from './PackageStage'
import { findPackage } from '../content/packages'

const draw = (id: string) => render(<PackageStage pkg={findPackage(id)!} />).container
const parts = (c: HTMLElement, part: string) => c.querySelectorAll(`[data-part="${part}"]`)
const ledWidth = (c: HTMLElement) => Number(parts(c, 'led')[0]?.getAttribute('width'))

describe('PackageStage (line drawing of a package)', () => {
  it('is a picture only: screen readers get the text caption instead', () => {
    const c = draw('gold')
    expect(c.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('draws the LED wall at its size, and none when the package has no LED wall', () => {
    expect(parts(draw('standard-1'), 'led')).toHaveLength(0)
    expect(ledWidth(draw('gold'))).toBeGreaterThan(ledWidth(draw('plus-led-1')))
  })

  it('draws the right speakers', () => {
    expect(parts(draw('standard-1'), 'speaker-stand')).toHaveLength(2)
    expect(parts(draw('standard-2'), 'speaker-stand')).toHaveLength(4)
    expect(parts(draw('standard-2'), 'sub')).toHaveLength(2)
    expect(parts(draw('gold'), 'line-array').length).toBeGreaterThan(0)
  })

  it('draws one truss row per row in the package', () => {
    expect(parts(draw('package-1'), 'truss-row')).toHaveLength(1)
    expect(parts(draw('package-4'), 'truss-row')).toHaveLength(3)
    expect(parts(draw('outdoor-2'), 'truss-tower').length).toBeGreaterThan(0)
  })

  it('draws band gear and an LED wall alone', () => {
    expect(parts(draw('band-gears-1'), 'drum').length).toBeGreaterThan(0)
    const led = draw('led-72')
    expect(parts(led, 'led')).toHaveLength(1)
    expect(parts(led, 'speaker-stand')).toHaveLength(0)
  })
})
