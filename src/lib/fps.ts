/**
 * Frame-rate numbers for the ?fps speed meter (Phase 4 batch D, the Android test: 45 fps or more).
 * `avg` over the whole run, and `low`: the slowest full second, so one choppy moment is not hidden by the average.
 * Takes the frame times as runs: a new run starts each time the page comes back on screen, so time with the
 * screen locked or another app open is not counted (it showed as "low 0" in the first phone test, 2026-12-09).
 */
export function fpsStats(input: number[] | number[][]) {
  const runs = (Array.isArray(input[0]) ? (input as number[][]) : [input as number[]]).filter((r) => r.length >= 2)
  let intervals = 0
  let span = 0
  let low: number | null = null
  for (const times of runs) {
    const first = times[0]
    const runSpan = times[times.length - 1] - first
    intervals += times.length - 1
    span += runSpan
    for (let w = 0; w < Math.floor(runSpan / 1000); w++) {
      const from = first + w * 1000
      const count = times.filter((t) => t >= from && t < from + 1000).length
      low = low === null ? count : Math.min(low, count)
    }
  }
  if (!span) return { avg: 0, low: null as number | null, seconds: 0 }
  return { avg: Math.round((intervals * 1000) / span), low, seconds: Math.round(span / 1000) }
}
