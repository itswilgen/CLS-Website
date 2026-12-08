import { Suspense, lazy, useRef, useState, type Ref } from 'react'
import { ArrowDown, Pause, Play } from 'lucide-react'
import { hero } from '../content/site'
import { media, motion } from '../lib/motion'
import { gsap, useGSAP } from '../lib/gsap'
import { cx } from '../lib/cx'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { ButtonLink } from '../components/Button'
import { Logo } from '../components/Logo'
import { createProgress, cueFade, cueIndex, FINAL_CUE, standbyFade } from '../three/stageTimeline'
import { createShowClock } from '../three/showClock'
import { hasWebGL } from '../lib/webgl'
import { heroStingAt, sound } from '../lib/sound'
import { HERO_STILL, loadStage } from './heroAssets'

const StageScene = lazy(loadStage)

/** One picture of the full show, for reduced motion and phones without 3D. No 3D code downloads. */
function HeroStill() {
  return (
    <picture>
      <source media={media.mobile} srcSet={HERO_STILL.compact} />
      <img
        src={HERO_STILL.wide}
        alt=""
        decoding="async"
        className="absolute inset-0 size-full object-cover object-top"
      />
    </picture>
  )
}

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

/** How far (px) a cue headline drifts as it fades in from below or out upwards. */
const HEADLINE_DRIFT = 28

const standbyStyle = (p: number) => {
  const f = standbyFade(p)
  return { opacity: f, transform: `scale(${1 + 0.06 * (1 - f)})`, visibility: f > 0 ? 'visible' : 'hidden' } as const
}
const cueStyle = (p: number, i: number) => {
  const { opacity, y } = cueFade(p, i)
  return { opacity, transform: `translateY(${y * HEADLINE_DRIFT}px)`, visibility: opacity > 0 ? 'visible' : 'hidden' } as const
}

/**
 * The stage before the show: the official logo with a soft glow, like the
 * LED wall on standby. Decorative; the page title is the h1 below.
 * It fades out with the first scroll (its style is written by the scroll, not React).
 */
function Standby({ ref, initial }: { ref: Ref<HTMLDivElement>; initial: number }) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={standbyStyle(initial)}
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-8 px-4 will-change-[opacity,transform]"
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
 * stuck to the screen while scroll progress builds it. Reduced motion or no
 * WebGL: one screen with a still picture of the finished show.
 */
export function Hero() {
  const isMobile = useMediaQuery(media.mobile)
  const prefersReduced = usePrefersReducedMotion()
  const [webgl] = useState(hasWebGL)
  // the still version: no scroll story, the final cue on one screen
  const reduced = prefersReduced || !webgl
  const section = useRef<HTMLElement>(null)
  // Shared with the 3D scene. Changing it never re-renders React.
  const [progress] = useState(() => createProgress(reduced ? 1 : 0))
  const [cue, setCue] = useState(() => (reduced ? FINAL_CUE : 0))
  const standbyEl = useRef<HTMLDivElement>(null)
  const cueEls = useRef<Array<HTMLParagraphElement | null>>([])
  // scroll-linked fades: written straight to the elements, so scrolling never re-renders React
  const paintText = (p: number) => {
    if (standbyEl.current) Object.assign(standbyEl.current.style, standbyStyle(p))
    cueEls.current.forEach((el, i) => el && Object.assign(el.style, cueStyle(p, i)))
  }
  // The timed light show. Reduced motion: stays paused (still colours, no sweeps).
  const [clock] = useState(() => createShowClock(reduced))
  const [paused, setPaused] = useState(reduced)
  const togglePause = () => {
    if (paused) clock.play()
    else clock.pause()
    setPaused(!paused)
  }
  const final = cue === FINAL_CUE

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(media.motionOk, () => {
        if (!webgl) return
        const proxy = { p: 0 }
        let last = 0
        gsap.to(proxy, {
          p: 1,
          ease: motion.ease.scrub,
          scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: motion.scrub },
          onUpdate: () => {
            progress.set(proxy.p)
            setCue(cueIndex(proxy.p))
            // a short sting at each cue, only if the visitor turned Sound on
            const sting = heroStingAt(last, proxy.p)
            if (sting) sound.play(sting)
            last = proxy.p
            paintText(proxy.p)
          },
        })
      })
      mm.add(webgl ? media.reduced : 'all', () => {
        progress.set(1)
        setCue(FINAL_CUE)
        paintText(1)
        clock.pause()
        setPaused(true)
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
      className={cx('relative', webgl && 'motion-safe:h-[250vh] md:motion-safe:h-[400vh]')}
    >
      <div className="sticky top-0 isolate flex h-svh flex-col justify-end overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Poster lit={cue >= 2} />
          {reduced ? (
            <HeroStill />
          ) : (
            <Suspense fallback={null}>
              {/* key: a new canvas when the layout changes, so the camera field of view updates */}
              <StageScene
                key={isMobile ? 'compact' : 'wide'}
                progress={progress}
                clock={clock}
                fixtures={isMobile ? 5 : 7}
                compact={isMobile}
              />
            </Suspense>
          )}
        </div>
        {/* keeps the text readable over the beams */}
        <div
          aria-hidden="true"
          className={cx(
            'absolute inset-x-0 bottom-0 -z-10 h-[92%] bg-linear-to-t from-ink-950 via-ink-950/85 to-transparent md:h-3/4',
            'transition-opacity duration-500 ease-out',
            final ? 'opacity-100' : 'opacity-0',
          )}
        />

        {!reduced && <Standby ref={standbyEl} initial={0} />}

        {/* Cue headlines: one line per cue while the stage builds. Decorative; the h1 is below. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0">
          <div className="relative mx-auto h-48 max-w-360 px-4 md:h-64 md:px-6 lg:px-10">
            {hero.cues.map((line, i) => (
              <p
                key={line}
                ref={(el) => {
                  cueEls.current[i] = el
                }}
                style={cueStyle(reduced ? 1 : 0, i)}
                className="type-display absolute inset-x-4 bottom-12 text-4xl text-balance text-bone will-change-[opacity,transform] min-[480px]:text-5xl md:inset-x-6 md:bottom-16 md:text-7xl lg:inset-x-10 lg:text-8xl"
              >
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* WCAG 2.2.2: the light show moves on its own, so it can be paused. */}
        {!reduced && (
          <button
            type="button"
            aria-pressed={paused}
            onClick={togglePause}
            className={cx(
              'type-label absolute top-20 right-4 z-10 inline-flex h-11 cursor-pointer items-center gap-2 rounded-sharp border border-line bg-ink-950/60 px-3 text-xs text-bone backdrop-blur-sm md:top-24 md:right-6 lg:right-10',
              'transition-[border-color,scale] duration-150 ease-out hover:border-bone active:scale-98',
            )}
          >
            {paused ? (
              <Play aria-hidden="true" className="size-4" strokeWidth={1.5} />
            ) : (
              <Pause aria-hidden="true" className="size-4" strokeWidth={1.5} />
            )}
            Pause show
          </button>
        )}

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
