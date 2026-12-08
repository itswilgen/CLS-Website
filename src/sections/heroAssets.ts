import { hasWebGL } from '../lib/webgl'
import { media } from '../lib/motion'

/** The 3D stage code. One import shared by the hero and the sound check, so it downloads once. */
export const loadStage = () => import('../three/StageScene')

/** Still pictures of the full show, for reduced motion and phones without 3D (made at /hero-still). */
export const HERO_STILL = {
  wide: '/stills/hero-wide.webp',
  compact: '/stills/hero-compact.webp',
} as const

/** The 3D stage plays only with motion allowed and WebGL available; otherwise the still picture. */
export function heroUses3D() {
  return !window.matchMedia(media.reduced).matches && hasWebGL()
}

function loadImage(src: string) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = resolve
    img.onerror = reject
    img.src = src
  })
}

/** What the first screen needs before the show can open: the fonts and the stage (or its picture). */
export function heroAssets(): Promise<unknown>[] {
  const fonts = document.fonts?.ready ?? Promise.resolve()
  if (heroUses3D()) return [fonts, loadStage()]
  const phone = window.matchMedia(media.mobile).matches
  return [fonts, loadImage(phone ? HERO_STILL.compact : HERO_STILL.wide)]
}
