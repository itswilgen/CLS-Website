/**
 * Frame-rate numbers for the ?fps speed meter (Phase 4 batch D, the Android test: 45 fps or more).
 * `avg` over the whole run, and `low`: the slowest full second, so one choppy moment is not hidden by the average.
 */
export function fpsStats(times: number[]) {
  if (times.length < 2) return { avg: 0, low: null as number | null, seconds: 0 }
  const first = times[0]
  const span = times[times.length - 1] - first
  const avg = Math.round(((times.length - 1) * 1000) / span)
  let low: number | null = null
  for (let w = 0; w < Math.floor(span / 1000); w++) {
    const from = first + w * 1000
    const count = times.filter((t) => t >= from && t < from + 1000).length
    low = low === null ? count : Math.min(low, count)
  }
  return { avg, low, seconds: Math.round(span / 1000) }
}
