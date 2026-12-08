import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { media } from './motion'

/**
 * Smooth glide for mouse wheels and trackpads (Lenis), driven by the GSAP ticker
 * so ScrollTrigger and the 3D stage read the same scroll on every frame.
 * Phones keep native touch scrolling. Off when the visitor asks for less motion.
 * Returns a function that turns it off again.
 */
export function startSmoothScroll(win: Window = window): () => void {
  if (win.matchMedia(media.reduced).matches) return () => {}

  const lenis = new Lenis({
    lerp: 0.1, // how quickly the page catches up with the wheel (0..1)
    syncTouch: false,
    anchors: true, // in-page links glide too, and respect scroll-padding-top
    autoRaf: false,
  })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    gsap.ticker.lagSmoothing(500, 33)
    lenis.destroy()
  }
}
