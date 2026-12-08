import { ArrowRight } from 'lucide-react'
import { gallery } from '../content/site'
import { Placeholder } from '../components/Placeholder'

/**
 * Phase 1: a native sideways scroll row (swipe on phones).
 * Phase 4 pins it on desktop and moves it with the vertical scroll.
 */
export function Gallery() {
  return (
    <section id="events" aria-labelledby="events-title" className="border-t border-line py-24 md:py-32">
      <div className="mx-auto flex max-w-360 items-end justify-between gap-6 px-4 md:px-6 lg:px-10">
        <div>
          <p className="type-label mb-4 text-xs text-ash">{gallery.eyebrow}</p>
          <h2 id="events-title" className="type-display text-4xl md:text-5xl">
            {gallery.title}
          </h2>
        </div>
        <p aria-hidden="true" className="type-label flex shrink-0 items-center gap-2 text-xs text-ash">
          Swipe
          <ArrowRight className="size-4" strokeWidth={1.5} />
        </p>
      </div>

      <div
        role="region"
        aria-label="Event photos. Scroll sideways to see more."
        tabIndex={0}
        className="mt-12 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-6 [scrollbar-width:thin] md:scroll-px-6 md:px-6 lg:scroll-px-10 lg:px-[max(2.5rem,calc((100vw-90rem)/2+2.5rem))]"
      >
        {gallery.items.map((item, i) => (
          <figure key={`${item.event}-${i}`} className="w-[78vw] max-w-md shrink-0 snap-start sm:w-[46vw] lg:w-[28vw]">
            <Placeholder kind="photo" label={item.event} source="Real CLS photo" className="aspect-4/5 text-bone" />
            <figcaption className="type-label mt-3 text-xs text-ash">
              {item.event} · {item.place}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
