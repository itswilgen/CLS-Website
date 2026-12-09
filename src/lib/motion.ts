/**
 * Motion tokens. Keep in step with the ease tokens in src/styles/theme.css
 * and the rules in docs/DESIGN.md (Motion rules).
 */
export const motion = {
  duration: {
    micro: 0.18,
    enter: 0.4,
    cueBlackout: 0.2,
    cueOpen: 0.45,
  },
  stagger: 0.06,
  distance: { enter: 16 },
  ease: {
    enter: 'power3.out',
    cue: 'power2.inOut',
    scrub: 'none',
  },
  // seconds the scroll story trails the scroll; Lenis already smooths the wheel
  scrub: 0.4,
} as const

/** Media queries for gsap.matchMedia(). */
export const media = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  mobile: '(max-width: 767px)',
  desktop: '(min-width: 768px)',
  /** A real mouse or trackpad (not touch): for the cursor spotlight and magnetic buttons. */
  finePointer: '(hover: hover) and (pointer: fine)',
} as const
