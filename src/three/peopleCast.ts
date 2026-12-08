import { seeded } from './random'
import type { Layout } from './stageLayout'

/**
 * Real 3D people from Mixamo (Wilgen's Adobe account). The raw FBX files stay in
 * brand/3d/mixamo/ (not in git); /people-convert turns them into small GLB files
 * in public/people/. Plain data only here, so it is easy to test.
 */
export const MODELS = ['dj', 'person-1', 'person-2', 'person-3'] as const
export const CLIPS = ['dj-move', 'cheering', 'clapping', 'dance-1', 'dance-2'] as const
export type Model = (typeof MODELS)[number]
export type Clip = (typeof CLIPS)[number]

/** Folder the site loads the converted people from. */
export const PEOPLE_URL = '/people'

/** Height of a grown-up in stage units (1 unit = 1 metre). */
export const PERSON_HEIGHT = 1.72

/** Scale that makes a model `height` units tall into a real person height. */
export function fitScale(height: number) {
  return PERSON_HEIGHT / height
}

/**
 * Mixamo numbers each character's skeleton (mixamorig2Hips, mixamorig9Hips…).
 * Dropping the number gives every person and every move the same bone names.
 */
export function boneName(name: string) {
  return name.replace(/^mixamorig\d+/, 'mixamorig')
}

/** Start downloading the people yet? (about 11 MB; phones wait until the show is near) */
export function shouldLoadPeople(p: number, layout: Layout) {
  return p >= layout.peopleFrom
}

export type CastMember = { model: Model; clip: Clip; x: number; z: number; turn: number; offset: number; scale: number }

const AUDIENCE = MODELS.slice(1) as Model[]
const CROWD_MOVES = CLIPS.slice(1) as Clip[]

/** The real people in the front row. The flat silhouettes fill the rows behind them. */
export function crowdCast(layout: Layout): CastMember[] {
  const count: number = layout.people
  const rand = seeded(11)
  const reach = layout.crowdSpread * 0.85
  return Array.from({ length: count }, (_, i) => {
    const x = count === 1 ? 0 : -reach + (i / (count - 1)) * reach * 2 + (rand() - 0.5) * 0.25
    return {
      model: AUDIENCE[i % AUDIENCE.length],
      clip: CROWD_MOVES[(i * 3 + 1) % CROWD_MOVES.length],
      x,
      z: 6.55 + (rand() - 0.5) * 0.3,
      // backs to the camera, the ones at the sides turned a little toward the centre
      turn: Math.PI + (x / layout.crowdSpread) * 0.35 + (rand() - 0.5) * 0.4,
      offset: i * 0.77 + rand() * 0.5,
      scale: 0.95 + rand() * 0.08,
    }
  })
}
