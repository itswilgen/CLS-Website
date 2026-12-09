import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from './glow'
import { FX } from './textFx'

const css = readFileSync(join(__dirname, '../styles/theme.css'), 'utf8')
const token = (name: string) => css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1] ?? ''

describe('theme colours (WCAG AA)', () => {
  it('text on the red buttons and chips is at least 4.5:1 (it is 14 px, so small text)', () => {
    expect(contrastRatio(token('on-signal'), token('signal'))).toBeGreaterThanOrEqual(4.5)
  })

  it('no component puts bone text on the red background (4.4:1, just under AA)', () => {
    const files = readdirSync(join(__dirname, '..'), { recursive: true, encoding: 'utf8' }).filter(
      (f) => /\.(tsx|css)$/.test(f) && !f.includes('.test.'),
    )
    const bad = files.filter((f) =>
      readFileSync(join(__dirname, '..', f), 'utf8')
        // each class string on its own ('a' : 'b' branches are separate strings)
        .match(/(['"`])[^'"`\n]*\1/g)
        ?.some((str) => /bg-signal(?![-/\w])/.test(str) && /text-bone\b/.test(str)),
    )
    expect(bad).toEqual([])
  })

  it('words lighting up: readable before and after (gray to white, Wilgen 2026-12-09)', () => {
    const ink = token('ink-950')
    expect(contrastRatio(token(FX.wordFrom), ink)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(token(FX.wordTo), ink)).toBeGreaterThan(contrastRatio(token(FX.wordFrom), ink))
  })
})
