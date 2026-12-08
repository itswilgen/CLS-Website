import type { ComponentProps } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cx } from '../lib/cx'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'ghost'
  loading?: boolean
  /** Shows a state without interaction. Only for the token preview page. */
  forceState?: 'hover' | 'focus' | 'active'
}

const base = cx(
  'group relative inline-flex h-12 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-sharp px-6',
  'type-label text-sm',
  'transition-[background-color,border-color,color,scale] duration-150 ease-out',
  'active:scale-98 data-[force=active]:scale-98',
  'data-[force=focus]:outline-2 data-[force=focus]:outline-offset-2 data-[force=focus]:outline-bone',
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100',
)

const variants = {
  // Hover keeps the red background (contrast) and sends one light sweep across.
  primary: 'bg-signal text-bone active:bg-signal-deep data-[force=active]:bg-signal-deep',
  ghost: cx(
    'border border-line text-bone',
    'hover:border-bone data-[force=hover]:border-bone',
    'active:bg-ink-800 data-[force=active]:bg-ink-800',
  ),
}

export function Button({
  variant = 'primary',
  loading = false,
  forceState,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-force={forceState}
      className={cx(base, variants[variant], className)}
    >
      {variant === 'primary' && (
        <span
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12',
            'bg-linear-to-r from-transparent via-bone/30 to-transparent',
            '-translate-x-full transition-none',
            'group-hover:translate-x-[320%] group-hover:transition-transform group-hover:duration-500 group-hover:ease-out',
            'group-data-[force=hover]:translate-x-[150%]',
            'group-disabled:hidden motion-reduce:hidden',
          )}
        />
      )}
      {loading && <LoaderCircle aria-hidden="true" className="relative size-4 animate-spin" strokeWidth={1.5} />}
      <span className="relative">{children}</span>
    </button>
  )
}
