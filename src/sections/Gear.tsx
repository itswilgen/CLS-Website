import { useRef, useState, type KeyboardEvent } from 'react'
import { gear, type GearCategory } from '../content/site'
import { cx } from '../lib/cx'
import { Placeholder } from '../components/Placeholder'
import { FxText } from '../components/TextFx'

// Widen from the `as const` data so optional fields (like model) are readable.
const categories: readonly GearCategory[] = gear.categories

const tabId = (id: string) => `gear-tab-${id}`
const panelId = (id: string) => `gear-panel-${id}`

export function Gear() {
  const [selected, setSelected] = useState(0)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const count = categories.length
  const category = categories[selected]

  const select = (index: number) => {
    setSelected(index)
    tabs.current[index]?.focus()
  }

  // WAI-ARIA tabs pattern: arrows move and select, Home and End jump.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: (selected + 1) % count,
      ArrowLeft: (selected - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }
    if (!(event.key in keys)) return
    event.preventDefault()
    select(keys[event.key])
  }

  return (
    <section id="gear" aria-labelledby="gear-title" className="border-t border-line">
      <div className="mx-auto max-w-360 px-4 py-24 md:px-6 md:py-32 lg:px-10">
        <FxText effect="led" className="type-label mb-4 text-xs text-ash">{gear.eyebrow}</FxText>
        <FxText as="h2" effect="flicker" id="gear-title" className="type-display text-4xl md:text-5xl">
            {gear.title}
          </FxText>

        <div
          role="tablist"
          aria-label="Gear categories"
          className="mt-12 -mx-4 flex gap-8 overflow-x-auto overflow-y-hidden border-b border-line px-4 [scrollbar-width:none] md:mx-0 md:px-0"
        >
          {categories.map((c, i) => {
            const active = i === selected
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                type="button"
                role="tab"
                id={tabId(c.id)}
                aria-selected={active}
                aria-controls={panelId(c.id)}
                tabIndex={active ? 0 : -1}
                onClick={() => setSelected(i)}
                onKeyDown={onKeyDown}
                className={cx(
                  'type-label -mb-px shrink-0 cursor-pointer border-b-2 py-4 text-xs whitespace-nowrap',
                  'transition-colors duration-150 ease-out',
                  active ? 'border-signal text-bone' : 'border-transparent text-ash hover:text-bone',
                )}
              >
                {c.label}
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={panelId(category.id)}
          aria-labelledby={tabId(category.id)}
          tabIndex={0}
          className="grid gap-10 pt-10 lg:grid-cols-12"
        >
          <Placeholder
            kind="photo"
            label={`CLS ${category.label.toLowerCase()} gear`}
            source="Real CLS photo"
            className="aspect-4/3 lg:col-span-5 lg:aspect-4/5"
          />
          <dl className="border-t border-line lg:col-span-7">
            {category.items.map((item) => (
              // dt and dd sit right inside the item's div (a valid list for screen readers); the grid places them
              <div key={item.name} className="grid gap-1 border-b border-line py-5 md:grid-cols-[1fr_auto] md:gap-x-6">
                <dt className="type-label text-sm md:col-start-1">{item.name}</dt>
                <dd className="text-base text-ash md:col-start-1">{item.use}</dd>
                <dd className="text-xs text-ash md:col-start-2 md:row-span-2 md:row-start-1 md:text-right">
                  Model: {item.model ?? 'from CLS'}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <h3 className="type-display mt-24 text-3xl md:text-4xl">{gear.packagesTitle}</h3>
        <ul className="mt-10 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {gear.packages.map((p, i) => (
            <li
              key={p.name}
              // Dividers by position: 2 columns on tablets, 4 on desktop.
              className={cx(
                'flex flex-col gap-4 border-b border-line py-8 lg:border-b-0',
                i % 2 === 0 ? 'sm:pr-6' : 'sm:border-l sm:pl-6',
                i > 0 && 'lg:border-l lg:pl-6',
              )}
            >
              <p className="type-label text-xs text-signal-bright tabular-nums">{String(i + 1).padStart(2, '0')}</p>
              <h4 className="type-display text-4xl">{p.name}</h4>
              <p className="text-base text-ash">{p.for}</p>
              <p className="text-sm text-ash">Includes: from CLS</p>
              <p className="type-label mt-auto pt-4 text-sm">Ask for a quote</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
