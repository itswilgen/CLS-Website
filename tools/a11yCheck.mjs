// Accessibility pass (Phase 4 batch D): run with the production preview on (npm run preview), then `npm run check:a11y`.
// For each screen size and motion setting it scrolls the whole page (so every effect has played), then checks:
// axe WCAG 2.1 AA rules, sideways scrolling (reflow at 320 px = 200% zoom on a 640 px screen), and a keyboard walk:
// every Tab stop is visible, has a name, shows a focus ring, and is not inside something hidden from screen readers.
// puppeteer-core and axe-core come with Lighthouse (a dev dependency); nothing here ships to visitors.
import puppeteer from 'puppeteer-core'
import axe from 'axe-core'

const URL = process.env.URL ?? 'http://localhost:5191/'
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const RUNS = [
  { name: 'desktop 1440', width: 1440, height: 900, motion: 'no-preference' },
  { name: 'phone 375', width: 375, height: 812, motion: 'no-preference', mobile: true },
  { name: 'reflow 320, reduced motion', width: 320, height: 640, motion: 'reduce', mobile: true },
  { name: 'desktop 1440, reduced motion', width: 1440, height: 900, motion: 'reduce' },
]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
let failed = 0
for (const run of RUNS) {
  const page = await browser.newPage()
  await page.setViewport({ width: run.width, height: run.height, isMobile: !!run.mobile, hasTouch: !!run.mobile })
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: run.motion }])
  // the site's CSP blocks injected scripts (good); only this test browser skips it, to load the axe checker
  await page.setBypassCSP(true)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(URL, { waitUntil: 'load', timeout: 60000 })
  await sleep(1500)
  // scroll down the whole page and back, so every effect plays and settles
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= height; y += Math.round(run.height * 0.6)) {
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await sleep(120)
  }
  await sleep(2500)
  await page.evaluate(() => window.scrollTo(0, 0))
  await sleep(1500)

  await page.addScriptTag({ content: axe.source })
  const axeResult = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 4).map((n) => n.target.join(' ') + ' :: ' + n.failureSummary.split('\n')[1]?.trim()) }))
  })
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)

  // keyboard walk from the top
  const stops = []
  await page.evaluate(() => document.activeElement?.blur())
  for (let i = 0; i < 90; i++) {
    await page.keyboard.press('Tab')
    await sleep(60)
    const s = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const cs = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none'
      // a visually hidden radio shows its ring on the next element (peer-focus-visible)
      const peer = el.matches('.sr-only') && el.nextElementSibling ? getComputedStyle(el.nextElementSibling) : null
      const peerRing = !!peer && peer.outlineStyle !== 'none' && parseFloat(peer.outlineWidth) > 0
      const name = (el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ')
      return {
        tag: el.tagName.toLowerCase(),
        name: name.slice(0, 40),
        ring: ring || peerRing,
        onScreen: (r.width > 0 && r.height > 0) || peerRing,
        hiddenFromSR: !!el.closest('[aria-hidden="true"],[inert]'),
        id: el.id || el.getAttribute('href') || name.slice(0, 20),
      }
    })
    if (!s) continue
    if (stops.length && stops[0].id === s.id && stops[0].name === s.name) break // looped back to the start
    stops.push(s)
  }
  const badStops = stops.filter((s) => !s.ring || !s.onScreen || !s.name || s.hiddenFromSR)

  const ok = !axeResult.length && sideways <= 0 && !badStops.length && !errors.length
  if (!ok) failed++
  console.log(`\n== ${run.name}: ${ok ? 'OK' : 'PROBLEMS'}`)
  console.log(`   axe: ${axeResult.length ? '' : 'no violations'}`)
  for (const v of axeResult) console.log(`   - ${v.id} (${v.impact})\n       ${v.nodes.join('\n       ')}`)
  console.log(`   sideways scroll: ${sideways > 0 ? sideways + ' px' : 'none'}`)
  console.log(`   keyboard: ${stops.length} stops, problems: ${badStops.length ? JSON.stringify(badStops) : 'none'}`)
  if (errors.length) console.log(`   console errors: ${errors.slice(0, 5).join(' | ')}`)
  await page.close()
}
await browser.close()
process.exit(failed ? 1 : 0)
