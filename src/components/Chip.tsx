import type { ComponentProps } from 'react'
import { Check } from 'lucide-react'
import { cx } from '../lib/cx'

type ChipProps = ComponentProps<'button'> & { selected: boolean }

/** A toggle chip, for example the event type picker. */
export function Chip({ selected, className, children, type = 'button', ...rest }: ChipProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-pressed={selected}
      className={cx(
        'inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium',
        'transition-[background-color,border-color,scale] duration-150 ease-out active:scale-98',
        'disabled:cursor-not-allowed disabled:opacity-40',
        selected ? 'border-signal bg-signal text-on-signal' : 'border-line text-bone hover:border-bone',
        className,
      )}
    >
      {selected && <Check aria-hidden="true" className="size-4" strokeWidth={1.5} />}
      {children}
    </button>
  )
}
