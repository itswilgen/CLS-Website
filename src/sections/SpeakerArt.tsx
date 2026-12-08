import type { CSSProperties, Ref } from 'react'

/* The moving part of the speaker scales from its centre, like a real cone. */
const CONE_ORIGIN: CSSProperties = { transformBox: 'view-box', transformOrigin: '200px 200px' }

/**
 * A drawn speaker cone: an honest stand-in until the speaker video
 * (docs/VIDEO_PROMPTS.md #1) arrives. Colours come from the theme tokens.
 * `coneRef`: the surround, cone and dust cap, for the scroll kick (the basket stays still).
 */
export function SpeakerArt({ className, coneRef }: { className?: string; coneRef?: Ref<SVGGElement> }) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className={className}>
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

/** The sound wave under the bass section. `lineRef`: drawn on scroll with stroke-dashoffset (path length 1). */
export function Waveform({ className, lineRef }: { className?: string; lineRef?: Ref<SVGPolylineElement> }) {
  const width = 800
  const mid = 40
  const points = Array.from({ length: 161 }, (_, i) => {
    const x = (i / 160) * width
    const envelope = Math.sin((i / 160) * Math.PI) ** 0.6
    const y = mid + Math.sin(i * 0.55) * Math.cos(i * 0.13) * 30 * envelope
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  return (
    <svg viewBox={`0 0 ${width} 80`} preserveAspectRatio="none" aria-hidden="true" className={className}>
      <polyline
        ref={lineRef}
        points={points.join(' ')}
        pathLength={1}
        strokeDasharray="1"
        className="fill-none stroke-signal"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
