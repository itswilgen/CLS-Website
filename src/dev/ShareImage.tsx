import { useState } from 'react'
import { business, contactFacts } from '../content/site'
import { SHARE_IMAGE } from '../lib/seo'

/**
 * Dev tool (/share-image, dev server only): draws the Facebook / Messenger share picture (1200×630 JPG)
 * from CLS's own "Stage in blue" photo, plus the home-screen icon (180 px) and a 512 px logo for Google.
 * Everything is drawn in code, so it can be made again when the photo or the facts change.
 */
const PHOTO = '/events/blue-stage-2048.webp'
const LOGO = '/brand/cls-logo.svg'
const INK = '#0a0a0b'
const BONE = '#f4f1ec'
const ASH = '#a39e98'
const SIGNAL = '#e10600'
const DISPLAY = '"Saira Extra Condensed", "Arial Narrow", sans-serif'
const BODY = '"Manrope Variable", "Manrope", system-ui, sans-serif'

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

/** Letter spacing for canvas text (not every browser has ctx.letterSpacing). */
function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  let at = x
  for (const ch of text) {
    ctx.fillText(ch, at, y)
    at += ctx.measureText(ch).width + spacing
  }
}

async function drawShare() {
  const { width: W, height: H } = SHARE_IMAGE
  const [c, ctx] = canvas(W, H)
  const [photo, logo] = await Promise.all([load(PHOTO), load(LOGO)])

  // photo, cover crop, a little to the right so the stage sits on the open side
  const scale = Math.max(W / photo.width, H / photo.height)
  const pw = photo.width * scale
  const ph = photo.height * scale
  ctx.drawImage(photo, W - pw, (H - ph) / 2, pw, ph)

  // dark from the left for the text (AA on any part of the photo)
  const shade = ctx.createLinearGradient(0, 0, W, 0)
  shade.addColorStop(0, 'rgba(10,10,11,0.94)')
  shade.addColorStop(0.42, 'rgba(10,10,11,0.82)')
  shade.addColorStop(0.75, 'rgba(10,10,11,0.15)')
  shade.addColorStop(1, 'rgba(10,10,11,0)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, W, H)

  const left = 72
  ctx.drawImage(logo, left, 64, 112, 112)

  ctx.fillStyle = BONE
  ctx.textBaseline = 'alphabetic'
  ctx.font = `800 112px ${DISPLAY}`
  ctx.fillText('COTEJAR', left - 4, 318)
  ctx.font = `800 64px ${DISPLAY}`
  ctx.fillText('LIGHTS AND SOUNDS', left - 2, 388)

  // the signal-red rule: the one accent
  ctx.fillStyle = SIGNAL
  ctx.fillRect(left, 420, 64, 4)

  ctx.fillStyle = BONE
  ctx.font = `700 22px ${BODY}`
  spaced(ctx, 'LIGHTS AND SOUND RENTAL', left, 470, 2.2)
  ctx.fillStyle = ASH
  spaced(ctx, business.base.toUpperCase(), left, 504, 2.2)

  ctx.font = `600 20px ${BODY}`
  ctx.fillStyle = ASH
  const contact = [contactFacts.messengerPage && `facebook.com/${contactFacts.messengerPage}`, contactFacts.mobile]
    .filter(Boolean)
    .join('   ·   ')
  ctx.fillText(contact, left, 572)

  return c
}

async function drawIcon(size: number) {
  const [c, ctx] = canvas(size, size)
  const logo = await load(LOGO)
  ctx.fillStyle = INK
  ctx.fillRect(0, 0, size, size)
  const inner = Math.round(size * 0.82)
  ctx.drawImage(logo, (size - inner) / 2, (size - inner) / 2, inner, inner)
  return c
}

async function save(c: HTMLCanvasElement, endpoint: string, name: string, type: 'image/jpeg' | 'image/png') {
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, type, 0.86))
  if (!blob) return `Could not make ${name}`
  const res = await fetch(`${endpoint}?name=${name}`, { method: 'POST', body: blob })
  return res.text()
}

export function ShareImage() {
  const [preview, setPreview] = useState<string | null>(null)
  const [log, setLog] = useState('')

  const make = async () => {
    await Promise.all([document.fonts.load(`800 112px ${DISPLAY}`), document.fonts.load(`700 22px ${BODY}`)])
    const share = await drawShare()
    setPreview(share.toDataURL('image/jpeg', 0.86))
    const results = await Promise.all([
      save(share, '/__dev/save-root-jpg', 'share.jpg', 'image/jpeg'),
      save(await drawIcon(180), '/__dev/save-root-png', 'apple-touch-icon.png', 'image/png'),
      save(await drawIcon(512), '/__dev/save-brand-png', 'cls-logo-512.png', 'image/png'),
    ])
    setLog(results.join(' · '))
  }

  return (
    <main className="mx-auto max-w-5xl p-6 text-bone">
      <h1 className="type-display text-3xl">Share picture (dev only)</h1>
      <p className="mt-2 text-sm text-ash">
        Makes public/share.jpg (1200×630, for Facebook and Messenger), public/apple-touch-icon.png and
        public/brand/cls-logo-512.png.
      </p>
      <button type="button" onClick={make} className="mt-6 cursor-pointer underline">
        Make and save
      </button>
      <p aria-live="polite" className="mt-4 text-sm text-ash">
        {log}
      </p>
      {preview && <img src={preview} alt={SHARE_IMAGE.alt} width={1200} height={630} className="mt-6 h-auto w-full" />}
    </main>
  )
}
