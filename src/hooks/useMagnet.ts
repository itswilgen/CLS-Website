import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { media } from '../lib/motion'
import { magnetOffset } from '../lib/textFx'
import { useMediaQuery } from './useMediaQuery'

/**
 * Magnetic button: leans a few pixels toward the mouse, and settles back when the mouse leaves.
 * Only with a real mouse and normal motion; never on touch screens.
 */
export function useMagnet<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null)
  const fine = useMediaQuery(media.finePointer)
  const motionOk = useMediaQuery(media.motionOk)
  const on = enabled && fine && motionOk

  useEffect(() => {
    const el = ref.current
    if (!on || !el) return
    const toX = gsap.quickTo(el, 'x', { duration: 0.3, ease: 'power3.out' })
    const toY = gsap.quickTo(el, 'y', { duration: 0.3, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const o = magnetOffset(e.clientX, e.clientY, el.getBoundingClientRect())
      toX(o.x)
      toY(o.y)
    }
    const leave = () => {
      toX(0)
      toY(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
      gsap.set(el, { clearProps: 'transform' })
    }
  }, [on])

  return ref
}
