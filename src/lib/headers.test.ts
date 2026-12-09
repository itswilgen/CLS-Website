import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseHeadersFile } from './headers'

const file = join(process.cwd(), 'public', '_headers')

describe('security headers (public/_headers, for Cloudflare Pages)', () => {
  const rules = existsSync(file) ? parseHeadersFile(readFileSync(file, 'utf8')) : {}
  const all = rules['/*'] ?? {}
  const csp = Object.fromEntries(
    (all['Content-Security-Policy'] ?? '')
      .split(';')
      .map((d) => d.trim().split(/\s+/))
      .filter((d) => d[0])
      .map(([name, ...values]) => [name, values]),
  )

  it('only runs scripts from this site: no inline scripts and no eval', () => {
    expect(csp['default-src']).toEqual(["'self'"])
    expect(csp['script-src']).toEqual(["'self'"])
  })

  it('lets the booking form send only to Web3Forms (blob: is the 3D loader reading textures from our own files)', () => {
    expect(csp['connect-src']).toEqual(["'self'", 'blob:', 'https://api.web3forms.com'])
  })

  it('allows the pictures the 3D people need (blob:) and nothing from other sites', () => {
    expect(csp['img-src']).toEqual(["'self'", 'data:', 'blob:'])
    expect(csp['font-src']).toEqual(["'self'"])
  })

  it('blocks plugins, framing by other sites and base-tag tricks', () => {
    expect(csp['object-src']).toEqual(["'none'"])
    expect(csp['frame-ancestors']).toEqual(["'none'"])
    expect(csp['base-uri']).toEqual(["'self'"])
    expect(csp['form-action']).toEqual(["'self'"])
  })

  it('sends the other safety headers', () => {
    expect(all['Strict-Transport-Security']).toMatch(/^max-age=\d{8,}/)
    expect(all['X-Content-Type-Options']).toBe('nosniff')
    expect(all['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
    expect(all['X-Frame-Options']).toBe('DENY')
    for (const off of ['camera=()', 'microphone=()', 'geolocation=()']) expect(all['Permissions-Policy']).toContain(off)
  })

  it('caches the hashed build files for a year, and photos for 30 days', () => {
    expect(rules['/assets/*']?.['Cache-Control']).toBe('public, max-age=31536000, immutable')
    expect(rules['/events/*']?.['Cache-Control']).toBe('public, max-age=2592000')
  })
})

describe('parseHeadersFile', () => {
  it('reads Cloudflare Pages blocks: a path, then indented "Name: value" lines', () => {
    expect(parseHeadersFile('# note\n/*\n  A: 1\n  B: two: parts\n\n/x/*\n  C: 3\n')).toEqual({
      '/*': { A: '1', B: 'two: parts' },
      '/x/*': { C: '3' },
    })
  })
})
