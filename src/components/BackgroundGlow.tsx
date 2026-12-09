import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { media } from '../lib/motion'
import { BLOBS, blobDrift } from '../lib/glow'

/**
 * Four soft colour blobs (the logo colours) behind the dark parts of the page.
 * Plain radial gradients (no blur filter, light on phones). They drift slowly with the scroll and rest
 * when you stop; with reduced motion they stay still. Sections with their own background cover them.
 */
export function BackgroundGlow() {
  const layer = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const blobs = gsap.utils.toArray<HTMLElement>('[data-blob]', layer.current)
      const mm = gsap.matchMedia()
      // The drift measures the whole page, so it starts when the browser is idle, not during page load
      // (the blobs already sit in their start place, so nothing jumps).
      const start = () =>
        mm.add(media.motionOk, () => {
          const state = { p: 0 }
          const paint = () => blobs.forEach((el, i) => gsap.set(el, blobDrift(i, state.p)))
          gsap.to(state, {
            p: 1,
            ease: 'none',
            onUpdate: paint,
            scrollTrigger: { start: 0, end: 'max', scrub: 1.2 },
          })
        })
      const idle = typeof requestIdleCallback === 'function'
      const id = idle ? requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1500)
      return () => {
        if (idle) cancelIdleCallback(id)
        else window.clearTimeout(id)
        mm.revert()
      }
    },
    { scope: layer },
  )

  return (
    <div ref={layer} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((b) => (
        <div
          key={b.color}
          data-blob
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: `${b.size}vmax`,
            height: `${b.size}vmax`,
            background: `radial-gradient(closest-side, color-mix(in oklab, var(--color-${b.color}) ${b.strength * 100}%, transparent), transparent)`,
          }}
        />
      ))}
    </div>
  )
}
