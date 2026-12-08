import { media } from '../lib/motion'
import { useMediaQuery } from './useMediaQuery'

/** True when the visitor asked their device for less motion. */
export function usePrefersReducedMotion() {
  return useMediaQuery(media.reduced)
}
