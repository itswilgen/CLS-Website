import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Logo } from '../components/Logo'
import { media } from '../lib/motion'
import {
  faderLevel,
  logoLit,
  shouldSoundCheck,
  SOUND_CHECK,
  SOUND_CHECK_KEY,
  soundCheckTotal,
  trackLoading,
} from '../lib/soundCheck'

const session = () => {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

/* The level meter beside the fader: dim segments, and a lit copy clipped to the level. */
const SEGMENTS: CSSProperties = {
  maskImage: 'repeating-linear-gradient(to top, #000 0 5px, transparent 5px 8px)',
}
const LIT: CSSProperties = {
  ...SEGMENTS,
  background: 'linear-gradient(to top, var(--color-ash) 0 45%, var(--color-bone) 45% 80%, var(--color-signal-bright) 80%)',
}

/**
 * STORYBOARD 00. A mixer channel on a black screen: the fader and its meter rise
 * while the first screen loads, then the CLS logo strobes twice and the show opens.
 * 2.5 s at most, once per visit. Reduced motion: the logo shows, then fades.
 * Decorative (aria-hidden): screen readers go straight to the page.
 */
export function SoundCheck({ load }: { load: () => Promise<unknown>[] }) {
  const [gone, setGone] = useState(() => !shouldSoundCheck(session()))
  const [calm] = useState(() => window.matchMedia(media.reduced).matches)
  const root = useRef<HTMLDivElement>(null)
  const cap = useRef<HTMLDivElement>(null)
  const lit = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const logo = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (gone) return
    const html = document.documentElement
    const overflow = html.style.overflow
    html.style.overflow = 'hidden' // no scrolling the story behind the screen
    let loaded = 0
    let alive = true
    let frame = 0
    void trackLoading(load(), (share) => {
      loaded = share
    })

    const finish = () => {
      if (!alive) return
      alive = false
      cancelAnimationFrame(frame)
      html.style.overflow = overflow
      try {
        session()?.setItem(SOUND_CHECK_KEY, '1')
      } catch {
        // storage blocked: it plays again next time, that is fine
      }
      setGone(true)
    }

    const start = performance.now()
    let topAt: number | null = null
    const paint = (now: number) => {
      const t = (now - start) / 1000
      const level = calm ? (loaded >= 1 || t >= SOUND_CHECK.fader ? 1 : 0) : faderLevel(loaded, t)
      if (cap.current) cap.current.style.bottom = `${level * 100}%`
      if (lit.current) lit.current.style.clipPath = `inset(${(1 - level) * 100}% 0 0 0)`
      if (count.current) count.current.textContent = String(Math.round(level * 100)).padStart(3, '0')
      if (level >= 1) topAt ??= t
      if (topAt !== null) {
        const s = t - topAt
        if (logo.current && !calm) logo.current.style.opacity = logoLit(s) ? '1' : '0'
        if (s >= SOUND_CHECK.flash && root.current) root.current.style.opacity = '0'
        if (s >= SOUND_CHECK.flash + SOUND_CHECK.fade) return finish()
      }
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
    // the promise: gone within 2.5 s, whatever the network does
    const limit = setTimeout(finish, soundCheckTotal() * 1000 + 50)

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      clearTimeout(limit)
      html.style.overflow = overflow
    }
  }, [gone, calm, load])

  if (gone) return null
  return (
    <div
      ref={root}
      aria-hidden="true"
      data-lenis-prevent
      className="fixed inset-0 z-100 bg-ink-950 text-bone transition-opacity duration-250 ease-out"
    >
      <div
        ref={logo}
        style={{ opacity: calm ? 1 : 0 }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <Logo decorative className="size-44 md:size-64" />
      </div>

      <div className="relative mx-auto flex h-full max-w-360 flex-col justify-between px-4 py-[16svh] md:px-6 lg:px-10">
        {/* channel strip: fader and meter */}
        <div className={calm ? 'invisible' : 'flex h-[46svh] items-stretch gap-4'}>
          <div className="relative w-9">
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line" />
            {[0, 25, 50, 75, 100].map((tick) => (
              <div key={tick} className="absolute left-0 h-px w-2 bg-line" style={{ bottom: `${tick}%` }} />
            ))}
            <div
              ref={cap}
              style={{ bottom: '0%' }}
              className="absolute left-0 flex h-4 w-9 translate-y-1/2 items-center rounded-sharp border border-ash bg-ink-800"
            >
              <div className="h-px w-full bg-bone" />
            </div>
          </div>
          <div className="relative w-1.5">
            <div className="absolute inset-0 bg-ink-800" style={SEGMENTS} />
            <div ref={lit} className="absolute inset-0" style={{ ...LIT, clipPath: 'inset(100% 0 0 0)' }} />
          </div>
        </div>

        <p className="type-label flex items-baseline gap-4 text-xs text-ash">
          <span className="text-bone tabular-nums" ref={count}>
            000
          </span>
          Sound check · One, two… one, two.
        </p>
      </div>
    </div>
  )
}
