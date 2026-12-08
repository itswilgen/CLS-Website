import type { ComponentProps } from 'react'
import { business } from '../content/site'
import { cx } from '../lib/cx'

type LogoProps = Omit<ComponentProps<'img'>, 'src' | 'alt'> & {
  /** Use when a nearby label already names CLS (for example a link with aria-label). */
  decorative?: boolean
}

/**
 * The official CLS logo (public/brand/cls-logo.svg, redrawn from CLS's file).
 * Never recolour, stretch or redraw it in code.
 */
export function Logo({ decorative = false, className, ...rest }: LogoProps) {
  return (
    <img
      {...rest}
      src="/brand/cls-logo.svg"
      alt={decorative ? '' : business.name}
      width={64}
      height={64}
      draggable={false}
      className={cx('aspect-square select-none', className)}
    />
  )
}
