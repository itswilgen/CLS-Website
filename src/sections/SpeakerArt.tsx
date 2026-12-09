import type { CSSProperties, Ref } from 'react'

/* The moving part of the speaker scales from its centre, like a real cone. */
const CONE_ORIGIN: CSSProperties = { transformBox: 'view-box', transformOrigin: '200px 200px' }

/**
 * A drawn speaker cone: an honest stand-in until the speaker video
 * (docs/VIDEO_PROMPTS.md #1) arrives. Colours come from the theme tokens.
 * `coneRef`: the surround, cone and dust cap, for the scroll kick (the basket stays still).
 */
/** Sound rings: red, sky, red. They start at the cone edge (r 170) and travel out past the basket. */
const RING_COLOURS = ['stroke-signal', 'stroke-light-sky', 'stroke-signal'] as const

export function SpeakerArt({
  className,
  coneRef,
  ringsRef,
}: {
  className?: string
  coneRef?: Ref<SVGGElement>
  /** The ring circles, for the scroll (scale and opacity per kick). */
  ringsRef?: Ref<SVGGElement>
}) {
  return (
    // overflow visible: the rings travel past the speaker; the section clips them at its sides
    <svg viewBox="0 0 400 400" aria-hidden="true" overflow="visible" className={className}>
      <defs>
        <radialGradient id="cone" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: 'var(--color-ink-800)' }} />
          <stop offset="70%" style={{ stopColor: 'var(--color-ink-900)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-ink-950)' }} />
        </radialGradient>
        <radialGradient id="cap" cx="40%" cy="35%" r="65%">
          <stop offset="0%" style={{ stopColor: 'var(--color-ash)', stopOpacity: 0.55 }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-ink-900)' }} />
        </radialGradient>
        <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--color-signal)' }} />
          <stop offset="45%" style={{ stopColor: 'var(--color-signal)', stopOpacity: 0 }} />
          <stop offset="85%" style={{ stopColor: 'var(--color-light-sky)', stopOpacity: 0 }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-light-sky)', stopOpacity: 0.7 }} />
        </linearGradient>
      </defs>

      {/* sound rings, behind the basket so they come out from the speaker's edge */}
      <g ref={ringsRef}>
        {RING_COLOURS.map((colour, i) => (
          <circle
            key={i}
            cx="200"
            cy="200"
            r="170"
            style={{ ...CONE_ORIGIN, opacity: 0 }}
            className={`fill-none ${colour} will-change-transform`}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>

      {/* basket and mounting ring */}
      <circle cx="200" cy="200" r="196" className="fill-ink-950 stroke-line" strokeWidth="2" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <circle key={i} cx={200 + Math.cos(a) * 184} cy={200 + Math.sin(a) * 184} r="4" className="fill-ink-800" />
        )
      })}
      <g ref={coneRef} style={CONE_ORIGIN} className="will-change-transform">
        {/* rubber surround */}
        <circle cx="200" cy="200" r="170" className="fill-ink-900" />
        <circle cx="200" cy="200" r="170" fill="none" stroke="url(#rim)" strokeWidth="3" />
        <circle cx="200" cy="200" r="150" className="fill-none stroke-line" strokeWidth="10" />
        {/* cone with ribs */}
        <circle cx="200" cy="200" r="140" fill="url(#cone)" />
        {[118, 96, 76].map((r) => (
          <circle key={r} cx="200" cy="200" r={r} className="fill-none stroke-line" strokeWidth="1" />
        ))}
        {/* dust cap */}
        <circle cx="200" cy="200" r="52" fill="url(#cap)" />
        <circle cx="200" cy="200" r="52" className="fill-none stroke-line" strokeWidth="1" />
      </g>
    </svg>
  )
}

/**
 * The sound waves under the bass section: the main red line plus two softer lines (sky, pink) with
 * their own height and rhythm. Each is revealed left to right on scroll with a clip (see waveClip).
 * `waveRef`: the svg; Bass finds the lines inside it in order (main line first).
 */
const WAVES = [
  { amp: 30, freq: 0.55, mod: 0.13, phase: 0, className: 'stroke-signal', width: 2, opacity: 1 },
  { amp: 20, freq: 0.36, mod: 0.09, phase: 1.3, className: 'stroke-light-sky', width: 1.5, opacity: 0.55 },
  { amp: 24, freq: 0.78, mod: 0.17, phase: 2.6, className: 'stroke-light-pink', width: 1.5, opacity: 0.45 },
] as const

export function Waveform({ className, waveRef }: { className?: string; waveRef?: Ref<SVGSVGElement> }) {
  const width = 800
  const mid = 40
  const line = (w: (typeof WAVES)[number]) =>
    Array.from({ length: 161 }, (_, i) => {
      const x = (i / 160) * width
      const envelope = Math.sin((i / 160) * Math.PI) ** 0.6
      const y = mid + Math.sin(i * w.freq + w.phase) * Math.cos(i * w.mod + w.phase) * w.amp * envelope
      return `${x.toFixed(1)},${y.toFixed(1)}`
    }).join(' ')
  return (
    <svg ref={waveRef} viewBox={`0 0 ${width} 80`} preserveAspectRatio="none" aria-hidden="true" className={className}>
      {/* softer lines first, so the main red line sits on top */}
      {[...WAVES].reverse().map((w) => (
        <polyline
          key={w.className}
          data-wave={WAVES.indexOf(w)}
          points={line(w)}
          className={`fill-none ${w.className}`}
          strokeWidth={w.width}
          strokeOpacity={w.opacity}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
