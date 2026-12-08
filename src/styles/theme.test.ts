/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { palette } from '../three/palette'

// Read the real file: the test config turns CSS processing off.
const css = readFileSync(resolve(__dirname, 'theme.css'), 'utf8')
const token = (name: string) => css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1].toLowerCase()

function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('theme tokens', () => {
  it('uses the three dot colours from the official CLS logo as secondary colours', () => {
    expect(token('light-sky')).toBe('#4cffff')
    expect(token('light-pink')).toBe('#ee55d4')
    expect(token('light-amber')).toBe('#fcf948')
  })

  it('keeps the 3D palette in step with the CSS tokens', () => {
    expect(palette.lightSky).toBe(token('light-sky'))
    expect(palette.lightPink).toBe(token('light-pink'))
    expect(palette.lightAmber).toBe(token('light-amber'))
    expect(palette.signal).toBe(token('signal'))
    expect(palette.ink950).toBe(token('ink-950'))
  })

  it('keeps ink text readable (AA) on every secondary wash', () => {
    for (const name of ['light-sky', 'light-pink', 'light-amber']) {
      expect(contrast(token(name)!, token('ink-950')!)).toBeGreaterThanOrEqual(4.5)
    }
  })
})
