import { useId, type ComponentProps } from 'react'
import { AlertCircle } from 'lucide-react'
import { cx } from '../lib/cx'

type FieldProps = ComponentProps<'input'> & {
  label: string
  hint?: string
  error?: string
  /** Shows the focus ring without focus. Only for the token preview page. */
  forceFocus?: boolean
}

/** A labelled text input. The label is always visible; hint and error are linked for screen readers. */
export function Field({ label, hint, error, forceFocus, id, className, ...rest }: FieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null].filter(Boolean).join(' ')

  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <label htmlFor={inputId} className="text-sm font-medium text-bone">
        {label}
      </label>
      <input
        {...rest}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        data-force={forceFocus ? 'focus' : undefined}
        className={cx(
          'h-12 rounded-sharp border bg-ink-800 px-4 text-base text-bone placeholder:text-ash',
          'transition-colors duration-150 ease-out hover:border-bone/40',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone',
          'data-[force=focus]:outline-2 data-[force=focus]:outline-offset-2 data-[force=focus]:outline-bone',
          'disabled:cursor-not-allowed disabled:opacity-40',
          error ? 'border-signal-bright' : 'border-line',
        )}
      />
      {hint && !error && (
        <p id={hintId} className="text-sm text-ash">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-center gap-2 text-sm text-signal-bright">
          <AlertCircle aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
          {error}
        </p>
      )}
    </div>
  )
}
