import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Button } from './Button'
import { Chip } from './Chip'
import { Field } from './Field'

describe('Button', () => {
  it('is a plain button by default, so it never submits a form by accident', () => {
    render(<Button>Book CLS</Button>)
    expect(screen.getByRole('button', { name: 'Book CLS' })).toHaveAttribute('type', 'button')
  })

  it('is disabled and marked busy while loading', () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Sending
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Sending' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('Chip', () => {
  it('tells screen readers whether it is selected', () => {
    const { rerender } = render(<Chip selected={false}>Wedding</Chip>)
    expect(screen.getByRole('button', { name: 'Wedding' })).toHaveAttribute('aria-pressed', 'false')
    rerender(<Chip selected>Wedding</Chip>)
    expect(screen.getByRole('button', { name: 'Wedding' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('Field', () => {
  it('links the label and the hint to the input', () => {
    render(<Field label="Mobile number" hint="Example: 09171234567" />)
    const input = screen.getByLabelText('Mobile number')
    expect(input).toHaveAccessibleDescription('Example: 09171234567')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('shows the error instead of the hint and marks the input invalid', () => {
    render(<Field label="Mobile number" hint="Example: 09171234567" error="Use 11 digits, starting with 09." />)
    const input = screen.getByLabelText('Mobile number')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Use 11 digits, starting with 09.')
    expect(screen.queryByText('Example: 09171234567')).not.toBeInTheDocument()
  })
})
