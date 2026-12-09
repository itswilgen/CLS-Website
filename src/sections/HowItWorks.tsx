import { howItWorks } from '../content/site'
import { FxText } from '../components/TextFx'

/**
 * A lighting-desk cue sheet: four numbered cues in order.
 * Phase 4 adds the scroll "GO" that lights each cue in turn.
 */
export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className="border-t border-line">
      <div className="mx-auto max-w-360 px-4 py-24 md:px-6 md:py-32 lg:px-10">
        <FxText effect="led" className="type-label mb-4 text-xs text-ash">{howItWorks.eyebrow}</FxText>
        <FxText as="h2" effect="flicker" id="how-title" className="type-display text-4xl md:text-5xl">
            {howItWorks.title}
          </FxText>

        <ol className="mt-14 grid border-t border-line md:grid-cols-2 lg:grid-cols-4">
          {howItWorks.cues.map((cue, i) => (
            <li
              key={cue.title}
              className={
                'flex gap-6 border-b border-line py-8 lg:flex-col lg:gap-10 lg:border-b-0 lg:py-10 ' +
                (i % 2 === 0 ? 'md:pr-8 ' : 'md:border-l md:pl-8 ') +
                (i > 0 ? 'lg:border-l lg:pl-8' : '')
              }
            >
              <p className="type-label w-16 shrink-0 text-xs text-ash lg:w-auto">
                Cue
                <span className="type-display mt-1 block text-4xl text-signal-bright tabular-nums lg:text-5xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </p>
              <div>
                <h3 className="type-display text-2xl md:text-3xl">{cue.title}</h3>
                <FxText effect="lines" className="mt-3 max-w-[32ch] text-base text-ash">
                  {cue.text}
                </FxText>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
