import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { NOT_INCLUDED, packageGroups, peso, tableCells, type Package, type PackageGroup } from '../content/packages'
import { picker } from '../content/site'
import { PackageStage } from './PackageStage'
import { ButtonLink } from './Button'
import { bookingDraft, packageMessage } from '../lib/bookingDraft'
import { coverPlacement, dragSteps, middleOf } from '../lib/coverflow'
import { cx } from '../lib/cx'

const ROWS = [
  ['led', 'LED wall'],
  ['sound', 'Sound'],
  ['lights', 'Lights'],
  ['mics', 'Mics'],
  ['extras', 'Extras'],
] as const

const groupOf = (p: Package) => packageGroups.find((g) => g.packages.includes(p)) as PackageGroup
/** Card width before it can be measured (tests, first paint). */
const FALLBACK_WIDTH = 320

const arrow = cx(
  'inline-flex size-12 cursor-pointer items-center justify-center rounded-full border border-line text-bone',
  'transition-colors duration-150 ease-out hover:border-bone active:bg-ink-800 motion-reduce:transition-none',
  'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line',
)

/** One cover: the stage drawing, then the package as text. */
function Cover({ pkg, active, onAsk }: { pkg: Package; active: boolean; onAsk: () => void }) {
  const group = groupOf(pkg)
  const cells = tableCells(pkg)
  return (
    <>
      <div className="border-b border-line pb-4">
        <PackageStage pkg={pkg} />
      </div>
      <p className="type-label mt-4 text-xs text-ash">{group.label}</p>
      <div className="mt-1 flex items-baseline justify-between gap-3">
        <h3 className="type-display text-2xl md:text-3xl">{pkg.name}</h3>
        <span className="text-lg font-medium whitespace-nowrap tabular-nums">{peso(pkg.price)}</span>
      </div>
      <dl className="mt-4 grid gap-2 text-sm">
        {ROWS.map(([key, label]) => (
          <div key={key} className="grid grid-cols-[4.75rem_1fr] gap-3">
            <dt className="text-ash">{label}</dt>
            <dd>
              {cells[key] === NOT_INCLUDED ? (
                // Not in this package: a red "No" (Wilgen's request 2026-12-09)
                <span className="font-medium text-signal-bright">
                  {NOT_INCLUDED}
                  <span className="sr-only">, not included</span>
                </span>
              ) : (
                <span className="text-bone/90">{cells[key]}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {group.addOns && (
        <p className="mt-3 text-sm text-ash">Mixer upgrades: {group.addOns.map((a) => `+${peso(a.price)}`).join(', ')}</p>
      )}
      <div className="mt-auto pt-5">
        <ButtonLink
          href="#book"
          onClick={onAsk}
          // Only the cover in front shows it; the side covers keep the space so every card is the same height
          className={cx('w-full whitespace-nowrap max-md:px-3 max-md:text-xs', !active && 'invisible')}
        >
          {picker.ask}
        </ButtonLink>
      </div>
    </>
  )
}

/**
 * 05 · Packages: a coverflow of one group's packages (Wilgen's request 2026-12-09). It opens with the middle card in
 * front; the side covers turn 58° toward it. Move with the arrow buttons, the arrow keys, a swipe or drag, or a click on
 * a side cover. Follows the WAI-ARIA carousel pattern, with no autoplay. Give it `key={group.id}` so a new group starts
 * from its middle again.
 */
export function PackageCoverflow({ group }: { group: PackageGroup }) {
  const packages = group.packages
  const last = packages.length - 1
  const [index, setIndex] = useState(() => middleOf(packages.length))
  /** How far the current drag has moved, in px (0 when not dragging). */
  const [dragX, setDragX] = useState(0)
  const [width, setWidth] = useState(FALLBACK_WIDTH)
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; moved: boolean } | null>(null)
  /** After a drag, the browser still sends a click: this keeps it from picking a cover. */
  const justDragged = useRef(false)
  /** Keyboard users keep their place: focus follows to the new center cover's button. */
  const refocus = useRef(false)

  const pkg = packages[index]
  const spacing = width * 0.5

  useEffect(() => {
    const measure = () => {
      const card = track.current?.querySelector<HTMLElement>('[aria-roledescription="slide"]')
      if (card?.offsetWidth) setWidth(card.offsetWidth)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    track.current?.querySelectorAll('[aria-roledescription="slide"]')[index]?.querySelector('a')?.focus({ preventScroll: true })
  }, [index])

  /** Moves to a cover; a function gets the latest position, so quick clicks in a row all count. */
  const go = (to: number | ((current: number) => number)) => {
    if (track.current?.contains(document.activeElement)) refocus.current = true
    setIndex((current) => Math.max(0, Math.min(last, typeof to === 'function' ? to(current) : to)))
  }

  const KEYS: Record<string, (current: number) => number> = {
    ArrowLeft: (i) => i - 1,
    ArrowRight: (i) => i + 1,
    Home: () => 0,
    End: () => last,
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const move = KEYS[e.key]
    if (!move) return
    e.preventDefault()
    go(move)
  }

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { x: e.clientX, moved: false }
  }
  const onPointerMove = (e: PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (!drag.current.moved && Math.abs(dx) > 6) {
      drag.current.moved = true
      track.current?.setPointerCapture?.(e.pointerId)
    }
    if (drag.current.moved) setDragX(dx)
  }
  const onPointerEnd = (e: PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    justDragged.current = drag.current.moved
    drag.current = null
    setDragX(0)
    const steps = dragSteps(dx, spacing)
    if (justDragged.current) go((i) => i + steps)
  }

  const ask = (p: Package) =>
    bookingDraft.set({ eventType: '', packageId: p.id, packageName: p.name, message: packageMessage(p.name), source: 'Packages' })

  /** The center while dragging, as a fraction: covers follow the finger. */
  const position = index - dragX / spacing
  return (
    <div>
      <section
        aria-roledescription="carousel"
        aria-label={`${group.label} packages`}
        onKeyDown={onKeyDown}
      >
        <div
          ref={track}
          data-testid="cover-track"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          // Fades the far covers into the dark at both edges; touch-pan-y keeps page scrolling on phones
          className="-mx-4 touch-pan-y overflow-hidden py-6 select-none [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)] [perspective:1600px] md:-mx-6 lg:mx-0"
        >
          <div className="grid justify-items-center [transform-style:preserve-3d]">
            {packages.map((p, i) => {
              const active = i === index
              const place = coverPlacement(i - position, width)
              return (
                <div
                  key={p.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${packages.length}: ${p.name}`}
                  aria-hidden={active ? undefined : true}
                  onClick={() => {
                    if (justDragged.current) return void (justDragged.current = false)
                    if (!active) go(i)
                  }}
                  style={{ transform: place.transform, zIndex: place.zIndex, visibility: place.visible ? undefined : 'hidden' }}
                  className={cx(
                    'relative flex w-[min(78vw,20rem)] flex-col border bg-ink-900 p-5 [grid-area:1/1] [backface-visibility:hidden] md:w-88 md:p-6',
                    // Glides into place; follows the finger exactly while dragging; no glide for reduced motion
                    dragX === 0 && 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    'motion-reduce:transition-none',
                    // The red frame stays on the cover in front (Wilgen's request 2026-12-09)
                    active ? 'border-signal' : 'cursor-pointer border-line',
                  )}
                >
                  {/* Far covers are hidden anyway: only the near ones carry their drawing and text (lighter page) */}
                  {place.visible && <Cover pkg={p} active={active} onAsk={() => ask(p)} />}
                  <span
                    aria-hidden="true"
                    style={{ opacity: place.shade }}
                    className="pointer-events-none absolute inset-0 bg-ink-950 transition-opacity duration-500 motion-reduce:transition-none"
                  />
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-6">
          <button type="button" aria-label="Previous package" disabled={index === 0} onClick={() => go((i) => i - 1)} className={arrow}>
            <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
          <p aria-live="polite" data-testid="cover-count" className="min-w-20 text-center text-sm text-ash tabular-nums">
            <span className="sr-only">
              {pkg.name}, {peso(pkg.price)}.{' '}
            </span>
            {index + 1} of {packages.length}
          </p>
          <button type="button" aria-label="Next package" disabled={index === last} onClick={() => go((i) => i + 1)} className={arrow}>
            <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
        </div>
      </section>
    </div>
  )
}
