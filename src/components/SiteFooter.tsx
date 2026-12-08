import { bookHref, business, footer, nav } from '../content/site'
import { Logo } from './Logo'

const year = new Date().getFullYear()

/** Closing frame: the logo and name, the links, then the small print. */
export function SiteFooter() {
  return (
    <footer className="overflow-clip border-t border-line">
      <div className="mx-auto max-w-360 px-4 pt-16 pb-10 md:px-6 lg:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-5">
            <Logo decorative className="size-20 shrink-0 md:size-24" />
            <div>
              <p className="type-display text-3xl">{business.name}</p>
              <p className="mt-2 text-base text-ash">{footer.signOff}</p>
            </div>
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

        <div className="mt-16 flex flex-col gap-2 border-t border-line pt-6 text-xs text-ash sm:flex-row sm:justify-between">
          <p>
            © {year} {business.name}. {business.base}.
          </p>
          <p>Photos and contact details: from CLS.</p>
        </div>
      </div>
    </footer>
  )
}
