import { useState } from 'react'
import StageScene from '../three/StageScene'
import { createShowClock } from '../three/showClock'
import { createProgress } from '../three/stageTimeline'
import { peopleStatus } from '../three/peopleStatus'

/**
 * Dev tool (/hero-still, dev server only): renders the finished show and saves it as
 * public/stills/hero-wide.webp or hero-compact.webp, the picture shown to visitors who
 * turn off motion or whose phone cannot run 3D. Run it again whenever the stage changes.
 */
const SIZES = {
  wide: { w: 1920, h: 1080, fixtures: 7 }, // drawn at 2x, saved at 1920 x 1080 CSS px
  compact: { w: 430, h: 932, fixtures: 5 }, // a tall phone, drawn at 2x
} as const
type Size = keyof typeof SIZES

// the moment of the show to freeze: beams spread, colours mid-change
const SHOW_TIME = 7.4
const QUALITY = 0.8

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function HeroStill() {
  const [size] = useState<Size>(() => (new URLSearchParams(location.search).get('layout') === 'compact' ? 'compact' : 'wide'))
  const [progress] = useState(() => createProgress(1))
  const [clock] = useState(() => {
    const c = createShowClock(true)
    c.time = SHOW_TIME
    return c
  })
  const [log, setLog] = useState('Waiting for the 3D people to load…')
  const { w, h, fixtures } = SIZES[size]

  const save = async () => {
    for (let i = 0; !peopleStatus.ready && i < 120; i++) await wait(250)
    if (!peopleStatus.ready) return setLog('The people did not load. Check public/people/.')
    await wait(800) // a few frames with the people in place
    const canvas = document.querySelector<HTMLCanvasElement>('[data-still] canvas')
    const blob = await new Promise<Blob | null>((r) => canvas?.toBlob(r, 'image/webp', QUALITY))
    if (!blob) return setLog('Could not read the picture.')
    const res = await fetch(`/__dev/save-still?name=hero-${size}.webp`, { method: 'POST', body: blob })
    setLog(await res.text())
  }

  return (
    <main className="p-6 text-bone">
      <p className="mb-4 font-mono text-sm text-ash">
        /hero-still?layout={size} ·{' '}
        <button type="button" onClick={save} className="cursor-pointer underline">
          Save picture
        </button>{' '}
        · <span aria-live="polite">{log}</span>
      </p>
      <div data-still style={{ width: w, height: h }}>
        <StageScene progress={progress} clock={clock} fixtures={fixtures} compact={size === 'compact'} capture />
      </div>
    </main>
  )
}
