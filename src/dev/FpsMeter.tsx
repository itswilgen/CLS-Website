import { useEffect, useRef, useState } from 'react'
import { fpsStats } from '../lib/fps'

/**
 * Speed meter for the phone test: open the site with ?fps at the end of the address.
 * It loads only then (visitors never download it). Scroll through the page, then read the numbers:
 * "now" is the last second, "avg" the whole run, "low" the slowest full second. Goal: low 45 or more.
 */
export function FpsMeter() {
  const times = useRef<number[]>([])
  const [shown, setShown] = useState({ now: 0, avg: 0, low: null as number | null, seconds: 0 })

  useEffect(() => {
    let frame = requestAnimationFrame(function tick(t) {
      times.current.push(t)
      if (times.current.length > 6000) times.current.shift() // the last ~100 s is enough
      frame = requestAnimationFrame(tick)
    })
    const timer = window.setInterval(() => {
      const all = times.current
      const last = all[all.length - 1] ?? 0
      const now = all.filter((t) => t > last - 1000).length
      setShown({ now, ...fpsStats(all) })
    }, 500)
    return () => {
      cancelAnimationFrame(frame)
      window.clearInterval(timer)
    }
  }, [])

  const bad = shown.low !== null && shown.low < 45
  return (
    <div className="fixed bottom-3 left-3 z-70 flex items-center gap-3 border border-line bg-ink-950/90 px-3 py-2 text-xs text-bone tabular-nums">
      <span>
        now {shown.now} · avg {shown.avg} · low{' '}
        <span className={bad ? 'text-signal-bright' : undefined}>{shown.low ?? '…'}</span> · {shown.seconds}s
      </span>
      <button type="button" className="cursor-pointer underline" onClick={() => (times.current = [])}>
        Reset
      </button>
    </div>
  )
}
