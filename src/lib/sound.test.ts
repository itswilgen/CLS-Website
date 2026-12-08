import { describe, expect, it, vi } from 'vitest'
import { createSound, heroStingAt, MAX_LENGTH, MAX_PEAK, STINGS, type Sting } from './sound'

/** A pretend AudioContext that records what the sound engine asks it to do. */
function fakeContext() {
  const log = { gains: [] as number[], stops: [] as number[] }
  const param = () => {
    const p = {
      value: 0,
      setValueAtTime: (v: number) => (log.gains.push(v), p),
      linearRampToValueAtTime: (v: number) => (log.gains.push(v), p),
      exponentialRampToValueAtTime: (v: number) => (log.gains.push(v), p),
    }
    return p
  }
  const freq = () => ({ value: 0, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} })
  const node = () => ({ connect: (n: unknown) => n, disconnect: () => {} })
  const source = () => ({ ...node(), start: () => {}, stop: (t: number) => log.stops.push(t) })
  const ctx = {
    currentTime: 10,
    sampleRate: 8000,
    destination: node(),
    createGain: () => ({ ...node(), gain: param() }),
    createOscillator: () => ({ ...source(), type: 'sine', frequency: freq(), detune: freq() }),
    createBiquadFilter: () => ({ ...node(), type: 'lowpass', frequency: freq(), Q: freq() }),
    createBuffer: (_channels: number, length: number) => ({ getChannelData: () => new Float32Array(length) }),
    createBufferSource: () => ({ ...source(), buffer: null }),
    resume: vi.fn(async () => {}),
    suspend: vi.fn(async () => {}),
  }
  return { ctx: ctx as unknown as AudioContext, raw: ctx, log }
}

describe('sound (stings made in code, off by default)', () => {
  it('makes no AudioContext until the visitor turns sound on', () => {
    const make = vi.fn(() => fakeContext().ctx)
    const sound = createSound(make)
    sound.play('show')
    expect(make).not.toHaveBeenCalled()
    sound.setEnabled(true)
    expect(make).toHaveBeenCalledTimes(1)
  })

  it('plays a soft click to confirm when sound is turned on', () => {
    const { ctx, log } = fakeContext()
    createSound(() => ctx).setEnabled(true)
    expect(log.stops.length).toBeGreaterThan(0)
  })

  it('plays nothing while sound is off, and pauses the audio', () => {
    const { ctx, raw, log } = fakeContext()
    const sound = createSound(() => ctx)
    sound.setEnabled(true)
    sound.setEnabled(false)
    const before = log.stops.length
    sound.play('speakers')
    expect(log.stops.length).toBe(before)
    expect(raw.suspend).toHaveBeenCalled()
  })

  it.each(Object.keys(STINGS) as Sting[])('keeps the "%s" sting short and soft', (name) => {
    const { ctx, raw, log } = fakeContext()
    const sound = createSound(() => ctx)
    sound.setEnabled(true)
    raw.currentTime = 20 // later than the confirm click
    log.stops.length = 0
    log.gains.length = 0
    sound.play(name)
    expect(log.stops.length).toBeGreaterThan(0)
    expect(Math.max(...log.stops)).toBeLessThanOrEqual(20 + MAX_LENGTH)
    expect(Math.max(...log.gains)).toBeLessThanOrEqual(MAX_PEAK)
  })

  it('does not stack the same sting on top of itself', () => {
    const { ctx, raw, log } = fakeContext()
    const sound = createSound(() => ctx)
    sound.setEnabled(true)
    raw.currentTime = 20
    sound.play('cue')
    const once = log.stops.length
    sound.play('cue')
    expect(log.stops.length).toBe(once)
  })

  it('stays quiet without errors when the browser has no Web Audio', () => {
    const sound = createSound(() => null)
    expect(() => {
      sound.setEnabled(true)
      sound.play('show')
    }).not.toThrow()
  })
})

describe('heroStingAt (which hero cue sound to play while scrolling)', () => {
  it('plays a cue sound when the scroll moves forward past it', () => {
    expect(heroStingAt(0, 0.05)).toBe('truss')
    expect(heroStingAt(0.1, 0.2)).toBe('speakers')
    expect(heroStingAt(0.3, 0.4)).toBe('lights')
    expect(heroStingAt(0.55, 0.65)).toBe('show')
  })

  it('plays nothing when scrolling back up, or inside one cue', () => {
    expect(heroStingAt(0.4, 0.3)).toBeNull()
    expect(heroStingAt(0.2, 0.3)).toBeNull()
  })

  it('plays only the latest cue after a big jump', () => {
    expect(heroStingAt(0, 0.7)).toBe('show')
  })
})
