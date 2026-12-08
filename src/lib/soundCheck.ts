/**
 * Timing for the sound-check preloader (STORYBOARD 00), as plain numbers so it is easy to test.
 * The fader follows the real loading but always reaches the top on time:
 * the whole screen is gone within 2.5 seconds.
 */
export const SOUND_CHECK = {
  /** seconds: the fader is at the top by now, loaded or not */
  fader: 1.8,
  /** seconds: the quickest the fader may rise, so a cached visit still shows the slide */
  fastest: 0.9,
  /** seconds: two strobe flashes of the logo */
  flash: 0.45,
  /** seconds: the screen fades away to the page */
  fade: 0.25,
} as const

/** Session flag: the sound check plays once per visit. */
export const SOUND_CHECK_KEY = 'cls-sound-check'

/** Longest the screen can last, in seconds. */
export const soundCheckTotal = () => SOUND_CHECK.fader + SOUND_CHECK.flash + SOUND_CHECK.fade

/** Fader position 0..1 at `t` seconds, given how much has really loaded (0..1). */
export function faderLevel(loaded: number, t: number) {
  const onTime = t / SOUND_CHECK.fader
  const realButVisible = Math.min(loaded, t / SOUND_CHECK.fastest)
  return Math.min(1, Math.max(onTime, realButVisible))
}

/**
 * Is the logo lit `s` seconds after the fader reached the top?
 * Two quick flashes (under 3 a second, WCAG 2.3.1), and the second one stays on.
 */
export function logoLit(s: number) {
  return (s >= 0 && s < 0.08) || s >= 0.18
}

export function shouldSoundCheck(storage: Pick<Storage, 'getItem'> | null) {
  try {
    return storage?.getItem(SOUND_CHECK_KEY) !== '1'
  } catch {
    return true // storage blocked: play it, it is short
  }
}

/** Reports the share of files settled (loaded or failed) after each one. */
export async function trackLoading(files: Promise<unknown>[], onProgress: (share: number) => void) {
  let settled = 0
  await Promise.all(
    files.map((f) =>
      f.then(
        () => undefined,
        () => undefined,
      ).then(() => {
        settled++
        onProgress(settled / files.length)
      }),
    ),
  )
}
