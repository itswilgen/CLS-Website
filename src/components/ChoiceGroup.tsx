import { Check } from 'lucide-react'

type ChoiceGroupProps = {
  legend: string
  name: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}

/**
 * A single-choice group that looks like chips but is made of real radio buttons,
 * so arrow keys and screen readers work without extra code.
 */
export function ChoiceGroup({ legend, name, options, value, onChange }: ChoiceGroupProps) {
  return (
    <fieldset>
      <legend className="type-label mb-3 text-xs text-ash">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = option === value
          return (
            <label key={option} className="cursor-pointer">
              <input
                type="radio"
                name={name}
                value={option}
                checked={checked}
                onChange={() => onChange(option)}
                className="peer sr-only"
              />
              <span
                className={[
                  'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium',
                  'transition-[background-color,border-color] duration-150 ease-out',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bone',
                  checked ? 'border-signal bg-signal text-on-signal' : 'border-line text-bone hover:border-bone',
                ].join(' ')}
              >
                {checked && <Check aria-hidden="true" className="size-4" strokeWidth={1.5} />}
                {option}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
