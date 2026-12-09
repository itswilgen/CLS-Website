import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Field } from './Field'

describe('Field focus ring', () => {
  it("shows with :focus-within, so the date field's own calendar button gets it too", () => {
    render(<Field label="Event date" name="date" type="date" />)
    const input = screen.getByLabelText('Event date')
    expect(input).toHaveClass('focus-within:outline-2', 'focus-within:outline-bone')
  })
})
