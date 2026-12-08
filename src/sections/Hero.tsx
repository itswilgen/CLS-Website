import { Suspense, lazy, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { hero } from '../content/site'
import { media, motion } from '../lib/motion'
import { gsap, useGSAP } from '../lib/gsap'
import { cx } from '../lib/cx'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { ButtonLink } from '../components/Button'
import { Logo } from '../components/Logo'
import { createProgress, cueIndex, FINAL_CUE } from '../three/stageTimeline'

const StageScene = lazy(() => import('../three/StageScene'))

/** A dark red glow that shows until (or instead of) the 3D stage. */
function Poster({ lit }: { lit: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_8%,var(--color-signal-deep),transparent_70%)]',
        'transition-opacity duration-700 ease-out',
        lit ? 'opacity-70' : 'opacity-0',
      )}
    />
  )
}

/** The standby screen leaves as soon as the visitor starts to scroll. */
const STANDBY_UNTIL = 0.015

/**
 * The stage before the show: the official logo with a soft glow, like the
 * LED wall on standby. Decorative; the page title is the h1 below.
 */
function Standby({ on }: { on: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'absolute inset-0 flex flex-col items-center justify-center gap-8 px-4',
        'transition-[opacity,scale] duration-500 ease-out',
        on ? 'scale-100 opacity-100' : 'pointer-events-none scale-105 opacity-0',
      )}
    >
      <div className="relative">
        {/* glow in the logo's own colours; breathes twice, then rests (under 5 s, WCAG 2.2.2) */}
        <div className="absolute -inset-[30%] rounded-full bg-[radial-gradient(circle,--alpha(var(--color-bone)/18%),--alpha(var(--color-light-pink)/10%)_40%,transparent_70%)] motion-safe:animate-standby" />
        <Logo decorative className="relative size-44 md:size-64" />
      </div>
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="type-label flex items-center gap-2 text-xs text-bone">
          <span className="size-2 rounded-full bg-signal-bright" />
          Standby
        </p>
        <p className="type-label flex items-center gap-2 text-xs text-ash">
          Scroll to start the show
          <ArrowDown className="size-4" strokeWidth={1.5} />
        </p>
      </div>
    </div>
  )
}

/**
 * STORYBOARD 01. The section is tall (400vh, 250vh on phones); the stage stays
 * stuck to the screen while scroll progress builds it. Reduced motion: one
 * screen with the finished stage.
 */
export function Hero() {
  const isMobile = useMediaQuery(media.mobile)
  const reduced = usePrefersReducedMotion()
  const section = useRef<HTMLElement>(null)
  // Shared with the 3D scene. Changing it never re-renders React.
  const [progress] = useState(() => createProgress(reduced ? 1 : 0))
  const [cue, setCue] = useState(() => (reduced ? FINAL_CUE : 0))
  const [standby, setStandby] = useState(!reduced)
  const final = cue === FINAL_CUE

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(media.motionOk, () => {
        const proxy = { p: 0 }
        gsap.to(proxy, {
          p: 1,
          ease: motion.ease.scrub,
          scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: motion.scrub },
          onUpdate: () => {
            progress.set(proxy.p)
            setCue(cueIndex(proxy.p))
            setStandby(proxy.p < STANDBY_UNTIL)
          },
        })
      })
      mm.add(media.reduced, () => {
        progress.set(1)
        setCue(FINAL_CUE)
        setStandby(false)
      })
      return () => mm.revert()
    },
    { scope: section },
  )

  // Keyboard users tabbing into the buttons before the last cue: jump to the end so they can see them.
  const revealOnFocus = () => {
    if (final || !section.current) return
    const end = section.current.offsetTop + section.current.offsetHeight - window.innerHeight
    window.scrollTo({ top: end, behavior: 'instant' })
  }

  return (
    <section
      ref={section}
      id="top"
      aria-labelledby="hero-title"
      className="relative motion-safe:h-[250vh] md:motion-safe:h-[400vh]"
    >
      <div className="sticky top-0 isolate flex h-svh flex-col justify-end overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Poster lit={cue >= 2} />
          <Suspense fallback={null}>
            {/* key: a new canvas when the layout changes, so the camera field of view updates */}
            <StageScene
              key={isMobile ? 'compact' : 'wide'}
              progress={progress}
              fixtures={isMobile ? 5 : 7}
              compact={isMobile}
            />
          </Suspense>
        </div>
        {/* keeps the text readable over the beams */}
        <div
          aria-hidden="true"
          className={cx(
            'absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-linear-to-t from-ink-950 via-ink-950/80 to-transparent',
            'transition-opacity duration-500 ease-out',
            final ? 'opacity-100' : 'opacity-0',
          )}
        />

        <Standby on={standby} />

        {/* Last cue: the title and actions. Always in the page for screen readers and keyboards. */}
        <div
          onFocus={revealOnFocus}
          className={cx(
            'mx-auto w-full max-w-360 px-4 pt-32 pb-10 md:px-6 md:pb-14 lg:px-10',
            'transition-[opacity,translate] duration-500 ease-out',
            final ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
          )}
        >
          <p className="type-label mb-5 text-xs text-ash">{hero.eyebrow}</p>
          <h1 id="hero-title" className="type-display">
            <span className="block text-hero">{hero.titleTop}</span>
            <span className="block text-3xl text-signal md:text-4xl lg:text-5xl">{hero.titleBottom}</span>
          </h1>

          <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12 md:items-end">
            <p className="max-w-[46ch] text-lg text-ash md:col-span-6">{hero.lead}</p>
            <div className="flex flex-wrap gap-3 md:col-span-4 md:col-start-7">
              <ButtonLink href="#book">{hero.primary}</ButtonLink>
              <ButtonLink href="#packages" variant="ghost">
                {hero.secondary}
              </ButtonLink>
            </div>
            <p
              aria-hidden="true"
              className="type-label hidden items-center justify-end gap-2 text-xs text-ash md:col-span-2 md:flex"
            >
              Scroll
              <ArrowDown className="size-4" strokeWidth={1.5} />
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
