import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Gear } from './Gear'

const CATEGORIES = ['Sound', 'Lights', 'Stage & Truss', 'LED Wall', 'Power', 'Effects']

describe('Gear tabs', () => {
  it('shows six category tabs with the first one selected', () => {
    render(<Gear />)
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.textContent)).toEqual(CATEGORIES)
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Sound' })).toBeVisible()
  })

  it('switches the panel when a tab is clicked', () => {
    render(<Gear />)
    fireEvent.click(screen.getByRole('tab', { name: 'Lights' }))
    expect(screen.getByRole('tab', { name: 'Lights' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Sound' })).toHaveAttribute('aria-selected', 'false')
    expect(screen.getByRole('tabpanel', { name: 'Lights' })).toBeVisible()
    expect(screen.queryByRole('tabpanel', { name: 'Sound' })).not.toBeInTheDocument()
  })

  it('moves between tabs with the arrow, Home and End keys', () => {
    render(<Gear />)
    const first = screen.getByRole('tab', { name: 'Sound' })
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Lights' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Lights' })).toHaveAttribute('aria-selected', 'true')

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Lights' }), { key: 'End' })
    expect(screen.getByRole('tab', { name: 'Effects' })).toHaveFocus()

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Effects' }), { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Sound' })).toHaveFocus() // wraps around

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Sound' }), { key: 'ArrowLeft' })
    expect(screen.getByRole('tab', { name: 'Effects' })).toHaveFocus()

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Effects' }), { key: 'Home' })
    expect(screen.getByRole('tab', { name: 'Sound' })).toHaveFocus()
  })

  it('only the selected tab is in the Tab order', () => {
    render(<Gear />)
    const tabs = screen.getAllByRole('tab')
    expect(tabs.filter((t) => t.getAttribute('tabindex') === '0')).toHaveLength(1)
  })

  it('lists the four packages, each asking for a quote', () => {
    render(<Gear />)
    for (const name of ['Basic', 'Standard', 'Pro', 'Concert']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    }
    expect(screen.getAllByText('Ask for a quote')).toHaveLength(4)
  })
})
