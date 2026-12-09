import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Logo } from './Logo'

describe('Logo', () => {
  it('shows the official CLS logo with a text alternative', () => {
    render(<Logo />)
    const img = screen.getByRole('img', { name: 'Cotejar Lights and Sounds' })
    expect(img).toHaveAttribute('src', '/brand/cls-logo.svg')
  })

  it('can be decorative when a label is already nearby', () => {
    const { container } = render(<Logo decorative />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(container.querySelector('img')).toHaveAttribute('alt', '')
  })
})
