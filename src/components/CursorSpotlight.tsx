import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { media } from '../lib/motion'
import { useMediaQuery } from '../hooks/useMediaQuery'

/**
 * A soft light that follows the mouse over the page, like a follow spot (desktop with a mouse only).
 * Moves with transform only, fades out when the mouse leaves the window. Off on touch screens and with reduced motion.
 */
export function CursorSpotlight() {
  const fine = useMediaQuery(media.finePointer)
  const wide = useMediaQuery(media.desktop)
  const motionOk = useMediaQuery(media.motionOk)
  const on = fine && wide && motionOk
  const light = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = light.current
    if (!on || !el) return
    gsap.set(el, { xPercent: -50, yPercent: -50 })
    const toX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
    const toY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })
    let shown = false
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (!shown) {
        shown = true
        toX(e.clientX, e.clientX)
        toY(e.clientY, e.clientY)
        gsap.to(el, { opacity: 1, duration: 0.3, overwrite: 'auto' })
        return
      }
      toX(e.clientX)
      toY(e.clientY)
    }
    const leave = () => {
      shown = false
      gsap.to(el, { opacity: 0, duration: 0.3, overwrite: 'auto' })
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
    }
  }, [on])

  if (!on) return null
  return (
    <div
      ref={light}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-20 size-160 rounded-full opacity-0 [background:radial-gradient(closest-side,color-mix(in_oklab,var(--color-bone)_7%,transparent),transparent)]"
    />
  )
}
