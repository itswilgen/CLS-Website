import { useId, type ComponentProps } from 'react'
import { AlertCircle, Check, ChevronDown } from 'lucide-react'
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
        className={cx('h-12 px-4', control(error))}
      />
      {hint && !error && (
        <p id={hintId} className="text-sm text-ash">
          {hint}
        </p>
      )}
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  )
}

/** The message under a field that says what to fix. Linked to the field with aria-describedby. */
function ErrorText({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="flex items-center gap-2 text-sm text-signal-bright">
      <AlertCircle aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
      {children}
    </p>
  )
}

/** Shared look for every text-like control. */
const control = (error?: string) =>
  cx(
    'w-full rounded-sharp border bg-ink-800 text-base text-bone placeholder:text-ash',
    'transition-colors duration-150 ease-out hover:border-bone/40',
    // :focus-within, not :focus-visible: typing fields show focus on click anyway, and when you tab to a date
    // field's own calendar button only :focus-within matches (no ring at all before; found in the batch D check)
    'focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-bone',
    'data-[force=focus]:outline-2 data-[force=focus]:outline-offset-2 data-[force=focus]:outline-bone',
    'disabled:cursor-not-allowed disabled:opacity-40',
    error ? 'border-signal-bright' : 'border-line',
  )

type SelectOption = { value: string; label: string }
type SelectFieldProps = ComponentProps<'select'> & {
  label: string
  options: readonly (string | SelectOption)[]
  /** Extra options in labelled groups, after `options` (for example the packages by venue type). */
  groups?: readonly { label: string; options: readonly SelectOption[] }[]
  placeholder?: string
  error?: string
}

const asOption = (o: string | SelectOption): SelectOption => (typeof o === 'string' ? { value: o, label: o } : o)

/** A labelled native select, so phones show their own picker. */
export function SelectField({ label, options, groups, placeholder, error, id, className, defaultValue, ...rest }: SelectFieldProps) {
  const autoId = useId()
  const selectId = id ?? autoId
  const errorId = `${selectId}-error`
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <label htmlFor={selectId} className="text-sm font-medium text-bone">
        {label}
      </label>
      <div className="relative">
        <select
          {...rest}
          id={selectId}
          defaultValue={defaultValue ?? (placeholder ? '' : undefined)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cx('h-12 cursor-pointer appearance-none pr-12 pl-4', control(error))}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map(asOption).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
          {groups?.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ash"
          strokeWidth={1.5}
        />
      </div>
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  )
}

type TextareaFieldProps = ComponentProps<'textarea'> & { label: string; hint?: string; error?: string }

/** A labelled multi-line text box. */
export function TextareaField({ label, hint, error, id, className, rows = 4, ...rest }: TextareaFieldProps) {
  const autoId = useId()
  const areaId = id ?? autoId
  const hintId = `${areaId}-hint`
  const errorId = `${areaId}-error`
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null].filter(Boolean).join(' ')
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <label htmlFor={areaId} className="text-sm font-medium text-bone">
        {label}
      </label>
      <textarea
        {...rest}
        id={areaId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={cx('resize-y px-4 py-3', control(error))}
      />
      {hint && !error && (
        <p id={hintId} className="text-sm text-ash">
          {hint}
        </p>
      )}
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  )
}

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & { label: string; error?: string }

/** A real checkbox with a custom box. The whole label is the click target. */
export function Checkbox({ label, error, id, className, ...rest }: CheckboxProps) {
  const autoId = useId()
  const boxId = id ?? autoId
  const errorId = `${boxId}-error`
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <div className="flex items-start gap-3">
        <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
          <input
            {...rest}
            id={boxId}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cx(
              'peer size-5 cursor-pointer appearance-none rounded-sharp border bg-ink-800',
              error ? 'border-signal-bright' : 'border-ash',
              'transition-colors duration-150 ease-out hover:border-bone checked:border-signal checked:bg-signal',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone',
            )}
          />
          <Check
            aria-hidden="true"
            className="pointer-events-none absolute size-3.5 text-bone opacity-0 peer-checked:opacity-100"
            strokeWidth={2.5}
          />
        </span>
        <label htmlFor={boxId} className="cursor-pointer text-sm text-bone">
          {label}
        </label>
      </div>
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  )
}
