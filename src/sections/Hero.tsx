import { Suspense, lazy } from 'react'
import { ArrowDown } from 'lucide-react'
import { hero } from '../content/site'
import { media } from '../lib/motion'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { ButtonLink } from '../components/Button'

const StageScene = lazy(() => import('../three/StageScene'))

/** A dark red glow that shows until (or instead of) the 3D stage. */
function Poster() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_8%,var(--color-signal-deep),transparent_70%)] opacity-70"
    />
  )
}

export function Hero() {
  const isMobile = useMediaQuery(media.mobile)

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Poster />
        <Suspense fallback={null}>
          {/* key: a new canvas when the layout changes, so the camera field of view updates */}
          <StageScene key={isMobile ? 'compact' : 'wide'} fixtures={isMobile ? 5 : 7} compact={isMobile} />
        </Suspense>
      </div>
      {/* keeps the text readable over the beams */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-linear-to-t from-ink-950 via-ink-950/80 to-transparent"
      />

      <div className="mx-auto w-full max-w-360 px-4 pt-32 pb-10 md:px-6 md:pb-14 lg:px-10">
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
    </section>
  )
}
