import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { gallery, type GalleryItem } from '../content/site'
import { Placeholder } from '../components/Placeholder'
import { cx } from '../lib/cx'
import { gsap, useGSAP } from '../lib/gsap'
import { media, motion } from '../lib/motion'
import { GALLERY_STRIP, galleryDistance, photoMeta, photoSources, posterWidth } from '../lib/gallery'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { FxText } from '../components/TextFx'

const pad = (n: number) => String(n).padStart(2, '0')

type CardProps = {
  item: GalleryItem
  index: number
  total: number
  /** Photo height (svh). Every poster in the strip has the same height; widths vary with the photo's shape. */
  strip?: number
  /** Pinned strip (it slides as you scroll) or the swipe row (reduced motion, snaps to each poster's start). */
  pinned?: boolean
}

/**
 * One event as a poster: the photo at its own shape, then the title, town and month,
 * a 01 / 12 counter and the photographer's credit. The text sits under the photo, so it
 * stays readable and never covers the photo or a credit printed on it.
 */
export function GalleryCard({ item, index, total, strip = GALLERY_STRIP.wide, pinned = false }: CardProps) {
  const { photo } = item
  const aspect = photo ? photo.width / photo.height : 4 / 5
  const meta = photoMeta(item)
  return (
    <figure
      className={cx('shrink-0', !pinned && 'snap-start')}
      style={{ width: posterWidth(aspect, strip) }}
    >
      {photo ? (
        <img
          {...photoSources(photo)}
          sizes={`${Math.round(strip * aspect)}vh`}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
          className="block h-auto w-full bg-ink-800 object-cover"
        />
      ) : (
        <Placeholder kind="photo" label={item.title} source="Real CLS photo" className="aspect-4/5 text-bone" />
      )}
      <figcaption className="mt-4 flex items-start justify-between gap-6 border-t border-line pt-4">
        <div className="min-w-0">
          <FxText effect="rise" className="type-display text-2xl md:text-3xl">
            {item.title}
          </FxText>
          {meta && <p className="type-label mt-2 text-xs text-ash">{meta}</p>}
        </div>
        <div className="shrink-0 text-right">
          <FxText effect="led" className="type-label text-xs text-ash tabular-nums">
            {`${pad(index + 1)} / ${pad(total)}`}
          </FxText>
          {photo?.credit && <p className="mt-2 text-xs text-ash">Photo: {photo.credit}</p>}
        </div>
      </figcaption>
    </figure>
  )
}

/**
 * STORYBOARD 06. Desktop and phones: the section pins and the posters slide sideways as you scroll down,
 * every photo the same height (phones too since 2026-12-09, Wilgen's request: the swipe row left big gaps
 * under the wide photos). Reduced motion: a native sideways swipe row.
 */
export function Gallery() {
  const reduced = usePrefersReducedMotion()
  const wide = useMediaQuery(media.desktop)
  const pinned = !reduced
  const strip = wide ? GALLERY_STRIP.wide : GALLERY_STRIP.phone
  const pin = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const total = gallery.items.length

  useGSAP(
    () => {
      const rowEl = row.current
      if (!pinned || !pin.current || !rowEl) return
      const distance = () => galleryDistance(rowEl.scrollWidth, window.innerWidth)
      gsap.to(rowEl, {
        x: () => -distance(),
        ease: motion.ease.scrub,
        scrollTrigger: {
          trigger: pin.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: motion.scrub,
          invalidateOnRefresh: true, // re-measure when the window changes size
        },
      })
    },
    { dependencies: [pinned], revertOnUpdate: true },
  )

  return (
    <section id="events" aria-labelledby="events-title" className="border-t border-line">
      <div
        ref={pin}
        className={cx('overflow-hidden', pinned ? 'flex h-svh flex-col justify-center gap-8 pt-16 md:gap-10' : 'py-24 md:py-32')}
      >
        <div className="mx-auto flex w-full max-w-360 items-end justify-between gap-6 px-4 md:px-6 lg:px-10">
          <div>
            <FxText effect="led" className="type-label mb-4 text-xs text-ash">{gallery.eyebrow}</FxText>
            <FxText as="h2" effect="flicker" id="events-title" className="type-display text-4xl md:text-5xl">
            {gallery.title}
          </FxText>
          </div>
          <p aria-hidden="true" className="type-label flex shrink-0 items-center gap-2 text-xs text-ash">
            {pinned ? 'Scroll' : 'Swipe'}
            <ArrowRight className="size-4" strokeWidth={1.5} />
          </p>
        </div>

        <div
          ref={row}
          role="region"
          aria-label="Event photos. Scroll sideways to see more."
          tabIndex={pinned ? undefined : 0}
          className={cx(
            'flex items-start gap-4 px-4 md:gap-8 md:px-6 lg:px-[max(2.5rem,calc((100vw-90rem)/2+2.5rem))]',
            pinned
              ? 'w-max will-change-transform'
              : 'mt-12 snap-x snap-proximity scroll-px-4 overflow-x-auto pb-6 [scrollbar-width:thin] md:scroll-px-6 lg:scroll-px-10',
          )}
        >
          {gallery.items.map((item, i) => (
            <GalleryCard
              key={item.photo?.name ?? `${item.title}-${i}`}
              item={item}
              index={i}
              total={total}
              strip={strip}
              pinned={pinned}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
