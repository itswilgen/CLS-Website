import { gsap } from '../lib/gsap'

/** World measurements shared by every part of the stage. */
export const TRUSS_TOP = 3.4
export const FLOOR = -2.6
export const CAMERA_Z = 11

/** Desktop gets the wide stage; phones (portrait) get a narrower one so the beams stay in frame. */
export const LAYOUT = {
  wide: {
    span: 4.4,
    towerX: 5.6,
    speakerX: 4.85,
    subX: 4.4,
    fov: 42,
    dollyFrom: 13.5,
    wall: { w: 7.2, h: 3.4 },
    booth: 2.0,
    crowdSpread: 5.2,
    /** real 3D people in the front row */
    people: 8,
    /** scroll progress at which the people start downloading: right away */
    peopleFrom: 0,
  },
  // phones start further back so both truss towers are in frame while they draw
  compact: {
    span: 1.9,
    towerX: 2.75,
    speakerX: 2.45,
    subX: 2.2,
    fov: 52,
    dollyFrom: 17,
    wall: { w: 3.7, h: 2.6 },
    booth: 1.4,
    crowdSpread: 2.0,
    people: 4,
    // phones wait for the lights cue (stageTimeline CUES[2].start) to save mobile data
    peopleFrom: 0.35,
  },
} as const
export type Layout = (typeof LAYOUT)[keyof typeof LAYOUT]

/** LED wall: centre height above the floor. Its bottom sits just above the DJ booth. */
export const WALL_Z = -2.2
/** Where the DJ stands, behind the booth. */
export const DJ_Z = -0.15
export const wallCentreY = (layout: Layout) => FLOOR + 1.35 + layout.wall.h / 2

export const easeLock = gsap.parseEase('back.out(1.5)')
export const easeOut = gsap.parseEase('power3.out')
export const easeInOut = gsap.parseEase('power2.inOut')

type Point = [number, number]

/** Where the truss joints go: an elbow at each top corner, a floor plate under each tower. */
export function trussJoints(towerX: number): { elbows: Point[]; plates: Point[] } {
  return {
    elbows: [
      [-towerX, TRUSS_TOP],
      [towerX, TRUSS_TOP],
    ],
    plates: [
      [-towerX, FLOOR],
      [towerX, FLOOR],
    ],
  }
}
