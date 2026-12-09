import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ChoiceGroup } from './ChoiceGroup'
import { Chip } from './Chip'

// Bone text on the red background is 4.4:1, just under WCAG AA for 14 px text; white (on-signal) is 5.0:1.
describe('selected chips: readable text on red', () => {
  it('ChoiceGroup: the chosen chip uses on-signal text, the others bone', () => {
    render(<ChoiceGroup legend="Guests" name="g" options={['Up to 100', 'Up to 300']} value="Up to 300" onChange={() => {}} />)
    const chosen = screen.getByText('Up to 300')
    const other = screen.getByText('Up to 100')
    expect(chosen).toHaveClass('bg-signal', 'text-on-signal')
    expect(chosen).not.toHaveClass('text-bone')
    expect(other).toHaveClass('text-bone')
  })

  it('Chip: selected uses on-signal text', () => {
    render(<Chip selected>Wedding</Chip>)
    const chip = screen.getByRole('button', { name: 'Wedding' })
    expect(chip).toHaveClass('bg-signal', 'text-on-signal')
    expect(chip).not.toHaveClass('text-bone')
  })
})
