import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Faq } from './Faq'

describe('FAQ accordion', () => {
  it('lists seven questions, all closed at first', () => {
    render(<Faq />)
    const questions = screen.getAllByRole('button', { expanded: false })
    expect(questions).toHaveLength(7)
    // The section itself is a landmark region; no answer region is open yet.
    for (const q of questions) {
      expect(screen.queryByRole('region', { name: q.textContent ?? '' })).not.toBeInTheDocument()
    }
  })

  it('opens and closes an answer', () => {
    render(<Faq />)
    const question = screen.getByRole('button', { name: 'Do you travel outside Bindoy?' })
    fireEvent.click(question)
    expect(question).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: 'Do you travel outside Bindoy?' })).toBeVisible()

    fireEvent.click(question)
    expect(question).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region', { name: 'Do you travel outside Bindoy?' })).not.toBeInTheDocument()
  })

  it('answers how much it costs with the starting prices', () => {
    render(<Faq />)
    fireEvent.click(screen.getByRole('button', { name: 'How much does it cost?' }))
    const answer = screen.getByRole('region', { name: 'How much does it cost?' })
    expect(answer).toHaveTextContent('₱10,000')
    expect(answer).toHaveTextContent('₱6,000')
    expect(answer).toHaveTextContent(/discounts/)
  })

  it('shows the towns CLS serves', () => {
    render(<Faq />)
    const towns = screen.getByRole('list', { name: 'Towns we serve' })
    expect(towns).toHaveTextContent('Bindoy')
  })
})
