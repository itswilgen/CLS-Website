import { useRef } from 'react'
import { bass } from '../content/site'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { media } from '../lib/motion'
import { coneKick, waveDrawn } from '../lib/sectionMotion'
import { SpeakerArt, Waveform } from './SpeakerArt'

/**
 * STORYBOARD 02. While the section crosses the screen the cone kicks on the beat
 * and the sound wave draws across. Both follow the scroll: stop scrolling and they rest.
 * Reduced motion: a still cone and the whole wave.
 */
export function Bass() {
  const section = useRef<HTMLElement>(null)
  const cone = useRef<SVGGElement>(null)
  const wave = useRef<SVGPolylineElement>(null)

  useGSAP(
    () => {
      const paint = (p: number) => {
        if (cone.current) cone.current.style.transform = `scale(${coneKick(p)})`
        if (wave.current) wave.current.style.strokeDashoffset = String(1 - waveDrawn(p))
      }
      const mm = gsap.matchMedia()
      mm.add(media.motionOk, () => {
        const trigger = ScrollTrigger.create({
          trigger: section.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => paint(self.progress),
        })
        paint(trigger.progress)
        return () => paint(1)
      })
      return () => mm.revert()
    },
    { scope: section },
  )

  return (
    <section ref={section} id="sound" aria-labelledby="sound-title" className="border-t border-line">
      <div className="mx-auto grid max-w-360 gap-16 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-10">
        <figure className="lg:col-span-6">
          <SpeakerArt coneRef={cone} className="mx-auto w-full max-w-120" />
          <figcaption className="mt-6 text-xs text-ash">Speaker video coming soon (docs/VIDEO_PROMPTS.md, #1).</figcaption>
        </figure>

        <div className="lg:col-span-5 lg:col-start-8">
          <p className="type-label mb-4 text-xs text-ash">{bass.eyebrow}</p>
          <h2 id="sound-title" className="type-display text-4xl md:text-5xl">
            {bass.title}
          </h2>
          <p className="mt-8 max-w-[46ch] text-lg text-ash">{bass.body}</p>

          <ol className="mt-12 border-t border-line">
            {bass.facts.map((fact, i) => (
              <li key={fact.title} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-5">
                <span className="type-label text-xs text-signal-bright tabular-nums">0{i + 1}</span>
                <div>
                  <p className="type-label text-sm">{fact.title}</p>
                  <p className="mt-1 text-base text-ash">{fact.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Waveform lineRef={wave} className="h-20 w-full" />
    </section>
  )
}
