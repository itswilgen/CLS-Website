import { useSyncExternalStore } from 'react'
import { media } from '../lib/motion'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(media.reduced)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const getSnapshot = () => window.matchMedia(media.reduced).matches
const getServerSnapshot = () => false

/** True when the visitor asked their device for less motion. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
