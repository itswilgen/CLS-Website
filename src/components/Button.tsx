import type { ComponentProps } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cx } from '../lib/cx'
import { useMagnet } from '../hooks/useMagnet'

type Variant = 'primary' | 'ghost'
type ForceState = 'hover' | 'focus' | 'active'

const base = cx(
  'group relative inline-flex h-12 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-sharp px-6',
  'type-label text-sm',
  'transition-[background-color,border-color,color,scale] duration-150 ease-out',
  'active:scale-98 data-[force=active]:scale-98',
  'data-[force=focus]:outline-2 data-[force=focus]:outline-offset-2 data-[force=focus]:outline-bone',
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100',
)

const variants: Record<Variant, string> = {
  // Hover keeps the red background (contrast) and sends one light sweep across.
  primary: 'bg-signal text-on-signal active:bg-signal-deep data-[force=active]:bg-signal-deep',
  ghost: cx(
    'border border-line text-bone',
    'hover:border-bone data-[force=hover]:border-bone',
    'active:bg-ink-800 data-[force=active]:bg-ink-800',
  ),
}

/** Class names for anything that should look like a button. */
function buttonClasses(variant: Variant = 'primary', className?: string) {
  return cx(base, variants[variant], className)
}

/** The light sweep on primary buttons. */
function Sweep() {
  return (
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
  )
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: Variant
  loading?: boolean
  /** Shows a state without interaction. Only for the token preview page. */
  forceState?: ForceState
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
  const magnet = useMagnet<HTMLButtonElement>(variant === 'primary' && !disabled && !loading && !forceState)
  return (
    <button
      {...rest}
      ref={magnet}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-force={forceState}
      className={buttonClasses(variant, className)}
    >
      {variant === 'primary' && <Sweep />}
      {loading && <LoaderCircle aria-hidden="true" className="relative size-4 animate-spin" strokeWidth={1.5} />}
      <span className="relative">{children}</span>
    </button>
  )
}

type ButtonLinkProps = ComponentProps<'a'> & { variant?: Variant }

/** A link that looks like a button (for in-page anchors and contact links). Primary ones are magnetic with a mouse. */
export function ButtonLink({ variant = 'primary', className, children, ...rest }: ButtonLinkProps) {
  const magnet = useMagnet<HTMLAnchorElement>(variant === 'primary')
  return (
    <a {...rest} ref={magnet} className={buttonClasses(variant, className)}>
      {variant === 'primary' && <Sweep />}
      <span className="relative">{children}</span>
    </a>
  )
}
