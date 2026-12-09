import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Gallery, GalleryCard } from './Gallery'
import { gallery, type GalleryItem } from '../content/site'
import { GALLERY_STRIP, galleryDistance, photoMeta, photoSources, photoSrc, photoWidths, posterWidth } from '../lib/gallery'

const photo = {
  name: 'pageant-night-pink',
  alt: 'Pageant stage washed in pink, with white beams',
  width: 2905,
  height: 1443,
  widths: [640, 1024, 1600, 2048],
}

describe('06 Events gallery', () => {
  afterEach(() => vi.restoreAllMocks())

  it('shows every event as a numbered poster', () => {
    render(<Gallery />)
    expect(screen.getAllByRole('figure')).toHaveLength(gallery.items.length)
    const total = String(gallery.items.length).padStart(2, '0')
    expect(screen.getByText(`01 / ${total}`)).toBeInTheDocument()
  })

  it('shows a real photo at its own shape, small and lazy, with alt text', () => {
    render(<GalleryCard item={{ title: 'Pageant night', photo }} index={0} total={12} />)
    const img = screen.getByRole('img', { name: photo.alt })
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
    expect(img).toHaveAttribute('width', '2905')
    expect(img).toHaveAttribute('height', '1443')
    for (const w of photo.widths) expect(img.getAttribute('srcset')).toContain(`/events/pageant-night-pink-${w}.webp ${w}w`)
  })

  it('puts the poster text under the photo: title, then town and month when known', () => {
    render(<GalleryCard item={{ title: 'Wedding reception', place: 'Bindoy', photo: { ...photo, month: 'June 2026' } }} index={5} total={12} />)
    expect(screen.getByText('Wedding reception')).toBeInTheDocument()
    expect(screen.getByText('Bindoy · June 2026')).toBeInTheDocument()
    expect(screen.getByText('06 / 12')).toBeInTheDocument()
  })

  it("credits the photographer when the photo is someone else's work", () => {
    render(<GalleryCard item={{ title: 'Coronation night', photo: { ...photo, credit: 'FDS' } }} index={1} total={12} />)
    expect(screen.getByText('Photo: FDS')).toBeInTheDocument()
  })

  it('keeps an honest "photo coming soon" frame for an event without a photo', () => {
    render(<GalleryCard item={{ title: 'Debut' }} index={0} total={1} />)
    expect(screen.getByRole('img', { name: 'Photo coming soon: Debut' })).toBeInTheDocument()
  })

  it('on a phone with motion on: pins and slides sideways like desktop (no swipe row with gaps)', () => {
    const real = window.matchMedia
    // a phone: not desktop width, motion allowed
    vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ ...real(q), matches: q.includes('no-preference') }))
    render(<Gallery />)
    const row = screen.getByRole('region', { name: /Event photos/ })
    expect(row).not.toHaveClass('overflow-x-auto')
    expect(row).toHaveClass('w-max')
    expect(screen.getByText('Scroll')).toBeInTheDocument()
    // every poster gets the phone strip height (same height, width from the photo's shape)
    // (jsdom simplifies calc(), so compare with the same value run through the same style parser)
    const normal = (w: string) => Object.assign(document.createElement('div').style, { width: w }).width
    screen.getAllByRole('figure').forEach((fig, i) => {
      const p = gallery.items[i].photo
      const aspect = p ? p.width / p.height : 4 / 5
      expect(fig.style.width).toBe(normal(posterWidth(aspect, GALLERY_STRIP.phone)))
    })
  })

  it('keeps the native swipe row with reduced motion (nothing pinned)', () => {
    const real = window.matchMedia
    vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ ...real(q), matches: q.includes('reduce') }))
    render(<Gallery />)
    const row = screen.getByRole('region', { name: /Event photos/ })
    expect(row).toHaveClass('overflow-x-auto')
    // same height posters here too (no gaps under wide photos); a wide one can be swiped through, so snapping is loose
    expect(row).toHaveClass('snap-proximity')
    const normal = (w: string) => Object.assign(document.createElement('div').style, { width: w }).width
    const p = gallery.items[0].photo
    expect(screen.getAllByRole('figure')[0].style.width).toBe(normal(posterWidth(p ? p.width / p.height : 0.8, GALLERY_STRIP.phone)))
  })
})

describe('gallery photos on disk', () => {
  const withPhotos = gallery.items.filter((i): i is GalleryItem & { photo: NonNullable<GalleryItem['photo']> } => !!i.photo)

  it('uses real CLS photos for the gallery', () => {
    expect(withPhotos.length).toBeGreaterThanOrEqual(10)
  })

  it.each(withPhotos.map((i) => [i.photo.name, i.photo] as const))('has every size of %s, and good alt text', (_name, p) => {
    expect(p.alt.length).toBeGreaterThan(15)
    expect([...p.widths].sort((a, b) => a - b)).toEqual(p.widths)
    expect(Math.max(...p.widths)).toBeLessThanOrEqual(p.width)
    for (const w of p.widths) expect(existsSync(join(process.cwd(), 'public', photoSrc(p.name, w)))).toBe(true)
  })
})

describe('gallery helpers', () => {
  it('writes the small line as town · month, leaving out what is not known yet', () => {
    expect(photoMeta({ title: 'Concert', place: 'Bais City', photo: { ...photo, month: 'June 2026' } })).toBe('Bais City · June 2026')
    expect(photoMeta({ title: 'Concert' })).toBe('')
  })

  it('serves the 1024 size by default and lists every size for the browser to choose', () => {
    expect(photoSources(photo)).toEqual({
      src: '/events/pageant-night-pink-1024.webp',
      srcSet:
        '/events/pageant-night-pink-640.webp 640w, /events/pageant-night-pink-1024.webp 1024w, /events/pageant-night-pink-1600.webp 1600w, /events/pageant-night-pink-2048.webp 2048w',
    })
    expect(photoSources({ ...photo, widths: [640, 960] }).src).toBe('/events/pageant-night-pink-960.webp')
  })

  it('makes the standard sizes, never wider than the original photo', () => {
    expect(photoWidths(2905)).toEqual([640, 1024, 1600, 2048])
    expect(photoWidths(1500)).toEqual([640, 1024, 1500])
    expect(photoWidths(960)).toEqual([640, 960])
    expect(photoWidths(600)).toEqual([600])
  })

  it('sizes a poster by the strip height and its own shape (never cropped)', () => {
    expect(posterWidth(2, 50)).toBe('calc(50svh * 2.0000)')
    expect(posterWidth(0.8, 44)).toBe('calc(44svh * 0.8000)')
  })

  it('moves the row sideways just far enough to show the last photo', () => {
    expect(galleryDistance(3200, 1440)).toBe(1760)
    expect(galleryDistance(900, 1440)).toBe(0)
  })
})
