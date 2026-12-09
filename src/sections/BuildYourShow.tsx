import { useState } from 'react'
import { picker } from '../content/site'
import { PRICE_NOTE, packageGroups, peso } from '../content/packages'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { ButtonLink } from '../components/Button'
import { recommendPackage } from '../lib/recommendPackage'
import { bookingDraft, draftMessage, eventPhrase } from '../lib/bookingDraft'
import { cx } from '../lib/cx'
import { FxText } from '../components/TextFx'

/** Eight fixture spots on the truss. Each package lights more of them, from the centre out. */
const FIXTURES = Array.from({ length: 8 }, (_, i) => 60 + (i * 200) / 7)
const LIGHTS_BY_LEVEL = [2, 4, 6, 8]
/** Speaker boxes on each side, and the package level each one appears at. */
const HUNG = [
  { y: 34, from: 0 },
  { y: 52, from: 1 },
  { y: 70, from: 3 },
]
const SUBS = [
  { y: 112, from: 0 },
  { y: 90, from: 2 },
]

const fade = 'transition-opacity duration-300 ease-out motion-reduce:transition-none'

/** A line drawing of the stage. It grows with the suggested package: more lights, more speakers. */
function StageSketch({ level }: { level: number }) {
  const lights = LIGHTS_BY_LEVEL[level] ?? LIGHTS_BY_LEVEL[1]
  const lit = (i: number) => Math.abs(i - 3.5) < lights / 2
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" className="w-full">
      {/* beams, angled a little toward the centre */}
      {FIXTURES.map((x, i) => {
        const lean = (160 - x) * 0.18
        return (
          <polygon
            key={`beam-${x}`}
            points={`${x},28 ${x - 22 + lean},132 ${x + 22 + lean},132`}
            className={cx('fill-signal', fade)}
            style={{ opacity: lit(i) ? (i % 2 ? 0.22 : 0.32) : 0 }}
          />
        )
      })}
      {/* truss */}
      <rect x="22" y="20" width="276" height="8" className="fill-none stroke-ash" strokeWidth="1" />
      <line x1="26" y1="28" x2="26" y2="134" className="stroke-ash" strokeWidth="1" />
      <line x1="294" y1="28" x2="294" y2="134" className="stroke-ash" strokeWidth="1" />
      {/* fixtures: unused spots stay as a faint outline */}
      {FIXTURES.map((x, i) => (
        <rect
          key={`fx-${x}`}
          x={x - 6}
          y="28"
          width="12"
          height="8"
          className={cx(lit(i) ? 'fill-bone' : 'fill-none stroke-line', fade)}
        />
      ))}
      {/* speakers, left and right */}
      {[40, 268].map((x) => (
        <g key={x}>
          {HUNG.map((box) => (
            <rect
              key={box.y}
              x={x - 8}
              y={box.y}
              width="20"
              height="16"
              className={cx('fill-ink-800 stroke-line', fade)}
              style={{ opacity: level >= box.from ? 1 : 0 }}
            />
          ))}
          {SUBS.map((box) => (
            <rect
              key={box.y}
              x={x - 10}
              y={box.y}
              width="24"
              height="20"
              className={cx('fill-ink-800 stroke-line', fade)}
              style={{ opacity: level >= box.from ? 1 : 0 }}
            />
          ))}
        </g>
      ))}
      <line x1="10" y1="134" x2="310" y2="134" className="stroke-line" strokeWidth="1" />
    </svg>
  )
}

export function BuildYourShow() {
  const [eventType, setEventType] = useState<string>(picker.defaults.eventType)
  const [venue, setVenue] = useState<string>(picker.defaults.venue)

  const choice = { eventType, venue }
  const pick = recommendPackage(choice)
  const group = packageGroups.find((g) => g.packages.some((p) => p.id === pick.id))
  const reasons = [
    picker.reasons.fits.replace('{event}', eventPhrase(eventType)),
    pick.steps.outdoor && picker.reasons.outdoor,
    pick.steps.event && picker.reasons[pick.steps.event],
    picker.reasons.always,
  ].filter((r): r is string => Boolean(r))

  const ask = () =>
    bookingDraft.set({ eventType, packageId: pick.id, packageName: pick.name, message: draftMessage(pick.name, choice), source: 'Build your show' })

  return (
    <section id="packages" aria-labelledby="packages-title" className="border-t border-line">
      <div className="mx-auto grid max-w-360 gap-16 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:gap-10 lg:px-10">
        <div className="lg:col-span-7">
          <FxText effect="led" className="type-label mb-4 text-xs text-ash">{picker.eyebrow}</FxText>
          <FxText as="h2" effect="flicker" id="packages-title" className="type-display max-w-[16ch] text-4xl md:text-5xl">
            {picker.title}
          </FxText>
          <FxText effect="words" className="mt-8 max-w-[52ch] text-lg text-ash">
            {picker.body}
          </FxText>

          <form className="mt-12 flex flex-col gap-10" onSubmit={(e) => e.preventDefault()}>
            <ChoiceGroup legend="Event type" name="event-type" options={picker.eventTypes} value={eventType} onChange={setEventType} />
            <ChoiceGroup legend="Venue" name="venue" options={picker.venues} value={venue} onChange={setVenue} />
          </form>
        </div>

        <aside aria-label="Your show" className="lg:col-span-5">
          <div className="border border-line bg-ink-900 p-6 md:p-8 lg:sticky lg:top-28">
            <p className="type-label text-xs text-ash">Your show</p>
            <p data-testid="show-summary" aria-live="polite" className="type-display mt-3 text-3xl">
              {eventType} · {venue}
            </p>

            <figure className="mt-8 border-y border-line py-6">
              <StageSketch level={pick.size} />
              <figcaption className="mt-3 text-xs text-ash">{picker.sketchNote}</figcaption>
            </figure>

            <div className="mt-6">
              <p className="type-label text-xs text-ash">Suggested package</p>
              <p aria-live="polite" aria-atomic="true" className="type-display mt-2 text-4xl">
                <span className="sr-only">Suggested package: </span>
                <span data-testid="package-name">{pick.name}</span>
              </p>
              {group && <p className="mt-2 text-base text-ash">{group.label}: {group.blurb.toLowerCase()}</p>}
            </div>

            <ul className="mt-6 flex flex-col gap-3">
              {reasons.map((line) => (
                <li key={line} className="flex gap-3 text-base text-ash">
                  <span aria-hidden="true" className="mt-2.5 h-px w-4 shrink-0 bg-signal" />
                  {line}
                </li>
              ))}
            </ul>

            <div className="mt-8 border-t border-line pt-6">
              <p className="type-label text-xs text-ash">Price</p>
              <p aria-live="polite" className="type-display mt-1 text-3xl tabular-nums" data-testid="package-price">
                {peso(pick.price)}
              </p>
              <p className="mt-2 text-sm text-ash">{PRICE_NOTE}</p>
              <p className="mt-1 text-sm text-ash">{picker.draftNote}</p>
            </div>
            <ButtonLink href="#book" onClick={ask} className="mt-6 w-full">
              {picker.ask}
            </ButtonLink>
          </div>
        </aside>
      </div>
    </section>
  )
}
