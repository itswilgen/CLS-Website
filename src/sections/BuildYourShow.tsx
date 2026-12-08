import { useState } from 'react'
import { picker } from '../content/site'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { ButtonLink } from '../components/Button'

/** A line drawing of a small stage. Phase 3 grows it with the crowd size. */
function StageSketch() {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" className="w-full">
      {/* beams */}
      {[70, 130, 190, 250].map((x, i) => (
        <polygon
          key={x}
          points={`${x},28 ${x - 34 + i * 6},132 ${x + 34 + i * 6},132`}
          className="fill-signal"
          opacity={i === 1 || i === 2 ? 0.32 : 0.2}
        />
      ))}
      {/* truss */}
      <rect x="22" y="20" width="276" height="8" className="fill-none stroke-ash" strokeWidth="1" />
      <line x1="26" y1="28" x2="26" y2="134" className="stroke-ash" strokeWidth="1" />
      <line x1="294" y1="28" x2="294" y2="134" className="stroke-ash" strokeWidth="1" />
      {/* fixtures */}
      {[70, 130, 190, 250].map((x) => (
        <rect key={x} x={x - 6} y="28" width="12" height="8" className="fill-bone" />
      ))}
      {/* speakers */}
      {[40, 268].map((x) => (
        <g key={x}>
          <rect x={x - 8} y="34" width="20" height="40" className="fill-ink-800 stroke-line" />
          <rect x={x - 10} y="108" width="24" height="26" className="fill-ink-800 stroke-line" />
        </g>
      ))}
      <line x1="10" y1="134" x2="310" y2="134" className="stroke-line" strokeWidth="1" />
    </svg>
  )
}

export function BuildYourShow() {
  const [eventType, setEventType] = useState<string>(picker.defaults.eventType)
  const [crowd, setCrowd] = useState<string>(picker.defaults.crowd)
  const [venue, setVenue] = useState<string>(picker.defaults.venue)

  return (
    <section id="packages" aria-labelledby="packages-title" className="border-t border-line">
      <div className="mx-auto grid max-w-360 gap-16 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:gap-10 lg:px-10">
        <div className="lg:col-span-7">
          <p className="type-label mb-4 text-xs text-ash">{picker.eyebrow}</p>
          <h2 id="packages-title" className="type-display max-w-[16ch] text-4xl md:text-5xl">
            {picker.title}
          </h2>
          <p className="mt-8 max-w-[52ch] text-lg text-ash">{picker.body}</p>

          <form className="mt-12 flex flex-col gap-10" onSubmit={(e) => e.preventDefault()}>
            <ChoiceGroup legend="Event type" name="event-type" options={picker.eventTypes} value={eventType} onChange={setEventType} />
            <ChoiceGroup legend="Crowd size" name="crowd" options={picker.crowdSizes} value={crowd} onChange={setCrowd} />
            <ChoiceGroup legend="Venue" name="venue" options={picker.venues} value={venue} onChange={setVenue} />
          </form>
        </div>

        <aside aria-label="Your show" className="lg:col-span-5">
          <div className="border border-line bg-ink-900 p-6 md:p-8 lg:sticky lg:top-28">
            <p className="type-label text-xs text-ash">Your show</p>
            <p data-testid="show-summary" aria-live="polite" className="type-display mt-3 text-3xl">
              {eventType} · {crowd} guests · {venue}
            </p>

            <div className="mt-8 border-y border-line py-6">
              <StageSketch />
            </div>

            <ul className="mt-6 flex flex-col gap-3">
              {picker.plan.map((line) => (
                <li key={line} className="flex gap-3 text-base text-ash">
                  <span aria-hidden="true" className="mt-2.5 h-px w-4 shrink-0 bg-signal" />
                  {line}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex items-end justify-between gap-4 border-t border-line pt-6">
              <div>
                <p className="type-label text-xs text-ash">Package and price</p>
                <p className="mt-1 text-xl font-medium">Ask for a quote</p>
              </div>
            </div>
            <ButtonLink href="#book" className="mt-6 w-full">
              Ask about this setup
            </ButtonLink>
          </div>
        </aside>
      </div>
    </section>
  )
}
