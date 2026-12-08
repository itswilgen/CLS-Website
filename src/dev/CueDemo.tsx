import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Play } from 'lucide-react'
import { gsap, useGSAP } from '../lib/gsap'
import { media, motion } from '../lib/motion'
import { Button } from '../components/Button'

/**
 * The signature detail: the lighting cue.
 * Blackout for a beat, then a soft spotlight opens on the next scene.
 */
const SCENES = [
  { word: 'Then the lights.', className: 'bg-ink-950 text-bone' },
  { word: 'Wash', className: 'bg-light-sky text-ink-950' },
] as const

export function CueDemo() {
  const root = useRef<HTMLDivElement>(null)
  const blackout = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [running, setRunning] = useState(false)
  const upcoming = (current + 1) % SCENES.length

  const { contextSafe } = useGSAP({ scope: root })

  // Wrapped at click time (not during render) so GSAP cleans the timeline up on unmount.
  const runCue = () => contextSafe(playCue)()

  function playCue() {
    if (running) return
    const reduced = window.matchMedia(media.reduced).matches
    if (reduced) {
      setCurrent(upcoming)
      return
    }
    setRunning(true)
    gsap
      .timeline({
        onComplete: () => {
          // commit the new scene before hiding the overlay copy, so no frame shows the old one
          flushSync(() => setCurrent(upcoming))
          gsap.set(next.current, { '--r': '0%', autoAlpha: 0 })
          setRunning(false)
        },
      })
      .to(blackout.current, { autoAlpha: 1, duration: motion.duration.cueBlackout, ease: 'none' })
      .set(next.current, { autoAlpha: 1, '--r': '0%' })
      .set(blackout.current, { autoAlpha: 0 })
      .to(next.current, { '--r': '160%', duration: motion.duration.cueOpen, ease: motion.ease.cue })
  }

  const scene = SCENES[current]
  const nextScene = SCENES[upcoming]

  return (
    <div className="flex flex-col gap-6">
      <div ref={root} className="relative h-72 overflow-hidden border border-line md:h-96">
        <div className={`absolute inset-0 flex items-end p-6 md:p-10 ${scene.className}`}>
          <p className="type-display text-4xl md:text-5xl">{scene.word}</p>
        </div>
        <div
          ref={next}
          aria-hidden="true"
          className={`invisible absolute inset-0 flex items-end p-6 opacity-0 md:p-10 ${nextScene.className}`}
          style={{
            // soft-edged spotlight; GSAP animates --r
            maskImage: 'radial-gradient(circle at 50% 45%, black var(--r, 0%), transparent calc(var(--r, 0%) + 12%))',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 45%, black var(--r, 0%), transparent calc(var(--r, 0%) + 12%))',
          }}
        >
          <p className="type-display text-4xl md:text-5xl">{nextScene.word}</p>
        </div>
        <div ref={blackout} aria-hidden="true" className="invisible absolute inset-0 bg-ink-950 opacity-0" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="ghost" onClick={runCue} disabled={running}>
          <span className="inline-flex items-center gap-2">
            <Play aria-hidden="true" className="size-4" strokeWidth={1.5} />
            Run the cue
          </span>
        </Button>
        <p className="text-sm text-ash">
          Blackout {motion.duration.cueBlackout * 1000}ms, then the spotlight opens over {motion.duration.cueOpen * 1000}
          ms. With reduced motion it simply switches.
        </p>
      </div>
    </div>
  )
}
