import { useRef, type ElementType } from 'react'
import { gsap, SplitText, useGSAP } from '../lib/gsap'
import { media } from '../lib/motion'
import { FX, flickerDelays, scrambleText } from '../lib/textFx'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { cx } from '../lib/cx'

/**
 * Text effects (Phase 4 extras). Quieter than the 3D hero, each plays once:
 * - flicker: a headline flickers on letter by letter, like a stage light warming up
 * - lines:   lines rise into place from behind a mask
 * - words:   words go from gray to white as you scroll past (follows the scroll); always readable (AA)
 * - led:     a small label flicks through LED glyphs and settles, left to right
 * - rise:    a poster title rises letter by letter when its poster reaches the middle of the screen
 */
export type TextEffect = 'flicker' | 'lines' | 'words' | 'led' | 'rise'

type Props = { as?: ElementType; effect: TextEffect; children: string; className?: string; id?: string }

/** Calls play once the element is on screen (or the middle band of it, for 'rise'). */
function onceInView(el: Element, play: () => void, rootMargin = '0px 0px -12% 0px') {
  if (typeof IntersectionObserver === 'undefined') {
    play()
    return () => {}
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect()
        play()
      }
    },
    { rootMargin },
  )
  io.observe(el)
  return () => io.disconnect()
}

/** How far ahead of the screen an effect gets ready: one screen height above and below. */
const NEAR = '100% 0px 100% 0px'

/** Wait for the web fonts, so lines break where they will really break. */
const fontsReady = () => (document.fonts?.ready ?? Promise.resolve()).then(() => undefined)

function run(effect: TextEffect, el: HTMLElement): () => void {
  switch (effect) {
    case 'flicker': {
      const split = SplitText.create(el, { type: 'words,chars', aria: 'none' })
      const delays = flickerDelays(split.chars.length)
      gsap.set(split.chars, { opacity: 0 })
      const tl = gsap.timeline({ paused: true, onComplete: () => split.revert() })
      split.chars.forEach((ch, i) =>
        tl.to(ch, { keyframes: { opacity: [0, 0.85, 0.15, 0.7, 0.3, 1] }, duration: FX.flickerDuration, ease: 'none' }, delays[i]),
      )
      const stop = onceInView(el, () => tl.play())
      return () => {
        stop()
        tl.kill()
        split.revert()
      }
    }
    case 'lines': {
      let split: SplitText | undefined
      let tween: gsap.core.Tween | undefined
      let stop = () => {}
      let alive = true
      gsap.set(el, { autoAlpha: 0 })
      fontsReady().then(() => {
        if (!alive) return
        split = SplitText.create(el, { type: 'lines', mask: 'lines', aria: 'none' })
        gsap.set(split.lines, { yPercent: 100 })
        gsap.set(el, { autoAlpha: 1 })
        tween = gsap.to(split.lines, {
          yPercent: 0,
          duration: FX.lineDuration,
          stagger: FX.lineStagger,
          ease: 'power3.out',
          paused: true,
          onComplete: () => split?.revert(),
        })
        stop = onceInView(el, () => tween?.play())
      })
      return () => {
        alive = false
        stop()
        tween?.kill()
        split?.revert()
        gsap.set(el, { clearProps: 'opacity,visibility' })
      }
    }
    case 'words': {
      const split = SplitText.create(el, { type: 'words', aria: 'none' })
      const theme = getComputedStyle(document.documentElement)
      const color = (name: string) => theme.getPropertyValue(`--color-${name}`).trim()
      const tween = gsap.fromTo(
        split.words,
        { color: color(FX.wordFrom) },
        {
          color: color(FX.wordTo),
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 45%', scrub: true },
        },
      )
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
        split.revert()
      }
    }
    case 'led': {
      const text = el.textContent ?? ''
      const state = { p: 0 }
      const tween = gsap.to(state, {
        p: 1,
        duration: FX.ledDuration,
        ease: 'none',
        paused: true,
        onStart: () => {
          el.style.minWidth = `${el.offsetWidth}px`
        },
        onUpdate: () => {
          el.textContent = scrambleText(text, state.p, Math.random)
        },
        onComplete: () => {
          el.textContent = text
          el.style.minWidth = ''
        },
      })
      const stop = onceInView(el, () => tween.play())
      return () => {
        stop()
        tween.kill()
        el.textContent = text
        el.style.minWidth = ''
      }
    }
    case 'rise': {
      const split = SplitText.create(el, { type: 'words,chars', mask: 'words', aria: 'none' })
      gsap.set(split.chars, { yPercent: 110 })
      const tween = gsap.to(split.chars, {
        yPercent: 0,
        duration: FX.charDuration,
        stagger: FX.charStagger,
        ease: 'power3.out',
        paused: true,
        onComplete: () => split.revert(),
      })
      // when the whole poster reaches the middle band of the screen (also true for the first and last poster),
      // in the pinned strip and in the phone swipe row
      const stop = onceInView(el.closest('figure') ?? el, () => tween.play(), '0px -20% 0px -20%')
      return () => {
        stop()
        tween.kill()
        split.revert()
      }
    }
  }
}

/**
 * Text with one effect. Screen readers always get the plain text once (a hidden copy is the one that moves).
 * With reduced motion it is plain text, with nothing split or hidden.
 */
export function FxText({ as: Tag = 'p', effect, children, className, id }: Props) {
  const motionOk = useMediaQuery(media.motionOk)
  const visual = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = visual.current
      if (!motionOk || !el) return
      // Splitting text is the costly part, so it waits until the text is a screen away (a phone does not
      // split every headline on the page at load). Until then it is the plain text, so nothing can look broken.
      let undo: (() => void) | undefined
      const stop = onceInView(el.parentElement ?? el, () => (undo = run(effect, el)), NEAR)
      return () => {
        stop()
        undo?.()
      }
    },
    { dependencies: [motionOk, effect, children], revertOnUpdate: true },
  )

  if (!motionOk) {
    return (
      <Tag id={id} className={className}>
        {children}
      </Tag>
    )
  }
  return (
    // relative: keeps the screen-reader copy (absolute) inside this element, so it can never widen a swipe row or the page
    <Tag id={id} className={cx('relative', className)}>
      <span className="sr-only">{children}</span>
      {/* keyed by the text: if it ever changes, React swaps the whole span instead of touching split letters */}
      <span key={children} ref={visual} aria-hidden="true" className={effect === 'led' ? 'inline-block' : 'block'}>
        {children}
      </span>
    </Tag>
  )
}
