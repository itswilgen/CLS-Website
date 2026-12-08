import { bookHref, business, footer, nav } from '../content/site'

const year = new Date().getFullYear()

/** Closing frame: the big wordmark like a stage backdrop, then the small print. */
export function SiteFooter() {
  return (
    <footer className="overflow-clip border-t border-line">
      <div className="mx-auto max-w-360 px-4 pt-16 pb-10 md:px-6 lg:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="type-display text-3xl">{business.name}</p>
            <p className="mt-2 text-base text-ash">{footer.signOff}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {[...nav, { label: 'Book', href: bookHref }].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="type-label inline-block py-2 text-xs text-ash transition-colors duration-150 ease-out hover:text-bone"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p
          aria-hidden="true"
          className="type-display mt-16 -mb-[0.12em] text-giant leading-[0.8] text-ink-800 select-none"
        >
          {business.short}
          <span className="text-signal-deep">.</span>
        </p>

        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 text-xs text-ash sm:flex-row sm:justify-between">
          <p>
            © {year} {business.name}. {business.base}.
          </p>
          <p>Photos and contact details: from CLS.</p>
        </div>
      </div>
    </footer>
  )
}
