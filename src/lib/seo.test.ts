import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SHARE_IMAGE, SITE_META, headTags, jsonLdScript, localBusiness, parseSiteUrl, robotsTxt, sitemapXml } from './seo'

const SITE = 'https://cls.example.ph'
const indexHtml = readFileSync(join(process.cwd(), 'index.html'), 'utf8')

describe('site address (SITE_URL, set at launch)', () => {
  it('accepts a plain https address and drops a trailing slash', () => {
    expect(parseSiteUrl('https://cls.example.ph/')).toBe(SITE)
    expect(parseSiteUrl(' https://cls-website.pages.dev ')).toBe('https://cls-website.pages.dev')
  })

  it('refuses anything else, so nothing broken goes live', () => {
    for (const bad of [undefined, '', 'cls.example.ph', 'http://cls.example.ph', 'https://cls.example.ph/page?x=1', 'javascript:alert(1)']) {
      expect(parseSiteUrl(bad)).toBeNull()
    }
  })
})

describe('page title and description', () => {
  it('are the ones in index.html (one source for search and for share previews)', () => {
    expect(indexHtml).toContain(`<title>${SITE_META.title}</title>`)
    expect(indexHtml).toContain(SITE_META.description)
  })

  it('keep the description short enough for Google (under 160 characters)', () => {
    expect(SITE_META.description.length).toBeLessThanOrEqual(160)
  })
})

describe('share preview tags (Facebook, Messenger)', () => {
  it('always tells Facebook the name, title, description and Philippine English', () => {
    const tags = headTags(null)
    expect(tags).toContain('<meta property="og:type" content="website">')
    expect(tags).toContain('<meta property="og:site_name" content="Cotejar Lights and Sounds">')
    expect(tags).toContain('<meta property="og:locale" content="en_PH">')
    expect(tags).toContain('<meta name="twitter:card" content="summary_large_image">')
  })

  it('leaves out the links that need the real address until it is set', () => {
    const tags = headTags(null)
    expect(tags).not.toContain('og:url')
    expect(tags).not.toContain('og:image"')
    expect(tags).not.toContain('rel="canonical"')
  })

  it('adds the canonical link, page address and the 1200×630 share picture once the address is set', () => {
    const tags = headTags(SITE)
    expect(tags).toContain(`<link rel="canonical" href="${SITE}/">`)
    expect(tags).toContain(`<meta property="og:url" content="${SITE}/">`)
    expect(tags).toContain(`<meta property="og:image" content="${SITE}${SHARE_IMAGE.path}">`)
    expect(tags).toContain('<meta property="og:image:width" content="1200">')
    expect(tags).toContain('<meta property="og:image:height" content="630">')
  })

  it('escapes text so a quote can never break the page', () => {
    expect(headTags(null)).not.toMatch(/content="[^"]*"[^ >\n]/)
  })
})

describe('business info for Google (LocalBusiness JSON-LD)', () => {
  const data = localBusiness(SITE) as Record<string, unknown>

  it('says who and where CLS is, from the site facts only', () => {
    expect(data['@context']).toBe('https://schema.org')
    expect(data['@type']).toBe('LocalBusiness')
    expect(data.name).toBe('Cotejar Lights and Sounds')
    expect(data.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Bindoy',
      addressRegion: 'Negros Oriental',
      addressCountry: 'PH',
    })
  })

  it('lists the towns served, the phone, email and Facebook page', () => {
    expect(data.areaServed).toEqual(expect.arrayContaining([{ '@type': 'City', name: 'Bindoy, Negros Oriental' }]))
    expect(data.telephone).toBe('+639614684737')
    expect(data.email).toBe('mvrkcotejar0417@gmail.com')
    expect(data.sameAs).toEqual(['https://www.facebook.com/clspro30'])
  })

  it('adds the address, logo and picture only once the site address is set (Google needs full links)', () => {
    expect(data.url).toBe(`${SITE}/`)
    expect(data.image).toBe(`${SITE}${SHARE_IMAGE.path}`)
    const before = localBusiness(null) as Record<string, unknown>
    expect(before.url).toBeUndefined()
    expect(before.logo).toBeUndefined()
  })

  it('gives the price range from the CLS price list', () => {
    expect(data.priceRange).toBe('₱6,000–₱60,000')
  })

  it('never invents facts that CLS has not sent (street address, hours)', () => {
    expect(JSON.stringify(data)).not.toMatch(/streetAddress|openingHours/)
  })

  it('writes a script tag that text inside can never close early', () => {
    const tag = jsonLdScript({ name: '</script><script>alert(1)</script>' })
    expect(tag.startsWith('<script type="application/ld+json">')).toBe(true)
    expect(tag.match(/<\/script>/g)).toHaveLength(1)
  })
})

describe('robots.txt and sitemap.xml', () => {
  it('lets search engines in, keeps the design check pages out, and points to the sitemap once the address is set', () => {
    expect(robotsTxt(null)).toBe('User-agent: *\nAllow: /\nDisallow: /tokens\nDisallow: /fixture\n')
    expect(robotsTxt(SITE)).toContain(`Sitemap: ${SITE}/sitemap.xml`)
  })

  it('lists the one page with the date it changed', () => {
    const xml = sitemapXml(SITE, '2026-12-09')
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain(`<loc>${SITE}/</loc>`)
    expect(xml).toContain('<lastmod>2026-12-09</lastmod>')
  })
})

describe('first paint on phones (Phase 4 batch D)', () => {
  it('index.html preloads the CLS logo, the largest thing on a phone screen at load', () => {
    expect(indexHtml).toMatch(/<link rel="preload" as="image" href="\/brand\/cls-logo.svg" type="image\/svg\+xml" fetchpriority="high" \/>/)
  })
})

describe('business name spelling', () => {
  it('is "Cotejar", the official spelling (Wilgen, 2026-12-09), everywhere visitors and search engines see it', async () => {
    const { business } = await import('../content/site')
    expect(business.name).toBe('Cotejar Lights and Sounds')
    const shipped = [
      indexHtml,
      readFileSync(join(process.cwd(), 'public/brand/cls-logo.svg'), 'utf8'),
      readFileSync(join(process.cwd(), 'src/content/site.ts'), 'utf8'),
      readFileSync(join(process.cwd(), 'src/lib/seo.ts'), 'utf8'),
    ]
    for (const text of shipped) expect(text).not.toMatch(/cotijar/i)
  })
})
