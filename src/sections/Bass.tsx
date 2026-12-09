import { useRef } from 'react'
import { bass } from '../content/site'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { media } from '../lib/motion'
import { coneKick, soundRings, waveClip, waveDrawn } from '../lib/sectionMotion'
import { SpeakerArt, Waveform } from './SpeakerArt'
import { FxText } from '../components/TextFx'

/**
 * STORYBOARD 02. While the section crosses the screen the cone kicks on the beat
 * and sends sound rings out, and the sound waves draw across. All follow the scroll: stop scrolling and they rest.
 * Reduced motion: a still cone, no rings and the whole waves.
 */
export function Bass() {
  const section = useRef<HTMLElement>(null)
  const cone = useRef<SVGGElement>(null)
  const rings = useRef<SVGGElement>(null)
  const wave = useRef<SVGSVGElement>(null)

  useGSAP(
    () => {
      const ringEls = Array.from(rings.current?.children ?? []) as SVGElement[]
      const lines = Array.from(wave.current?.querySelectorAll<SVGElement>('[data-wave]') ?? [])
      // the waves draw while you can see them: from when they come up the screen until they reach the middle
      const drawWaves = (p: number) =>
        lines.forEach((el) => (el.style.clipPath = waveClip(waveDrawn(p, Number(el.dataset.wave)))))
      const paint = (p: number, still = false) => {
        if (cone.current) cone.current.style.transform = `scale(${coneKick(p)})`
        soundRings(p).forEach((ring, i) => {
          const el = ringEls[i]
          if (!el) return
          el.style.transform = `scale(${ring.scale})`
          el.style.opacity = still ? '0' : String(ring.opacity)
        })
      }
      const mm = gsap.matchMedia()
      mm.add(media.motionOk, () => {
        const trigger = ScrollTrigger.create({
          trigger: section.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => paint(self.progress),
        })
        const waves = ScrollTrigger.create({
          trigger: wave.current,
          start: 'top 95%',
          end: 'top 45%',
          onUpdate: (self) => drawWaves(self.progress),
        })
        paint(trigger.progress)
        drawWaves(waves.progress)
        return () => {
          paint(1, true)
          drawWaves(1)
        }
      })
      return () => mm.revert()
    },
    { scope: section },
  )

  return (
    <section ref={section} id="sound" aria-labelledby="sound-title" className="overflow-clip border-t border-line">
      <div className="mx-auto grid max-w-360 gap-16 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-10">
        <figure className="lg:col-span-6">
          <SpeakerArt coneRef={cone} ringsRef={rings} className="mx-auto w-full max-w-120" />
          {/* TODO(content): the speaker video (docs/VIDEO_PROMPTS.md, #1) replaces this drawing when it arrives */}
        </figure>

        <div className="lg:col-span-5 lg:col-start-8">
          <FxText effect="led" className="type-label mb-4 text-xs text-ash">{bass.eyebrow}</FxText>
          <FxText as="h2" effect="flicker" id="sound-title" className="type-display text-4xl md:text-5xl">
            {bass.title}
          </FxText>
          <FxText effect="words" className="mt-8 max-w-[46ch] text-lg text-ash">
            {bass.body}
          </FxText>

          <ol className="mt-12 border-t border-line">
            {bass.facts.map((fact, i) => (
              <li key={fact.title} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-5">
                <span className="type-label text-xs text-signal-bright tabular-nums">0{i + 1}</span>
                <div>
                  <p className="type-label text-sm">{fact.title}</p>
                  <FxText effect="lines" className="mt-1 text-base text-ash">
                    {fact.text}
                  </FxText>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Waveform waveRef={wave} className="h-20 w-full" />
    </section>
  )
}
