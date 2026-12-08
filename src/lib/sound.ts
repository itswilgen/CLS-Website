import { CUES } from '../three/stageTimeline'

/**
 * Short stings made in code with Web Audio (0 KB of sound files).
 * Off by default. Nothing plays until the visitor turns on the Sound button in the header,
 * and the AudioContext is only made at that click (browsers allow audio only after a click).
 * These are simple synth sounds, not studio recordings. Real recorded sounds can replace a
 * recipe later (licensed files only).
 */

/** The loudest any single sound may get (0..1), and the longest it may ring (s). */
export const MAX_PEAK = 0.35
export const MAX_LENGTH = 1.2
/** The same sting does not restart within this time (s). */
const GAP = 0.3

type Out = { ctx: AudioContext; at: number; out: AudioNode; noise: () => AudioBuffer }

/** A gain envelope: silent → peak (attack) → silent (decay). */
function envelope({ ctx, at, out }: Out, peak: number, attack: number, decay: number) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.linearRampToValueAtTime(peak, at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay)
  g.connect(out)
  return g
}

function tone(o: Out, type: OscillatorType, from: number, to: number, length: number, into: AudioNode) {
  const osc = o.ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, o.at)
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, o.at + length)
  osc.connect(into)
  osc.start(o.at)
  osc.stop(o.at + length)
}

function hiss(o: Out, filter: BiquadFilterType, freq: number, length: number, into: AudioNode) {
  const src = o.ctx.createBufferSource()
  src.buffer = o.noise()
  const f = o.ctx.createBiquadFilter()
  f.type = filter
  f.frequency.setValueAtTime(freq, o.at)
  src.connect(f)
  f.connect(into)
  src.start(o.at)
  src.stop(o.at + length)
}

export const STINGS = {
  /** Sound turned on: a soft tick. */
  click: (o: Out) => hiss(o, 'highpass', 2500, 0.03, envelope(o, 0.12, 0.002, 0.025)),
  /** Truss goes up: a short metal clank. */
  truss: (o: Out) => {
    const ring = envelope(o, 0.14, 0.003, 0.4)
    tone(o, 'triangle', 430, 430, 0.45, ring)
    tone(o, 'triangle', 1160, 1160, 0.45, ring)
    hiss(o, 'bandpass', 3200, 0.06, envelope(o, 0.18, 0.002, 0.05))
  },
  /** Speakers: one deep bass thump. */
  speakers: (o: Out) => tone(o, 'sine', 115, 38, 0.55, envelope(o, 0.32, 0.005, 0.5)),
  /** Lights: a relay click, then a hum that brightens. */
  lights: (o: Out) => {
    hiss(o, 'highpass', 1800, 0.02, envelope(o, 0.16, 0.001, 0.02))
    const sweep = o.ctx.createBiquadFilter()
    sweep.type = 'lowpass'
    sweep.frequency.setValueAtTime(260, o.at)
    sweep.frequency.exponentialRampToValueAtTime(2600, o.at + 0.7)
    sweep.connect(envelope(o, 0.11, 0.25, 0.6))
    tone(o, 'sawtooth', 110, 110, 0.9, sweep)
    tone(o, 'sawtooth', 165, 165, 0.9, sweep)
  },
  /** Showtime: a bright chord stab. */
  show: (o: Out) => {
    const f = o.ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(2800, o.at)
    f.connect(envelope(o, 0.16, 0.01, 0.95))
    for (const hz of [261.6, 329.6, 392, 523.3]) tone(o, 'sawtooth', hz, hz, 1.0, f)
  },
  /** Lighting cue between sections: a low "kachunk" like a big breaker switching. */
  cue: (o: Out) => {
    hiss(o, 'lowpass', 900, 0.05, envelope(o, 0.22, 0.002, 0.05))
    tone(o, 'sine', 90, 55, 0.3, envelope(o, 0.26, 0.004, 0.26))
  },
} as const

export type Sting = keyof typeof STINGS

const browserContext = (): AudioContext | null => {
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  return Ctor ? new Ctor() : null
}

export function createSound(makeContext: () => AudioContext | null = browserContext) {
  let enabled = false
  let ctx: AudioContext | null | undefined // undefined: not made yet
  let out: AudioNode | null = null
  let noiseBuffer: AudioBuffer | null = null
  const lastPlayed = new Map<Sting, number>()

  const noise = () => {
    if (noiseBuffer || !ctx) return noiseBuffer as AudioBuffer
    noiseBuffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.5), ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    return noiseBuffer
  }

  const play = (name: Sting) => {
    if (!enabled || !ctx || !out) return
    const at = ctx.currentTime
    const last = lastPlayed.get(name)
    if (last !== undefined && at - last < GAP) return
    lastPlayed.set(name, at)
    STINGS[name]({ ctx, at, out, noise })
  }

  return {
    get enabled() {
      return enabled
    },
    /** Call from the Sound button's click, so the browser lets the audio start. */
    setEnabled(on: boolean) {
      enabled = on
      if (on) {
        if (ctx === undefined) {
          ctx = makeContext()
          if (ctx) {
            const master = ctx.createGain()
            master.gain.setValueAtTime(0.9, ctx.currentTime)
            master.connect(ctx.destination)
            out = master
          }
        }
        void ctx?.resume()
        play('click')
      } else {
        void ctx?.suspend()
      }
    },
    play,
  }
}

/** The one sound engine for the page. */
export const sound = createSound()

/** Hero scroll points where a sting plays (STORYBOARD 01 cues). */
const HERO_MARKS: Array<{ at: number; sting: Sting }> = [
  { at: 0.03, sting: 'truss' },
  { at: CUES[1].start, sting: 'speakers' },
  { at: CUES[2].start, sting: 'lights' },
  { at: CUES[3].start, sting: 'show' },
]

/** The hero sting to play when the scroll moves from `from` to `to` (forward only; the latest one after a jump). */
export function heroStingAt(from: number, to: number): Sting | null {
  if (to <= from) return null
  let hit: Sting | null = null
  for (const mark of HERO_MARKS) if (from < mark.at && mark.at <= to) hit = mark.sting
  return hit
}
