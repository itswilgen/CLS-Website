import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { motion } from '../lib/motion'
import { sound } from '../lib/sound'
import { CUE_SECTIONS, shouldPlayCue } from '../lib/lightingCue'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * The signature detail (docs/DESIGN.md): as the next section comes up, the screen blacks out
 * for a beat, then a soft round spotlight opens and shows the page again.
 * Each cue plays once per visit, only when scrolling down. It sits under the header, never
 * takes clicks, and is left out with reduced motion.
 */
export function LightingCues() {
  const reduced = usePrefersReducedMotion()
  const layer = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = layer.current
      if (reduced || !el) return
      let playing = false
      const cue = gsap
        .timeline({
          paused: true,
          onStart: () => {
            playing = true
          },
          onComplete: () => {
            playing = false
          },
        })
        .set(el, { '--spot': '0vmax' })
        .to(el, { opacity: 1, duration: motion.duration.cueBlackout, ease: 'none' })
        .call(() => sound.play('cue'))
        .to(el, { '--spot': '150vmax', duration: motion.duration.cueOpen, ease: motion.ease.cue })
        .set(el, { opacity: 0, '--spot': '0vmax' })

      const triggers = CUE_SECTIONS.flatMap((id) => {
        const section = document.getElementById(id)
        // already passed (a reload halfway down the page): no cue for it this visit
        if (!section || section.getBoundingClientRect().top < window.innerHeight * 0.65) return []
        return ScrollTrigger.create({
          trigger: section,
          start: 'top 65%',
          once: true, // once per visit
          onEnter: (self) => {
            if (shouldPlayCue({ velocity: self.getVelocity(), playing })) cue.restart()
          },
        })
      })
      return () => {
        for (const t of triggers) t.kill()
        cue.kill()
      }
    },
    { dependencies: [reduced], revertOnUpdate: true },
  )

  if (reduced) return null
  return (
    <div
      ref={layer}
      data-cue-layer
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
      style={{
        opacity: 0,
        // black everywhere except a soft round spotlight that grows from the centre
        background:
          'radial-gradient(circle at 50% 42%, transparent var(--spot, 0vmax), var(--color-ink-950) calc(var(--spot, 0vmax) + 14vmax))',
      }}
    />
  )
}
