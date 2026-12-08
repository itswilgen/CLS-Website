import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { SiteHeader } from './SiteHeader'

function openMenu() {
  const toggle = screen.getByRole('button', { name: 'Open menu' })
  fireEvent.click(toggle)
  return toggle
}

describe('SiteHeader', () => {
  it('shows the main navigation and a Book now link', () => {
    render(<SiteHeader />)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    for (const label of ['Sound', 'Lights', 'Packages', 'Events', 'FAQ']) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument()
    }
    expect(screen.getAllByRole('link', { name: 'Book now' })[0]).toHaveAttribute('href', '#book')
  })

  it('shows the official logo as the home link', () => {
    render(<SiteHeader />)
    const home = screen.getByRole('link', { name: /back to top/ })
    expect(home.querySelector('img[src="/brand/cls-logo.svg"]')).toBeInTheDocument()
  })

  it('has a sound toggle that is off by default', () => {
    render(<SiteHeader />)
    const sound = screen.getByRole('button', { name: 'Sound' })
    expect(sound).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(sound)
    expect(sound).toHaveAttribute('aria-pressed', 'true')
  })

  describe('hides on scroll down, shows on scroll up', () => {
    const scrollTo = (y: number) => {
      Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
      fireEvent.scroll(window)
    }
    afterEach(() => scrollTo(0))

    it('slides away while scrolling down and comes back on the way up', () => {
      render(<SiteHeader />)
      const header = screen.getByRole('banner')
      expect(header).toHaveAttribute('data-hidden', 'false')
      scrollTo(300)
      scrollTo(600)
      expect(header).toHaveAttribute('data-hidden', 'true')
      scrollTo(500)
      expect(header).toHaveAttribute('data-hidden', 'false')
    })

    it('comes back when a keyboard user tabs into it', () => {
      render(<SiteHeader />)
      scrollTo(300)
      scrollTo(600)
      const header = screen.getByRole('banner')
      expect(header).toHaveAttribute('data-hidden', 'true')
      fireEvent.focus(screen.getByRole('link', { name: /back to top/ }))
      expect(header).toHaveAttribute('data-hidden', 'false')
    })
  })

  describe('mobile menu', () => {
    it('opens as a dialog and moves focus into it', () => {
      render(<SiteHeader />)
      const toggle = openMenu()
      expect(toggle).toHaveAttribute('aria-expanded', 'true')
      const dialog = screen.getByRole('dialog', { name: 'Menu' })
      expect(dialog).toBeVisible()
      expect(within(dialog).getByRole('link', { name: 'Sound' })).toHaveFocus()
    })

    it('closes on Escape and gives focus back to the menu button', () => {
      render(<SiteHeader />)
      openMenu()
      fireEvent.keyDown(screen.getByRole('dialog', { name: 'Menu' }), { key: 'Escape' })
      expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
      const toggle = screen.getByRole('button', { name: 'Open menu' })
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      expect(toggle).toHaveFocus()
    })

    it('closes when a link is chosen', () => {
      render(<SiteHeader />)
      openMenu()
      const dialog = screen.getByRole('dialog', { name: 'Menu' })
      fireEvent.click(within(dialog).getByRole('link', { name: 'Events' }))
      expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    })

    it('closes with its own close button', () => {
      render(<SiteHeader />)
      openMenu()
      fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))
      expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    })
  })
})
