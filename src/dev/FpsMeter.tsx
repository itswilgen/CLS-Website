import { useEffect, useRef, useState } from 'react'
import { fpsStats } from '../lib/fps'

/**
 * Speed meter for the phone test: open the site with ?fps at the end of the address.
 * It loads only then (visitors never download it). Scroll through the page, then read the numbers:
 * "now" is the last second, "avg" the whole run, "low" the slowest full second. Goal: low 45 or more.
 * Time with the screen locked or another app open is left out.
 */
export function FpsMeter() {
  // runs of frame times; a new run starts when the page comes back on screen (hidden time never counts)
  const runs = useRef<number[][]>([[]])
  const [shown, setShown] = useState({ now: 0, avg: 0, low: null as number | null, seconds: 0 })

  useEffect(() => {
    let frame = requestAnimationFrame(function tick(t) {
      const all = runs.current
      all[all.length - 1].push(t)
      // keep the last ~6000 frames (about 100 s)
      if (all.reduce((n, r) => n + r.length, 0) > 6000) {
        all[0].shift()
        if (!all[0].length && all.length > 1) all.shift()
      }
      frame = requestAnimationFrame(tick)
    })
    const onVisibility = () => {
      if (!document.hidden) runs.current.push([])
    }
    document.addEventListener('visibilitychange', onVisibility)
    const timer = window.setInterval(() => {
      const current = runs.current[runs.current.length - 1]
      const last = current[current.length - 1] ?? 0
      const now = current.filter((t) => t > last - 1000).length
      setShown({ now, ...fpsStats(runs.current) })
    }, 500)
    return () => {
      cancelAnimationFrame(frame)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const bad = shown.low !== null && shown.low < 45
  return (
    <div className="fixed bottom-3 left-3 z-70 flex items-center gap-3 border border-line bg-ink-950/90 px-3 py-2 text-xs text-bone tabular-nums">
      <span>
        now {shown.now} · avg {shown.avg} · low{' '}
        <span className={bad ? 'text-signal-bright' : undefined}>{shown.low ?? '…'}</span> · {shown.seconds}s
      </span>
      <button type="button" className="cursor-pointer underline" onClick={() => (runs.current = [[]])}>
        Reset
      </button>
    </div>
  )
}
