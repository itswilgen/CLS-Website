import { LED_SIZES, type Package } from '../content/packages'

/**
 * A line drawing of one package's setup, built from its gear data (not to scale, but sizes compare:
 * a 72-panel LED wall is drawn wider than a 24-panel one). The text caption next to it carries the facts,
 * so the drawing is hidden from screen readers.
 */

const FLOOR = 200
const PX_PER_FT = 9

function Beam({ x, top, lean = 0 }: { x: number; top: number; lean?: number }) {
  return <polygon points={`${x - 2},${top} ${x + 2},${top} ${x + 18 + lean},${FLOOR} ${x - 18 + lean},${FLOOR}`} className="fill-signal" opacity={0.08} />
}

function UpBeam({ x }: { x: number }) {
  return <polygon points={`${x - 3},${FLOOR - 16} ${x + 3},${FLOOR - 16} ${x + 16 + (200 - x) * 0.2},14 ${x - 16 + (200 - x) * 0.2},14`} className="fill-signal" opacity={0.07} />
}

/** A truss span with fixtures hanging under it. */
function Span({ x1, x2, y, fixtures, part }: { x1: number; x2: number; y: number; fixtures: number; part: string }) {
  const step = (x2 - x1) / (fixtures + 1)
  const xs = Array.from({ length: fixtures }, (_, i) => x1 + step * (i + 1))
  return (
    <g data-part={part}>
      {xs.map((x) => (
        <Beam key={`b${x}`} x={x} top={y + 10} lean={(200 - x) * 0.15} />
      ))}
      <rect x={x1} y={y} width={x2 - x1} height={6} className="fill-none stroke-ash" strokeWidth={1} />
      <path d={xs.map((x, i) => `M${i === 0 ? x1 : xs[i - 1]},${y} L${x},${y + 6}`).join(' ')} className="stroke-line" strokeWidth={1} />
      {xs.map((x) => (
        <rect key={`f${x}`} x={x - 3} y={y + 6} width={6} height={5} className="fill-bone" />
      ))}
    </g>
  )
}

function Tower({ x, top }: { x: number; top: number }) {
  return (
    <g data-part="truss-tower">
      <rect x={x - 4} y={top} width={8} height={FLOOR - top} className="fill-none stroke-ash" strokeWidth={1} />
      <path
        d={Array.from({ length: Math.floor((FLOOR - top) / 12) }, (_, i) => `M${x - 4},${top + i * 12} L${x + 4},${top + i * 12 + 12}`).join(' ')}
        className="stroke-line"
        strokeWidth={1}
      />
    </g>
  )
}

function SpeakerOnStand({ x }: { x: number }) {
  return (
    <g data-part="speaker-stand">
      <rect x={x - 9} y={98} width={18} height={26} className="fill-ink-800 stroke-ash" strokeWidth={1} />
      <circle cx={x} cy={115} r={5} className="fill-none stroke-line" strokeWidth={1} />
      <path d={`M${x},124 L${x},${FLOOR - 14} M${x},${FLOOR - 14} L${x - 10},${FLOOR} M${x},${FLOOR - 14} L${x + 10},${FLOOR}`} className="stroke-ash" strokeWidth={1} />
    </g>
  )
}

function Sub({ x }: { x: number }) {
  return <rect data-part="sub" x={x - 13} y={FLOOR - 24} width={26} height={24} className="fill-ink-800 stroke-ash" strokeWidth={1} />
}

/** Line-array boxes, stacked on a sub (indoor) or hung from a tower (outdoor). */
function LineArray({ x, top, onSub }: { x: number; top: number; onSub: boolean }) {
  return (
    <g data-part="line-array">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={x - 13} y={top + i * 11} width={26} height={9} className="fill-ink-800 stroke-ash" strokeWidth={1} />
      ))}
      {onSub && <rect x={x - 14} y={FLOOR - 30} width={28} height={30} className="fill-ink-800 stroke-ash" strokeWidth={1} />}
    </g>
  )
}

/** A stand with a bar of four PAR lights. */
function ParBar({ x }: { x: number }) {
  return (
    <g data-part="par-bar">
      <path d={`M${x},118 L${x},${FLOOR - 12} M${x},${FLOOR - 12} L${x - 9},${FLOOR} M${x},${FLOOR - 12} L${x + 9},${FLOOR} M${x - 14},118 L${x + 14},118`} className="stroke-ash" strokeWidth={1} />
      {[-10.5, -3.5, 3.5, 10.5].map((dx) => (
        <circle key={dx} cx={x + dx} cy={114} r={2.6} className="fill-bone" />
      ))}
    </g>
  )
}

function MovingHead({ x }: { x: number }) {
  return (
    <g data-part="moving-head">
      <UpBeam x={x} />
      <rect x={x - 5} y={FLOOR - 6} width={10} height={6} className="fill-ink-800 stroke-ash" strokeWidth={1} />
      <circle cx={x} cy={FLOOR - 11} r={4.5} className="fill-bone" />
    </g>
  )
}

function LedWall({ panels, bottom }: { panels: number; bottom: number }) {
  const size = LED_SIZES[panels]
  const w = size.width * PX_PER_FT
  const h = size.height * PX_PER_FT
  return (
    <g>
      <rect data-part="led" x={200 - w / 2} y={bottom - h} width={w} height={h} className="fill-ink-800 stroke-bone" strokeWidth={1} />
      <text x={200} y={bottom - h / 2 - 2} textAnchor="middle" className="fill-bone font-display" fontSize={13}>
        LED WALL
      </text>
      <text x={200} y={bottom - h / 2 + 12} textAnchor="middle" className="fill-ash" fontSize={8}>
        {panels} panels · {size.width} × {size.height} ft
      </text>
    </g>
  )
}

function BandGear({ big }: { big: boolean }) {
  const amps = big ? [104, 136, 264, 296] : [128, 272]
  const wedges = big ? [96, 150, 250, 304] : [150, 250]
  return (
    <g>
      {amps.map((x) => (
        <rect key={`a${x}`} x={x - 13} y={FLOOR - 34} width={26} height={34} className="fill-ink-800 stroke-ash" strokeWidth={1} />
      ))}
      <g data-part="drum">
        <ellipse cx={200} cy={130} rx={20} ry={3} className="fill-none stroke-ash" strokeWidth={1} />
        <ellipse cx={226} cy={138} rx={14} ry={2.5} className="fill-none stroke-ash" strokeWidth={1} />
        <path d="M200,133 L200,170 M226,140 L226,176" className="stroke-line" strokeWidth={1} />
        <circle cx={185} cy={164} r={8} className="fill-ink-800 stroke-ash" strokeWidth={1} />
        <circle cx={212} cy={162} r={7} className="fill-ink-800 stroke-ash" strokeWidth={1} />
        <circle cx={200} cy={184} r={15} className="fill-ink-800 stroke-bone" strokeWidth={1} />
      </g>
      {wedges.map((x) => (
        <polygon key={`w${x}`} points={`${x - 14},${FLOOR} ${x + 14},${FLOOR} ${x + 9},${FLOOR - 12} ${x - 11},${FLOOR - 14}`} className="fill-ink-800 stroke-ash" strokeWidth={1} />
      ))}
      {[70, 330].map((x) => (
        <path key={`m${x}`} d={`M${x},${FLOOR} L${x},120 L${x + (x < 200 ? 14 : -14)},112`} className="stroke-ash" strokeWidth={1} />
      ))}
    </g>
  )
}

export function PackageStage({ pkg }: { pkg: Package }) {
  const s = pkg.stage
  const ledOnly = !s.band && s.speakers === 'none' && Boolean(pkg.led)
  const lit = !s.band && !ledOnly

  return (
    <svg
      key={pkg.id}
      viewBox="0 0 400 210"
      aria-hidden="true"
      className="w-full animate-stage-in motion-reduce:animate-none"
    >
      {/* indoor truss rows over the stage, highest last */}
      {!s.outdoor &&
        Array.from({ length: s.truss }, (_, i) => (
          <g key={`row${i}`}>
            <path d={`M${90 - i * 16},${48 - i * 16} L${90 - i * 16},0 M${310 + i * 16},${48 - i * 16} L${310 + i * 16},0`} className="stroke-line" strokeWidth={1} />
            <Span part="truss-row" x1={80 - i * 16} x2={320 + i * 16} y={48 - i * 16} fixtures={6 + i} />
          </g>
        ))}

      {/* outdoor frame: towers and a top span; bigger frames add towers and a second span */}
      {s.outdoor && (
        <g>
          <Tower x={36} top={26} />
          <Tower x={364} top={26} />
          {s.truss >= 2 && <Tower x={72} top={26} />}
          {s.truss >= 2 && <Tower x={328} top={26} />}
          <Span part="truss-span" x1={32} x2={368} y={20} fixtures={9} />
          {s.truss >= 3 && (
            <g>
              <Tower x={128} top={70} />
              <Tower x={272} top={70} />
              <Span part="truss-span" x1={124} x2={276} y={64} fixtures={5} />
            </g>
          )}
        </g>
      )}

      {pkg.led && <LedWall panels={pkg.led} bottom={ledOnly ? FLOOR - 20 : 150} />}

      {s.speakers === 'stands' || s.speakers === 'stands-subs'
        ? (s.speakerCount === 4 ? [52, 76, 324, 348] : [56, 344]).map((x) => <SpeakerOnStand key={x} x={x} />)
        : null}
      {s.speakers === 'stands-subs' && [40, 360].map((x) => <Sub key={x} x={x} />)}
      {s.speakers === 'line-array' &&
        (s.outdoor
          ? [54, 346].map((x) => <LineArray key={x} x={x} top={34} onSub={false} />)
          : [56, 344].map((x) => <LineArray key={x} x={x} top={124} onSub />))}
      {s.speakers === 'truss' &&
        [50, 350].map((x) => (
          <g key={x} data-part="speaker-truss">
            <rect x={x - 11} y={36} width={22} height={28} className="fill-ink-800 stroke-ash" strokeWidth={1} />
          </g>
        ))}

      {s.movingHeads && [112, 142, 172, 228, 258, 288].map((x) => <MovingHead key={x} x={x} />)}
      {lit && [16, 384].map((x) => <ParBar key={x} x={x} />)}
      {s.band && <BandGear big={pkg.price > 6_000} />}

      <line x1={6} y1={FLOOR} x2={394} y2={FLOOR} className="stroke-line" strokeWidth={1} />
    </svg>
  )
}
