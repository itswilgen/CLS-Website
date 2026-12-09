import { Suspense, lazy, useRef, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Lightbulb,
  MapPin,
  MessageCircle,
  Mic,
  Phone,
  Plus,
  Speaker,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react'
import { gsap, useGSAP } from '../lib/gsap'
import { media } from '../lib/motion'
import { Button } from '../components/Button'
import { Chip } from '../components/Chip'
import { Field } from '../components/Field'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useInView } from '../hooks/useInView'
import { CueDemo } from './CueDemo'

const BeamPreview = lazy(() => import('../three/BeamPreview'))

/* ---------- data (class names are written out in full so Tailwind finds them) ---------- */

const BASE_SWATCHES = [
  { name: 'ink-950', hex: '#0A0A0B', swatch: 'bg-ink-950', note: 'Page background' },
  { name: 'ink-900', hex: '#121214', swatch: 'bg-ink-900', note: 'Raised surfaces' },
  { name: 'ink-800', hex: '#1C1C1F', swatch: 'bg-ink-800', note: 'Inputs, hover' },
  { name: 'line', hex: 'bone / 10%', swatch: 'bg-line', note: 'Hairlines' },
  { name: 'ash', hex: '#A39E98', swatch: 'bg-ash', note: 'Secondary text · 7.8:1' },
  { name: 'bone', hex: '#F4F1EC', swatch: 'bg-bone', note: 'Main text' },
]

const RED_SWATCHES = [
  { name: 'signal', hex: '#E10600', swatch: 'bg-signal', note: 'Buttons, big words · bone on it 5.0:1' },
  { name: 'signal-bright', hex: '#FF3B30', swatch: 'bg-signal-bright', note: 'Small red text on dark · 5.6:1' },
  { name: 'signal-deep', hex: '#9E0400', swatch: 'bg-signal-deep', note: 'Pressed' },
]

const LIGHTS = [
  { name: 'light-sky', hex: '#4CFFFF', word: 'Wash', beam: 'from-light-sky/70', wash: 'bg-light-sky', ratio: '16.1:1' },
  { name: 'light-pink', hex: '#EE55D4', word: 'Glow', beam: 'from-light-pink/70', wash: 'bg-light-pink', ratio: '6.5:1' },
  { name: 'light-amber', hex: '#FCF948', word: 'Spot', beam: 'from-light-amber/70', wash: 'bg-light-amber', ratio: '17.7:1' },
]

const TYPE_SCALE = [
  { token: 'text-hero', size: 'clamp 72–260', cls: 'text-hero', display: true },
  { token: 'text-5xl', size: '120', cls: 'text-5xl', display: true },
  { token: 'text-4xl', size: '72', cls: 'text-4xl', display: true },
  { token: 'text-3xl', size: '48', cls: 'text-3xl', display: true },
  { token: 'text-2xl', size: '32', cls: 'text-2xl', display: true },
  { token: 'text-xl', size: '24', cls: 'text-xl', display: false },
  { token: 'text-lg', size: '18', cls: 'text-lg', display: false },
  { token: 'text-base', size: '16', cls: 'text-base', display: false },
  { token: 'text-sm', size: '14', cls: 'text-sm', display: false },
  { token: 'text-xs', size: '12', cls: 'text-xs', display: false },
]

const SPACING = [
  { px: 4, cls: 'w-1' },
  { px: 8, cls: 'w-2' },
  { px: 12, cls: 'w-3' },
  { px: 16, cls: 'w-4' },
  { px: 24, cls: 'w-6' },
  { px: 32, cls: 'w-8' },
  { px: 48, cls: 'w-12' },
  { px: 64, cls: 'w-16' },
  { px: 96, cls: 'w-24' },
  { px: 128, cls: 'w-32' },
  { px: 192, cls: 'w-48' },
]

const ICONS = [
  { Icon: Speaker, name: 'Speaker' },
  { Icon: Mic, name: 'Mic' },
  { Icon: Lightbulb, name: 'Lightbulb' },
  { Icon: Zap, name: 'Zap' },
  { Icon: CalendarDays, name: 'CalendarDays' },
  { Icon: MapPin, name: 'MapPin' },
  { Icon: Phone, name: 'Phone' },
  { Icon: MessageCircle, name: 'MessageCircle' },
  { Icon: Volume2, name: 'Volume2' },
  { Icon: VolumeX, name: 'VolumeX' },
  { Icon: Plus, name: 'Plus' },
  { Icon: ArrowRight, name: 'ArrowRight' },
]

const EVENT_TYPES = ['Wedding', 'Fiesta', 'Concert', 'Debut', 'Corporate', 'School / Church']

/* ---------- building blocks ---------- */

function Section({ id, index, title, children }: { id: string; index: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-16 md:py-24">
      <p className="type-label mb-3 text-xs text-ash">{index}</p>
      <h2 id={id} className="type-display mb-10 text-3xl md:text-4xl">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Swatch({ name, hex, swatch, note }: { name: string; hex: string; swatch: string; note: string }) {
  return (
    <li className="flex flex-col gap-3">
      <div className={`h-24 border border-line ${swatch}`} />
      <div>
        <p className="text-sm font-bold">{name}</p>
        <p className="text-sm text-ash tabular-nums">{hex}</p>
        <p className="text-xs text-ash">{note}</p>
      </div>
    </li>
  )
}

/** Thin red fader across the top: proves ScrollTrigger is wired up (scrubbed to page scroll). */
function ScrollFader() {
  const bar = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(media.motionOk, () => {
      gsap.fromTo(
        bar.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: true },
        },
      )
    })
    return () => mm.revert()
  })
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-1 bg-ink-800">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-signal motion-reduce:hidden" />
    </div>
  )
}

function StageCheck() {
  const holder = useRef<HTMLDivElement>(null)
  const visible = useInView(holder, '200px')
  const reduced = usePrefersReducedMotion()
  return (
    <div ref={holder} className="relative h-80 overflow-hidden border border-line md:h-112">
      {visible && (
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center bg-ink-900 text-sm text-ash">Loading the 3D stage…</div>
          }
        >
          <BeamPreview animate={!reduced} visible={visible} />
        </Suspense>
      )}
    </div>
  )
}

/* ---------- page ---------- */

export function TokenPreview() {
  const [selected, setSelected] = useState('Wedding')
  const [loading, setLoading] = useState(false)

  return (
    <>
      <ScrollFader />
      <a
        href="#main"
        className="type-label sr-only z-50 bg-signal px-4 py-3 text-xs text-on-signal focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>

      <header className="mx-auto flex max-w-360 items-center justify-between gap-4 px-4 pt-8 md:px-6 lg:px-10">
        <p className="type-label text-xs">
          CLS <span className="text-ash">· Design tokens</span>
        </p>
        <p className="type-label text-xs text-ash">Phase 0 · for approval · 2026-12-08</p>
      </header>

      <main id="main" className="mx-auto max-w-360 px-4 md:px-6 lg:px-10">
        {/* Specimen */}
        <section aria-labelledby="specimen" className="pt-16 pb-20 md:pt-24 md:pb-28">
          <p className="type-label mb-6 text-xs text-ash">Cotijar Lights and Sounds · Bindoy, Negros Oriental</p>
          <h1 id="specimen" className="type-display text-hero">
            Then it&rsquo;s <span className="text-signal">showtime.</span>
          </h1>
          <div className="mt-10 grid gap-8 md:grid-cols-12">
            <p className="max-w-[65ch] text-lg text-ash md:col-span-6">
              Professional lights and sound rental for weddings, fiestas, concerts and every night worth remembering.
              This page shows the building blocks of the site: colours, type, buttons, motion and the 3D stage.
            </p>
            <p className="text-sm text-ash md:col-span-5 md:col-start-8">
              <span className="font-bold text-bone">Display font:</span> Saira Extra Condensed is a stand-in. When the
              Overlord files and web license arrive, it becomes the display font with one token change.
            </p>
          </div>
        </section>

        <Section id="colour" index="01 · Colour" title="Mostly dark. Red means act.">
          <h3 className="type-label mb-4 text-xs text-ash">Base</h3>
          <ul className="mb-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {BASE_SWATCHES.map((s) => (
              <Swatch key={s.name} {...s} />
            ))}
          </ul>
          <h3 className="type-label mb-4 text-xs text-ash">Brand red: the only UI accent</h3>
          <ul className="mb-12 grid grid-cols-2 gap-6 sm:grid-cols-3">
            {RED_SWATCHES.map((s) => (
              <Swatch key={s.name} {...s} />
            ))}
          </ul>
          <h3 className="type-label mb-2 text-xs text-ash">Light colours: stage light only</h3>
          <p className="mb-6 max-w-[65ch] text-sm text-ash">
            Sky, pink and amber only ever appear as light: a beam in the dark, or a full colour wash in the light
            show. Never on buttons, borders or body text.
          </p>
          <ul className="grid gap-6 md:grid-cols-3">
            {LIGHTS.map((l) => (
              <li key={l.name} className="border border-line">
                <div className="relative h-40 overflow-hidden bg-ink-950">
                  <div
                    className={`absolute -top-6 left-1/2 h-56 w-40 -translate-x-1/2 bg-linear-to-b ${l.beam} to-transparent`}
                    style={{ clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)' }}
                  />
                </div>
                <div className={`flex items-end justify-between p-5 text-ink-950 ${l.wash}`}>
                  <p className="type-display text-3xl">{l.word}</p>
                  <p className="text-xs font-bold tabular-nums">
                    {l.name} · {l.hex} · ink {l.ratio}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="type" index="02 · Type" title="Big, narrow, loud.">
          <ul className="flex flex-col">
            {TYPE_SCALE.map((t) => (
              <li
                key={t.token}
                className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 overflow-hidden border-b border-line py-4 md:grid-cols-[10rem_1fr]"
              >
                <span className="text-xs text-ash tabular-nums">
                  {t.token}
                  <br />
                  {t.size}px
                </span>
                <span className={`${t.cls} truncate ${t.display ? 'type-display' : ''}`}>
                  {t.display ? 'Feel the bass' : 'Clear vocals for the vows. Heavy bass for the fiesta.'}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <p className="max-w-[65ch] text-base">
              <span className="type-label mb-2 block text-xs text-ash">Body · Manrope 16/1.55</span>
              The team arrives early, builds the stage and tests every speaker and light before your guests walk in.
              An operator stays for the whole event, so the sound stays clear from the first song to the last dance.
            </p>
            <p className="type-label text-sm">
              <span className="mb-2 block text-xs text-ash">Label · Manrope 700, +0.08em</span>
              Cue 03 · Set up and sound check
            </p>
          </div>
        </Section>

        <Section id="controls" index="03 · Controls" title="Every state, on purpose.">
          <h3 className="type-label mb-4 text-xs text-ash">Primary</h3>
          <div className="mb-10 flex flex-wrap items-end gap-6">
            {(
              [
                ['Default', undefined],
                ['Hover', 'hover'],
                ['Focus', 'focus'],
                ['Pressed', 'active'],
              ] as const
            ).map(([label, state]) => (
              <figure key={label} className="flex flex-col gap-2">
                <Button forceState={state} tabIndex={state ? -1 : undefined}>
                  Book CLS
                </Button>
                <figcaption className="text-xs text-ash">{label}</figcaption>
              </figure>
            ))}
            <figure className="flex flex-col gap-2">
              <Button disabled>Book CLS</Button>
              <figcaption className="text-xs text-ash">Disabled</figcaption>
            </figure>
            <figure className="flex flex-col gap-2">
              <Button
                loading={loading}
                onClick={() => {
                  setLoading(true)
                  window.setTimeout(() => setLoading(false), 1600)
                }}
              >
                {loading ? 'Sending' : 'Send inquiry'}
              </Button>
              <figcaption className="text-xs text-ash">Loading (click it)</figcaption>
            </figure>
          </div>

          <h3 className="type-label mb-4 text-xs text-ash">Ghost</h3>
          <div className="mb-10 flex flex-wrap items-end gap-6">
            {(
              [
                ['Default', undefined],
                ['Hover', 'hover'],
                ['Focus', 'focus'],
                ['Pressed', 'active'],
              ] as const
            ).map(([label, state]) => (
              <figure key={label} className="flex flex-col gap-2">
                <Button variant="ghost" forceState={state} tabIndex={state ? -1 : undefined}>
                  See packages
                </Button>
                <figcaption className="text-xs text-ash">{label}</figcaption>
              </figure>
            ))}
            <figure className="flex flex-col gap-2">
              <Button variant="ghost" disabled>
                See packages
              </Button>
              <figcaption className="text-xs text-ash">Disabled</figcaption>
            </figure>
          </div>

          <h3 className="type-label mb-4 text-xs text-ash">Chips (event type)</h3>
          <div className="mb-12 flex flex-wrap gap-3" role="group" aria-label="Event type">
            {EVENT_TYPES.map((type) => (
              <Chip key={type} selected={selected === type} onClick={() => setSelected(type)}>
                {type}
              </Chip>
            ))}
          </div>

          <h3 className="type-label mb-4 text-xs text-ash">Inputs</h3>
          <div className="grid max-w-4xl gap-8 md:grid-cols-2">
            <Field label="Your name" placeholder="Juan dela Cruz" autoComplete="name" />
            <Field label="Mobile number" hint="Example: 09171234567" inputMode="tel" forceFocus defaultValue="0917" />
            <Field
              label="Event date"
              error="Pick a date from today onward."
              defaultValue="2026-11-30"
              inputMode="numeric"
            />
            <Field label="Venue and town" disabled defaultValue="Bindoy Plaza" />
          </div>
          <p className="mt-4 text-xs text-ash">Shown: default · focus · error · disabled.</p>
        </Section>

        <Section id="shape" index="04 · Space, shape, icons" title="Hard edges. Hairlines.">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h3 className="type-label mb-4 text-xs text-ash">Spacing (4/8 scale)</h3>
              <ul className="flex flex-col gap-2">
                {SPACING.map((s) => (
                  <li key={s.px} className="flex items-center gap-4">
                    <span className="w-10 text-xs text-ash tabular-nums">{s.px}</span>
                    <span className={`h-2 bg-bone ${s.cls}`} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-10">
              <div>
                <h3 className="type-label mb-4 text-xs text-ash">Radius</h3>
                <div className="flex flex-wrap items-end gap-6">
                  <figure className="flex flex-col gap-2">
                    <div className="size-20 rounded-none border border-bone" />
                    <figcaption className="text-xs text-ash">0 · blocks, images</figcaption>
                  </figure>
                  <figure className="flex flex-col gap-2">
                    <div className="size-20 rounded-sharp border border-bone" />
                    <figcaption className="text-xs text-ash">2px · buttons, inputs</figcaption>
                  </figure>
                  <figure className="flex flex-col gap-2">
                    <div className="h-10 w-28 rounded-full border border-bone" />
                    <figcaption className="text-xs text-ash">full · chips only</figcaption>
                  </figure>
                </div>
              </div>
              <div>
                <h3 className="type-label mb-4 text-xs text-ash">Icons · Lucide · 1.5 stroke · 16 / 20 / 24</h3>
                <ul className="grid grid-cols-4 gap-4 sm:grid-cols-6">
                  {ICONS.map(({ Icon, name }) => (
                    <li key={name} className="flex flex-col items-center gap-2 border border-line py-4">
                      <Icon aria-hidden="true" className="size-6" strokeWidth={1.5} />
                      <span className="text-xs text-ash">{name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Section>

        <Section id="motion" index="05 · Motion · signature" title="The lighting cue.">
          <CueDemo />
        </Section>

        <Section id="stage" index="06 · Stack check" title="Light in the dark.">
          <StageCheck />
          <ul className="mt-6 grid gap-2 text-sm text-ash md:grid-cols-3">
            <li>Three.js + React Three Fiber, loaded as its own chunk only when it scrolls near.</li>
            <li>Beams: additive cone shader, no post-processing yet. Pauses off-screen.</li>
            <li>GSAP ScrollTrigger: the red fader at the top follows your scroll.</li>
          </ul>
        </Section>
      </main>

      <footer className="mx-auto max-w-360 border-t border-line px-4 py-10 md:px-6 lg:px-10">
        <p className="text-sm text-ash">Serving Negros Oriental from Bindoy. Design tokens v0.1, docs/DESIGN.md.</p>
      </footer>
    </>
  )
}
