import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { headTags, jsonLdScript, localBusiness, parseSiteUrl, robotsTxt, sitemapXml } from '../src/lib/seo.ts'
import { parseHeadersFile } from '../src/lib/headers.ts'

/**
 * Local SEO at build time (Phase 4 batch C): share tags and the LocalBusiness JSON-LD go into index.html,
 * and robots.txt and sitemap.xml are written next to it. SITE_URL (set at launch) turns on the links that
 * need the full address; until then they are left out and the build says so.
 */
export function seo(siteUrlRaw: string | undefined): Plugin {
  const siteUrl = parseSiteUrl(siteUrlRaw)
  return {
    name: 'cls-seo',
    transformIndexHtml: {
      order: 'post',
      handler: (html) =>
        html.replace('</head>', `    ${headTags(siteUrl)}\n    ${jsonLdScript(localBusiness(siteUrl))}\n  </head>`),
    },
    generateBundle() {
      if (!siteUrl) {
        this.warn('SITE_URL is not set: no canonical link, share picture link or sitemap yet (set it at launch).')
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) })
      if (siteUrl) {
        const today = new Date().toISOString().slice(0, 10)
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl, today) })
      }
    },
  }
}

/**
 * `npm run preview` only: sends the same headers as public/_headers, so the security policy can be
 * checked on this computer before it goes live (blocked items show in the browser console).
 */
export function previewHeaders(root: string): Plugin {
  return {
    name: 'cls-preview-headers',
    configurePreviewServer(server) {
      const rules = parseHeadersFile(readFileSync(join(root, 'public', '_headers'), 'utf8'))
      // PREVIEW_LAN=1: the phone test over Wi-Fi (http://<Mac's address>:5191). That address has no https,
      // so the two https-only rules are dropped there (the https upgrade, and COOP, which browsers ignore on http
      // and complain about in the console); every other header stays the same.
      const all = rules['/*']
      if (process.env.PREVIEW_LAN && all) {
        all['Content-Security-Policy'] = all['Content-Security-Policy']?.replace(/;\s*upgrade-insecure-requests/, '')
        delete all['Cross-Origin-Opener-Policy']
      }
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '/').split('?')[0]
        for (const [pattern, headers] of Object.entries(rules)) {
          const prefix = pattern.replace(/\*$/, '')
          if (pattern === '/*' || path.startsWith(prefix)) {
            for (const [name, value] of Object.entries(headers)) res.setHeader(name, value)
          }
        }
        next()
      })
    },
  }
}
