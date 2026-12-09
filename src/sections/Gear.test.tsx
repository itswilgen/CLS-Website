import { afterEach, describe, expect, it } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { Gear } from './Gear'
import { Booking } from './Booking'
import { packageGroups, peso } from '../content/packages'
import { bookingDraft } from '../lib/bookingDraft'

const tablist = () => screen.getByRole('tablist', { name: 'Package groups' })
const tab = (name: string) => within(tablist()).getByRole('tab', { name })
const pick = (name: string) => fireEvent.click(tab(name))
const carousel = () => screen.getByRole('region', { name: /packages$/ })
const slides = () => within(carousel()).getAllByRole('group', { hidden: true }).filter((g) => g.getAttribute('aria-roledescription') === 'slide')
const center = () => slides().find((s) => s.getAttribute('aria-hidden') !== 'true') as HTMLElement
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next package' }))
const prev = () => fireEvent.click(screen.getByRole('button', { name: 'Previous package' }))

describe('05 · Packages: one coverflow per group tab (Wilgen\'s request 2026-12-09)', () => {
  afterEach(() => bookingDraft.clear())

  it('is the packages section: pill tabs and a coverflow, no table, no gear list', () => {
    render(<Gear />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Packages and prices')
    expect(carousel()).toHaveAttribute('aria-roledescription', 'carousel')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getAllByRole('tablist')).toHaveLength(1)
  })

  it('centers the tab menu above the cards, as rounded pills that wrap on phones', () => {
    render(<Gear />)
    expect(tablist().className).toMatch(/justify-center/)
    expect(tablist().className).toMatch(/flex-wrap/)
    expect(within(tablist()).getAllByRole('tab').map((t) => t.textContent)).toEqual(packageGroups.map((g) => g.label))
    for (const t of within(tablist()).getAllByRole('tab')) {
      expect(t.className).toMatch(/rounded-full/)
      expect(t.className).toMatch(/\bh-8\b/)
      expect(t.className).toMatch(/md:h-10/)
      expect(t.className).toMatch(t.getAttribute('aria-selected') === 'true' ? /bg-bone/ : /border-line/)
    }
  })

  it('moves between groups with the arrow, Home and End keys; only the selected tab is in the Tab order', () => {
    render(<Gear />)
    expect(within(tablist()).getAllByRole('tab').filter((t) => t.getAttribute('tabindex') === '0')).toHaveLength(1)
    tab('Small venue').focus()
    fireEvent.keyDown(tab('Small venue'), { key: 'ArrowRight' })
    expect(tab('Big venue')).toHaveFocus()
    expect(tab('Big venue')).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(tab('Big venue'), { key: 'End' })
    expect(tab('LED wall only')).toHaveFocus()
    fireEvent.keyDown(tab('LED wall only'), { key: 'ArrowRight' })
    expect(tab('Small venue')).toHaveFocus() // wraps around
    fireEvent.keyDown(tab('Small venue'), { key: 'Home' })
    expect(tab('Small venue')).toHaveFocus()
  })

  it('shows only the selected group\'s packages, never all of them', () => {
    render(<Gear />)
    expect(slides().map((s) => s.getAttribute('aria-label'))).toEqual(['1 of 3: Standard 1', '2 of 3: Standard 2', '3 of 3: Plus LED 1'])
    pick('Big venue')
    expect(slides().map((s) => s.getAttribute('aria-label')?.split(': ')[1])).toEqual(['Standard 3', 'Plus LED 2', 'Plus LED 3', 'Premium', 'Gold'])
    expect(screen.queryByRole('heading', { name: 'Standard 1', hidden: true })).not.toBeInTheDocument()
  })

  it('starts every group with its middle card in front, the others to the left and right', () => {
    render(<Gear />)
    expect(center()).toHaveAccessibleName('2 of 3: Standard 2')
    const [left, mid, right] = slides()
    expect(mid.style.transform).toContain('rotateY(0deg)')
    expect(left.style.transform).toContain('rotateY(58deg)')
    expect(right.style.transform).toContain('rotateY(-58deg)')
    expect(mid.className).toMatch(/motion-reduce:transition-none/)

    pick('Big venue')
    expect(center()).toHaveAccessibleName('3 of 5: Plus LED 3')
    pick('LED wall only')
    expect(center()).toHaveAccessibleName('3 of 5: LED wall, 40 panels')
    pick('Band gear')
    expect(center()).toHaveAccessibleName('2 of 2: Band Gears 2')
    expect(screen.getByTestId('cover-count')).toHaveTextContent('2 of 2')
  })

  it('starts again from the middle when you come back to a group', () => {
    render(<Gear />)
    next()
    expect(center()).toHaveAccessibleName(/Plus LED 1/)
    pick('Big venue')
    pick('Small venue')
    expect(center()).toHaveAccessibleName(/Standard 2/)
  })

  it('moves with the arrow buttons, and stops at both ends of the group', () => {
    render(<Gear />)
    prev()
    expect(center()).toHaveAccessibleName(/Standard 1/)
    expect(screen.getByRole('button', { name: 'Previous package' })).toBeDisabled()
    next()
    next()
    expect(center()).toHaveAccessibleName(/Plus LED 1/)
    expect(screen.getByRole('button', { name: 'Next package' })).toBeDisabled()
  })

  it('counts every click when they come quickly one after another', () => {
    render(<Gear />)
    pick('Big venue')
    const nextButton = screen.getByRole('button', { name: 'Next package' })
    act(() => {
      nextButton.click()
      nextButton.click()
    })
    expect(center()).toHaveAccessibleName(/Gold/)
  })

  it('moves with the arrow, Home and End keys inside the coverflow', () => {
    render(<Gear />)
    pick('Big venue')
    fireEvent.keyDown(carousel(), { key: 'ArrowRight' })
    expect(center()).toHaveAccessibleName(/Premium/)
    fireEvent.keyDown(carousel(), { key: 'Home' })
    expect(center()).toHaveAccessibleName(/Standard 3/)
    fireEvent.keyDown(carousel(), { key: 'End' })
    expect(center()).toHaveAccessibleName(/Gold/)
    fireEvent.keyDown(carousel(), { key: 'ArrowLeft' })
    expect(center()).toHaveAccessibleName(/Premium/)
  })

  it('brings a side cover to the center when it is clicked', () => {
    render(<Gear />)
    fireEvent.click(slides()[0])
    expect(center()).toHaveAccessibleName(/Standard 1/)
  })

  it('moves with a swipe', () => {
    render(<Gear />)
    const track = screen.getByTestId('cover-track')
    fireEvent.pointerDown(track, { clientX: 300, pointerId: 1 })
    fireEvent.pointerMove(track, { clientX: 200, pointerId: 1 })
    fireEvent.pointerUp(track, { clientX: 200, pointerId: 1 })
    expect(center()).toHaveAccessibleName(/Plus LED 1/)
  })

  it('shows each package on its card: drawing, group, name, price, and a red "No" for what is not included', () => {
    render(<Gear />)
    const card = center()
    expect(card.querySelector('svg')).toBeInTheDocument()
    expect(within(card).getByRole('heading', { level: 3, name: 'Standard 2' })).toBeInTheDocument()
    expect(card).toHaveTextContent('Small venue')
    expect(card).toHaveTextContent(peso(12_000))
    const led = within(card).getByText('LED wall').closest('div') as HTMLElement
    expect(led).toHaveTextContent(/LED wall\s*No, not included/)
    expect(within(led).getByText('No').className).toMatch(/text-signal-bright/)
    expect(card.className).toMatch(/border-signal/) // the red frame stays on the center cover

    pick('Big venue')
    next()
    next()
    expect(center()).toHaveTextContent('72 panels')
    expect(center()).toHaveTextContent('2 spark machines')
    expect(center()).toHaveTextContent(peso(49_500))

    pick('Band gear')
    expect(center()).toHaveTextContent('Mixer upgrades: +₱1,000, +₱3,000, +₱7,000')
  })

  it('reaches every package with its price, group by group', () => {
    render(<Gear />)
    for (const g of packageGroups) {
      pick(g.label)
      fireEvent.keyDown(carousel(), { key: 'Home' })
      for (const p of g.packages) {
        expect(center()).toHaveAccessibleName(new RegExp(`: ${p.name}$`))
        expect(center()).toHaveTextContent(peso(p.price))
        next()
      }
    }
  })

  it('has an "Ask about this package" button on the center cover only, which fills in the booking form', () => {
    render(
      <>
        <Gear />
        <Booking />
      </>,
    )
    expect(screen.getAllByRole('link', { name: 'Ask about this package' })).toHaveLength(1)
    pick('Big venue')
    next()
    next()
    const ask = within(center()).getByRole('link', { name: 'Ask about this package' })
    expect(ask).toHaveAttribute('href', '#book')
    fireEvent.click(ask)

    const form = screen.getByRole('form', { name: 'Booking inquiry' })
    expect(within(form).getByLabelText(/Package/)).toHaveValue('gold')
    expect(within(form).getByLabelText(/Event type/)).toHaveValue('') // left for the visitor
    expect(within(form).getByLabelText(/Message/)).toHaveValue("Hi CLS, I'm interested in the Gold package. Please send me a quote.")
  })

  it('keeps the event type the visitor already chose', () => {
    render(
      <>
        <Gear />
        <Booking />
      </>,
    )
    const form = screen.getByRole('form', { name: 'Booking inquiry' })
    fireEvent.change(within(form).getByLabelText(/Event type/), { target: { value: 'Fiesta' } })
    fireEvent.click(within(center()).getByRole('link', { name: 'Ask about this package' }))
    expect(within(form).getByLabelText(/Event type/)).toHaveValue('Fiesta')
    expect(within(form).getByLabelText(/Package/)).toHaveValue('standard-2')
  })

  it('always shows the discount note', () => {
    render(<Gear />)
    expect(screen.getByText(/Prices may vary due to discounts\./)).toBeInTheDocument()
  })
})
