import { business, contactFacts, faq } from '../content/site.ts'
import { normalizeMobile } from './bookingForm.ts'
import { peso, priceRange } from '../content/packages.ts'

/**
 * Local SEO and share previews (Phase 4 batch C). Plain functions: the build (tools/seoPlugin.ts)
 * writes their output into index.html, robots.txt and sitemap.xml, so search engines and Facebook
 * see it without running the page's JavaScript. Only facts from src/content/site.ts, never invented ones.
 */

/** The page title and description. index.html uses the same text (a test keeps them in step). */
export const SITE_META = {
  title: 'Cotejar Lights and Sounds · Lights and Sound Rental in Bindoy, Negros Oriental',
  description:
    'Lights and sound rental in Bindoy, Negros Oriental: sound systems, stage lights and setup for weddings, fiestas, concerts and events.',
} as const

/** The Facebook / Messenger share picture (made at /share-image on the dev server). */
export const SHARE_IMAGE = {
  path: '/share.jpg',
  width: 1200,
  height: 630,
  alt: 'Cotejar Lights and Sounds: a stage lit in blue at a CLS event, with the CLS logo',
} as const

/** The site address from SITE_URL: https only, no path. Anything else gives null (set at launch). */
export function parseSiteUrl(raw: string | undefined) {
  const value = raw?.trim() ?? ''
  if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(value)) return null
  return value.replace(/\/$/, '')
}

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const meta = (attr: 'name' | 'property', key: string, content: string | number) =>
  `<meta ${attr}="${key}" content="${escapeAttr(String(content))}">`

/** Share preview tags. Links that need the full address are left out until SITE_URL is set. */
export function headTags(siteUrl: string | null) {
  const tags = [
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', business.name),
    meta('property', 'og:title', SITE_META.title),
    meta('property', 'og:description', SITE_META.description),
    meta('property', 'og:locale', 'en_PH'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', SITE_META.title),
    meta('name', 'twitter:description', SITE_META.description),
  ]
  if (siteUrl) {
    const image = `${siteUrl}${SHARE_IMAGE.path}`
    tags.unshift(`<link rel="canonical" href="${escapeAttr(siteUrl)}/">`)
    tags.push(
      meta('property', 'og:url', `${siteUrl}/`),
      meta('property', 'og:image', image),
      meta('property', 'og:image:type', 'image/jpeg'),
      meta('property', 'og:image:width', SHARE_IMAGE.width),
      meta('property', 'og:image:height', SHARE_IMAGE.height),
      meta('property', 'og:image:alt', SHARE_IMAGE.alt),
      meta('name', 'twitter:image', image),
    )
  }
  return tags.join('\n    ')
}

/** LocalBusiness data for Google: who and where CLS is, the towns it serves and how to reach it. */
export function localBusiness(siteUrl: string | null) {
  const [locality, region] = business.base.split(',').map((s) => s.trim())
  const phone = contactFacts.mobile ? normalizeMobile(contactFacts.mobile) : null
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: business.name,
    alternateName: business.short,
    description: SITE_META.description,
    address: { '@type': 'PostalAddress', addressLocality: locality, addressRegion: region, addressCountry: 'PH' },
    priceRange: `${peso(priceRange.min)}–${peso(priceRange.max)}`,
    areaServed: faq.towns.map((town) => ({ '@type': 'City', name: `${town}, ${region}` })),
    ...(phone ? { telephone: phone } : {}),
    ...(contactFacts.email ? { email: contactFacts.email } : {}),
    ...(contactFacts.messengerPage ? { sameAs: [`https://www.facebook.com/${contactFacts.messengerPage}`] } : {}),
    ...(siteUrl
      ? { url: `${siteUrl}/`, logo: `${siteUrl}/brand/cls-logo-512.png`, image: `${siteUrl}${SHARE_IMAGE.path}` }
      : {}),
  }
}

/** A JSON-LD script tag. `<` is escaped, so text inside can never close the tag early. */
export function jsonLdScript(data: unknown) {
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

/** robots.txt: everything open except the design check pages; the sitemap once the address is set. */
export function robotsTxt(siteUrl: string | null) {
  return `User-agent: *\nAllow: /\nDisallow: /tokens\nDisallow: /fixture\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ''}`
}

/** sitemap.xml with the one page. */
export function sitemapXml(siteUrl: string, lastmod: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${lastmod}</lastmod>
  </url>
</urlset>
`
}
