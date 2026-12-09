import { useRef } from 'react'
import { lights, type LightPanel } from '../content/site'
import { cx } from '../lib/cx'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { media } from '../lib/motion'
import { lightShowAt } from '../lib/sectionMotion'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { FxText } from '../components/TextFx'

// Full class names, so Tailwind finds them. Text colours follow the contrast rules in docs/DESIGN.md.
const WASH: Record<LightPanel['wash'], string> = {
  red: 'bg-signal text-on-signal',
  sky: 'bg-light-sky text-ink-950',
  pink: 'bg-light-pink text-ink-950',
  amber: 'bg-light-amber text-ink-950',
}

/** Where each colour floods out from: the fixture's spot on screen (CSS clip-path circle centre). */
const ORIGIN = { wide: '70% 52%', phone: '68% 27%' } as const

const fixtureShot = (panel: LightPanel) => `/stills/fixture-${panel.word.toLowerCase()}.webp`
const total = String(lights.panels.length).padStart(2, '0')

type PanelRefs = { panel?: (el: HTMLElement | null) => void; word?: (el: HTMLElement | null) => void; shot?: (el: HTMLElement | null) => void }

/** One wash: counter and gear on top, the giant word with the fixture over it, the line below. */
function Panel({ panel, index, pinned, refs = {} }: { panel: LightPanel; index: number; pinned: boolean; refs?: PanelRefs }) {
  const id = `light-${panel.word.toLowerCase()}`
  return (
    <article
      ref={refs.panel}
      aria-labelledby={id}
      // isolate: each panel keeps its own layers, so one panel's text never shows through the next
      className={cx('isolate overflow-clip', WASH[panel.wash], pinned ? 'absolute inset-0' : 'relative')}
    >
      <div
        className={cx(
          'relative mx-auto flex max-w-360 flex-col justify-between gap-10 px-4 md:px-6 lg:px-10',
          pinned ? 'h-full pt-24 pb-10 md:pt-28 md:pb-14' : 'min-h-[80svh] py-10 md:py-14',
        )}
      >
        <div className="flex items-start justify-between gap-6">
          <p className="type-label text-xs tabular-nums">
            {String(index + 1).padStart(2, '0')} / {total}
          </p>
          <p className="type-label text-right text-xs">{panel.gear}</p>
        </div>

        {/* the giant word bleeds off the right edge: the one intentional grid break */}
        <h3
          ref={refs.word}
          id={id}
          className="type-display -mr-[14vw] text-giant whitespace-nowrap will-change-transform"
        >
          {panel.word}
        </h3>

        <p className="relative z-10 max-w-[22ch] text-xl font-medium md:text-2xl">{panel.line}</p>
      </div>

      {/* a generic fixture rendered in the stage's style (decorative: the gear is named above) */}
      <img
        ref={refs.shot}
        src={fixtureShot(panel)}
        alt=""
        width={1024}
        height={1024}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute top-[13%] right-2 w-[58vw] max-w-136 will-change-transform md:top-1/2 md:right-[10%] md:w-[38vw] md:-translate-y-1/2"
      />
    </article>
  )
}

/**
 * STORYBOARD 03. The screen stays put (300vh, 200vh on phones) while four light colours
 * flood it in turn, each one spreading out from its fixture like a light switching on.
 * The giant word slides in from the right; the fixture turns a little.
 * Reduced motion: the four panels one after another, standing still.
 */
export function LightShow() {
  const reduced = usePrefersReducedMotion()
  const track = useRef<HTMLDivElement>(null)
  const panels = useRef<Array<HTMLElement | null>>([])
  const words = useRef<Array<HTMLElement | null>>([])
  const shots = useRef<Array<HTMLElement | null>>([])

  useGSAP(
    () => {
      if (reduced || !track.current) return
      const mm = gsap.matchMedia()
      mm.add({ phone: media.mobile, wide: media.desktop }, (ctx) => {
        const origin = ctx.conditions?.phone ? ORIGIN.phone : ORIGIN.wide
        const paint = (p: number) => {
          lightShowAt(p).panels.forEach((m, i) => {
            const panel = panels.current[i]
            if (panel && i > 0) panel.style.clipPath = `circle(${m.reveal * 150}% at ${origin})`
            const word = words.current[i]
            if (word) word.style.transform = `translateX(${m.wordX}vw)`
            const shot = shots.current[i]
            if (shot) shot.style.rotate = `${m.turn}deg`
          })
        }
        const trigger = ScrollTrigger.create({
          trigger: track.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => paint(self.progress),
        })
        paint(trigger.progress)
      })
      return () => mm.revert()
    },
    { dependencies: [reduced], revertOnUpdate: true },
  )

  return (
    <section id="lights" aria-labelledby="lights-title">
      <div className="mx-auto max-w-360 border-t border-line px-4 py-24 md:px-6 md:py-32 lg:px-10">
        <FxText effect="led" className="type-label mb-4 text-xs text-ash">{lights.eyebrow}</FxText>
        <FxText as="h2" effect="flicker" id="lights-title" className="type-display max-w-[14ch] text-4xl md:text-5xl">
            {lights.title}
          </FxText>
      </div>

      {reduced ? (
        lights.panels.map((panel, i) => <Panel key={panel.word} panel={panel} index={i} pinned={false} />)
      ) : (
        <div ref={track} className="relative h-[200vh] md:h-[300vh]">
          <div className="sticky top-0 h-svh overflow-hidden">
            {lights.panels.map((panel, i) => (
              <Panel
                key={panel.word}
                panel={panel}
                index={i}
                pinned
                refs={{
                  panel: (el) => {
                    panels.current[i] = el
                    // later colours wait, fully clipped, until the scroll floods them in
                    if (el && i > 0 && !el.style.clipPath) el.style.clipPath = 'circle(0% at 50% 50%)'
                  },
                  word: (el) => {
                    words.current[i] = el
                  },
                  shot: (el) => {
                    shots.current[i] = el
                  },
                }}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
