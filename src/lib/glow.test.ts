import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BLOBS, blobDrift, blendOnInk, contrastRatio } from './glow'

const theme = readFileSync(join(process.cwd(), 'src/styles/theme.css'), 'utf8')
const token = (name: string) => theme.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i'))![1]

describe('soft background blobs', () => {
  it('has 4 blobs, one in each logo colour', () => {
    expect(BLOBS.map((b) => b.color).sort()).toEqual(['light-amber', 'light-pink', 'light-sky', 'signal'])
  })

  it('starts each blob at its home spot and only drifts a little as you scroll', () => {
    BLOBS.forEach((_, i) => {
      expect(blobDrift(i, 0)).toEqual({ xPercent: 0, yPercent: 0 })
      for (let p = 0; p <= 1; p += 0.05) {
        const d = blobDrift(i, p)
        expect(Math.abs(d.xPercent)).toBeLessThanOrEqual(40)
        expect(Math.abs(d.yPercent)).toBeLessThanOrEqual(40)
      }
    })
  })

  it('moves the blobs different ways, so they swap places instead of sliding together', () => {
    const ends = BLOBS.map((_, i) => blobDrift(i, 1))
    expect(new Set(ends.map((d) => `${Math.sign(d.xPercent)},${Math.sign(d.yPercent)}`)).size).toBeGreaterThanOrEqual(3)
  })

  it('stays faint: grey text keeps AA contrast (4.5:1) even where all 4 blobs overlap at full strength', () => {
    const bg = blendOnInk(
      token('ink-950'),
      BLOBS.map((b) => ({ hex: token(b.color), alpha: b.strength })),
    )
    expect(contrastRatio(token('ash'), bg)).toBeGreaterThanOrEqual(4.5)
  })

  it('measures contrast like WCAG does', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 0)
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 1)
  })
})
