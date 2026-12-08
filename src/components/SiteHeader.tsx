import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Menu, Volume2, VolumeX, X } from 'lucide-react'
import { bookHref, business, nav } from '../content/site'
import { cx } from '../lib/cx'
import { nextHeaderHidden } from '../lib/headerScroll'
import { sound } from '../lib/sound'
import { ButtonLink } from './Button'
import { Logo } from './Logo'

const iconButton = cx(
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-sharp border border-line text-bone',
  'transition-[border-color,background-color,scale] duration-150 ease-out hover:border-bone active:scale-98',
)

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  // Short stings made in code (src/lib/sound.ts) play when this is on. Off by default, never automatic.
  const [soundOn, setSoundOn] = useState(false)
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)
  const menuButton = useRef<HTMLButtonElement>(null)

  // Hide on scroll down, show on scroll up (never while the menu is open).
  useEffect(() => {
    lastY.current = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setHidden((was) => nextHeaderHidden({ y, lastY: lastY.current, hidden: was }))
      lastY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    sound.setEnabled(next) // inside the click, so the browser lets the audio start
  }

  const closeMenu = (returnFocus: boolean) => {
    setMenuOpen(false)
    if (returnFocus) menuButton.current?.focus()
  }

  return (
    <header
      data-hidden={hidden && !menuOpen}
      // a keyboard user tabbing into a hidden header brings it back
      onFocus={() => setHidden(false)}
      className={cx(
        'fixed inset-x-0 top-0 z-40 border-b border-line bg-ink-950/90 backdrop-blur-md',
        'transition-transform duration-300 ease-out motion-reduce:transition-none data-[hidden=true]:-translate-y-full',
      )}
    >
      <div className="relative mx-auto flex h-16 max-w-360 items-center justify-between gap-6 px-4 md:h-20 md:px-6 lg:px-10">
        <a href="#top" aria-label={`${business.name}, back to top`} className="rounded-full">
          <Logo decorative className="size-11 md:size-14" />
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="type-label text-xs text-bone/75 transition-colors duration-150 ease-out hover:text-bone"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Sound"
            aria-pressed={soundOn}
            title={soundOn ? 'Sound is on' : 'Sound is off'}
            onClick={toggleSound}
            className={cx(iconButton, soundOn && 'border-bone')}
          >
            {soundOn ? (
              <Volume2 aria-hidden="true" className="size-5" strokeWidth={1.5} />
            ) : (
              <VolumeX aria-hidden="true" className="size-5" strokeWidth={1.5} />
            )}
          </button>
          <ButtonLink href={bookHref} className="hidden h-11 sm:inline-flex">
            Book now
          </ButtonLink>
          <button
            ref={menuButton}
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
            className={cx(iconButton, 'lg:hidden')}
          >
            <Menu aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Portal: the header's backdrop-blur would otherwise trap the fixed menu inside the header bar */}
      {menuOpen && createPortal(<MobileMenu onClose={closeMenu} />, document.body)}
    </header>
  )
}

function MobileMenu({ onClose }: { onClose: (returnFocus: boolean) => void }) {
  const dialog = useRef<HTMLDivElement>(null)
  const firstLink = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    firstLink.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose(true)
      return
    }
    if (event.key !== 'Tab' || !dialog.current) return
    // keep Tab inside the menu
    const focusable = dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      ref={dialog}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ink-950 px-4 pt-2.5 pb-8 md:px-6 lg:hidden"
    >
      <div className="flex h-11 items-center justify-between md:mt-2">
        <Logo className="size-11" />
        <button type="button" aria-label="Close menu" onClick={() => onClose(true)} className={iconButton}>
          <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
      </div>

      <nav aria-label="Menu links" className="mt-10 flex-1">
        <ul className="border-t border-line">
          {nav.map((item, i) => (
            <li key={item.href} className="border-b border-line">
              <a
                ref={i === 0 ? firstLink : undefined}
                href={item.href}
                onClick={() => onClose(false)}
                className="flex items-baseline justify-between py-4 transition-colors duration-150 ease-out hover:text-signal-bright"
              >
                <span className="type-display text-4xl">{item.label}</span>
                <span aria-hidden="true" className="type-label text-xs text-ash">
                  0{i + 1}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <ButtonLink href={bookHref} onClick={() => onClose(false)} className="mt-10 w-full">
        Book now
      </ButtonLink>
      <p className="mt-4 text-sm text-ash">Serving Negros Oriental from {business.base.split(',')[0]}.</p>
    </div>
  )
}
