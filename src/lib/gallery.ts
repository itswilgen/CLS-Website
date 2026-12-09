import type { GalleryItem, GalleryPhoto } from '../content/site'

/** Widths (px) each event photo is saved at, never wider than the original. */
export const PHOTO_WIDTHS = [640, 1024, 1600, 2048] as const

/** The sizes to make from an original this wide: the standard steps, plus the original when it is smaller. */
export function photoWidths(originalWidth: number) {
  const widths: number[] = PHOTO_WIDTHS.filter((w) => w <= originalWidth)
  if (originalWidth < 2048 && !widths.includes(originalWidth)) widths.push(originalWidth)
  return widths
}

export const photoSrc = (name: string, width: number) => `/events/${name}-${width}.webp`

/** src and srcset for one photo: the browser picks the smallest size that looks sharp. */
export function photoSources(photo: Pick<GalleryPhoto, 'name' | 'widths'>) {
  const fallback = photo.widths.includes(1024) ? 1024 : photo.widths[photo.widths.length - 1]
  return {
    src: photoSrc(photo.name, fallback),
    srcSet: photo.widths.map((w) => `${photoSrc(photo.name, w)} ${w}w`).join(', '),
  }
}

/** The small line under the poster title: town · month and year, leaving out what is not known yet. */
export function photoMeta(item: GalleryItem) {
  return [item.place, item.photo?.month].filter(Boolean).join(' · ')
}

/** How far (px) the pinned row slides so its last photo reaches the right edge. */
export function galleryDistance(rowWidth: number, viewportWidth: number) {
  return Math.max(0, Math.round(rowWidth - viewportWidth))
}

/** Photo height in the gallery strip (svh): every poster the same height, its width from the photo's own shape. */
export const GALLERY_STRIP = { wide: 50, phone: 44 } as const

/** A poster's width: the strip height times the photo's own shape. Never cropped, so a credit on the photo stays in. */
export function posterWidth(aspect: number, stripSvh: number) {
  return `calc(${stripSvh}svh * ${aspect.toFixed(4)})`
}
