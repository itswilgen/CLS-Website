import { lights, type LightPanel } from '../content/site'
import { Placeholder } from '../components/Placeholder'

// Full class names, so Tailwind finds them. Text colours follow the contrast rules in docs/DESIGN.md.
const WASH: Record<LightPanel['wash'], string> = {
  red: 'bg-signal text-bone',
  sky: 'bg-light-sky text-ink-950',
  pink: 'bg-light-pink text-ink-950',
  amber: 'bg-light-amber text-ink-950',
}

export function LightShow() {
  const total = String(lights.panels.length).padStart(2, '0')

  return (
    <section id="lights" aria-labelledby="lights-title">
      <div className="mx-auto max-w-360 border-t border-line px-4 py-24 md:px-6 md:py-32 lg:px-10">
        <p className="type-label mb-4 text-xs text-ash">{lights.eyebrow}</p>
        <h2 id="lights-title" className="type-display max-w-[14ch] text-4xl md:text-5xl">
          {lights.title}
        </h2>
      </div>

      {lights.panels.map((panel, i) => {
        const id = `light-${panel.word.toLowerCase()}`
        return (
          <article key={panel.word} aria-labelledby={id} className={`relative overflow-clip ${WASH[panel.wash]}`}>
            <div className="relative mx-auto flex min-h-[80svh] max-w-360 flex-col justify-between gap-10 px-4 py-10 md:px-6 md:py-14 lg:px-10">
              <div className="flex items-start justify-between gap-6">
                <p className="type-label text-xs tabular-nums">
                  {String(i + 1).padStart(2, '0')} / {total}
                </p>
                <p className="type-label text-right text-xs">{panel.gear}</p>
              </div>

              {/* the giant word bleeds off the right edge: the one intentional grid break */}
              <h3 id={id} className="type-display -mr-[14vw] text-giant whitespace-nowrap">
                {panel.word}
              </h3>

              <p className="max-w-[22ch] text-xl font-medium md:text-2xl">{panel.line}</p>
            </div>

            <Placeholder
              kind="video"
              label={`${panel.gear}, on ${panel.wash}`}
              source={`VIDEO_PROMPTS ${panel.videoPrompt}`}
              className="absolute top-20 right-4 aspect-square w-[44vw] max-w-104 md:top-1/2 md:right-[8%] md:-translate-y-1/2"
            />
          </article>
        )
      })}
    </section>
  )
}
