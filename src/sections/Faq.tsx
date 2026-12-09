import { useId, useState } from 'react'
import { MapPin, Plus } from 'lucide-react'
import { faq } from '../content/site'
import { cx } from '../lib/cx'
import { FxText } from '../components/TextFx'

/** Accordion: each question is a button; its answer is a labelled region shown only when open. */
export function Faq() {
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set())
  const baseId = useId()

  const toggle = (index: number) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })

  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-line">
      <div className="mx-auto grid max-w-360 gap-16 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-8">
          <FxText effect="led" className="type-label mb-4 text-xs text-ash">{faq.eyebrow}</FxText>
          <FxText as="h2" effect="flicker" id="faq-title" className="type-display text-4xl md:text-5xl">
            {faq.title}
          </FxText>

          <div className="mt-12 border-t border-line">
            {faq.items.map((item, i) => {
              const isOpen = open.has(i)
              const buttonId = `${baseId}-q${i}`
              const panelId = `${baseId}-a${i}`
              return (
                <div key={item.q} className="border-b border-line">
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(i)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-lg font-semibold text-bone transition-colors duration-150 ease-out hover:text-signal-bright md:text-xl"
                    >
                      {item.q}
                      <Plus
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className={cx(
                          'size-5 shrink-0 text-ash transition-transform duration-200 ease-out group-hover:text-signal-bright',
                          isOpen && 'rotate-45',
                        )}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div id={panelId} role="region" aria-labelledby={buttonId} className="pb-6">
                      <p className="max-w-[60ch] text-base text-ash">{item.a}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <aside aria-labelledby="towns-title" className="lg:col-span-4 lg:pt-28">
          <h3 id="towns-title" className="type-label flex items-center gap-2 text-xs text-ash">
            <MapPin aria-hidden="true" className="size-4" strokeWidth={1.5} />
            {faq.townsTitle}
          </h3>
          <ul aria-label="Towns we serve" className="mt-6 border-t border-line">
            {faq.towns.map((town, i) => (
              <li key={town} className="flex items-baseline justify-between border-b border-line py-3">
                <span className="type-display text-2xl">{town}</span>
                {i === 0 && <span className="type-label text-xs text-signal-bright">Home base</span>}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-base text-ash">{faq.townsNote}</p>
        </aside>
      </div>
    </section>
  )
}
