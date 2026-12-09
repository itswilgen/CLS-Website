import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from '../lib/cx'

type Item = { id: string; label: string }

/**
 * WAI-ARIA tabs as rounded pills (Wilgen's request 2026-12-09). Arrow keys, Home and End move between tabs;
 * only the selected tab is in the Tab order. The row wraps, so every tab is always in view (no sideways scroll).
 */
export function Tabs<T extends Item>({
  label,
  idPrefix,
  items,
  children,
  className,
  panelClassName,
}: {
  label: string
  idPrefix: string
  items: readonly T[]
  children: (item: T) => ReactNode
  /** Extra classes for the row of tabs, for example `justify-center`. */
  className?: string
  panelClassName?: string
}) {
  const [selected, setSelected] = useState(items[0].id)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const uid = useId()
  const id = (kind: 'tab' | 'panel', item: Item) => `${idPrefix}-${uid}-${kind}-${item.id}`
  const current = items.find((i) => i.id === selected) ?? items[0]

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const last = items.length - 1
    const to = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[e.key]
    if (to === undefined) return
    e.preventDefault()
    setSelected(items[to].id)
    refs.current[to]?.focus()
  }

  return (
    <>
      <div role="tablist" aria-label={label} className={cx('flex flex-wrap gap-1.5 py-1 md:gap-2', className)}>
        {items.map((item, i) => {
          const on = item.id === current.id
          return (
            <button
              key={item.id}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="tab"
              id={id('tab', item)}
              aria-selected={on}
              aria-controls={id('panel', item)}
              tabIndex={on ? 0 : -1}
              onClick={() => setSelected(item.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cx(
                'type-label inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border px-2.5 text-[0.6875rem] whitespace-nowrap max-md:tracking-[0.04em] md:h-10 md:px-5 md:text-xs',
                'transition-colors duration-150 ease-out motion-reduce:transition-none',
                on ? 'border-bone bg-bone text-ink-950' : 'border-line text-ash hover:border-ash hover:text-bone',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={id('panel', current)} aria-labelledby={id('tab', current)} className={panelClassName}>
        {children(current)}
      </div>
    </>
  )
}
