import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { gallery, type GalleryItem } from '../content/site'
import { Placeholder } from '../components/Placeholder'
import { cx } from '../lib/cx'
import { gsap, useGSAP } from '../lib/gsap'
import { media, motion } from '../lib/motion'
import { galleryDistance, photoMeta, photoSources } from '../lib/gallery'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { FxText } from '../components/TextFx'

/** Photo height on the pinned desktop strip (svh). Each photo keeps its own shape, so widths vary. */
const STRIP_HEIGHT = 50

const pad = (n: number) => String(n).padStart(2, '0')

type CardProps = { item: GalleryItem; index: number; total: number; pinned?: boolean }

/**
 * One event as a poster: the photo at its own shape, then the title, town and month,
 * a 01 / 12 counter and the photographer's credit. The text sits under the photo, so it
 * stays readable and never covers the photo or a credit printed on it.
 */
export function GalleryCard({ item, index, total, pinned = false }: CardProps) {
  const { photo } = item
  const aspect = photo ? photo.width / photo.height : 4 / 5
  const meta = photoMeta(item)
  return (
    <figure
      className={cx('shrink-0', !pinned && 'w-[85vw] max-w-xl snap-start sm:w-[60vw] lg:w-[40vw]')}
      style={pinned ? { width: `calc(${STRIP_HEIGHT}svh * ${aspect.toFixed(4)})` } : undefined}
    >
      {photo ? (
        <img
          {...photoSources(photo)}
          sizes={`(min-width: 768px) ${Math.round(STRIP_HEIGHT * aspect)}vh, 85vw`}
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
 * STORYBOARD 06. Desktop: the section pins and the posters slide sideways as you scroll down.
 * Phones and reduced motion: a native sideways swipe row.
 */
export function Gallery() {
  const reduced = usePrefersReducedMotion()
  const wide = useMediaQuery(media.desktop)
  const pinned = wide && !reduced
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
        className={cx('overflow-hidden', pinned ? 'flex h-svh flex-col justify-center gap-10 pt-16' : 'py-24 md:py-32')}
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
              : 'mt-12 snap-x snap-mandatory scroll-px-4 overflow-x-auto pb-6 [scrollbar-width:thin] md:scroll-px-6 lg:scroll-px-10',
          )}
        >
          {gallery.items.map((item, i) => (
            <GalleryCard key={item.photo?.name ?? `${item.title}-${i}`} item={item} index={i} total={total} pinned={pinned} />
          ))}
        </div>
      </div>
    </section>
  )
}
