import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, Shape, type Group, type MeshBasicMaterial } from 'three'
import { palette } from './palette'
import { peopleStatus } from './peopleStatus'
import { beatAt, type ShowClock } from './showClock'
import { showColour } from './showColours'
import { DJ_Z, easeOut, FLOOR, type Layout } from './stageLayout'
import { segment, stageAt, type Progress } from './stageTimeline'

const BOOTH_H = 1.05
const BOOTH_Z = 0.55
const SILHOUETTE = '#000000'
const RED = new Color(palette.signal)

/** Torso and shoulders of the DJ, drawn as one flat shape (a silhouette, not a 3D person). */
function torsoShape() {
  const s = new Shape()
  s.moveTo(-0.3, 0)
  s.lineTo(-0.3, 0.55)
  s.quadraticCurveTo(-0.3, 0.72, -0.12, 0.76)
  s.lineTo(-0.06, 0.8)
  s.lineTo(-0.06, 0.88) // neck
  s.lineTo(0.06, 0.88)
  s.lineTo(0.06, 0.8)
  s.lineTo(0.12, 0.76)
  s.quadraticCurveTo(0.3, 0.72, 0.3, 0.55)
  s.lineTo(0.3, 0)
  s.lineTo(-0.3, 0)
  return s
}

/**
 * The DJ booth rises with the speakers. Its top LED strip and the controller pads
 * follow the light colours; the DJ is a flat black silhouette against the LED wall,
 * nodding on the beat.
 */
export function DjBooth({ layout, progress, clock }: { layout: Layout; progress: Progress; clock: ShowClock }) {
  const width = layout.booth
  const torso = useMemo(() => torsoShape(), [])
  const booth = useRef<Group>(null)
  const dj = useRef<Group>(null)
  const head = useRef<Group>(null)
  const strip = useRef<MeshBasicMaterial>(null)
  const pads = useRef<Array<MeshBasicMaterial | null>>([])
  const padCount = 8

  useFrame(() => {
    const { speakers, lights, live } = stageAt(progress.get())
    const t = clock.time
    if (booth.current) {
      const rise = easeOut(segment(speakers, 0, 0.5))
      booth.current.visible = rise > 0
      booth.current.position.y = -(BOOTH_H + 0.2) * (1 - rise)
    }
    // the real 3D DJ takes over once loaded
    if (dj.current) dj.current.visible = lights > 0 && !peopleStatus.ready
    const beat = beatAt(t) * live
    if (head.current) head.current.position.y = -0.035 * beat
    if (strip.current) showColour(strip.current.color, RED, t, 0, live).multiplyScalar(0.2 + 0.8 * lights)
    pads.current.forEach((pad, i) => {
      if (!pad) return
      showColour(pad.color, RED, t, i, live).multiplyScalar(0.25 + 0.75 * lights * (i % 4 === Math.floor(t * 2) % 4 ? 1 : 0.4))
    })
  })

  const top = FLOOR + BOOTH_H
  return (
    <group>
      <group ref={booth}>
        {/* the table, with a light strip along its top edge */}
        <mesh position={[0, FLOOR + BOOTH_H / 2, BOOTH_Z]}>
          <boxGeometry args={[width, BOOTH_H, 0.7]} />
          <meshStandardMaterial color={palette.ink900} metalness={0.3} roughness={0.55} />
        </mesh>
        <mesh position={[0, top - 0.06, BOOTH_Z + 0.352]}>
          <planeGeometry args={[width, 0.035]} />
          <meshBasicMaterial ref={strip} color={palette.ink800} toneMapped={false} />
        </mesh>
        {/* controller and its pads */}
        <mesh position={[0, top + 0.03, BOOTH_Z - 0.05]}>
          <boxGeometry args={[width * 0.55, 0.06, 0.4]} />
          <meshStandardMaterial color={palette.ink800} metalness={0.4} roughness={0.5} />
        </mesh>
        {Array.from({ length: padCount }, (_, i) => (
          <mesh
            key={i}
            position={[(i - (padCount - 1) / 2) * width * 0.06, top + 0.062, BOOTH_Z + 0.08]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[width * 0.045, 0.06]} />
            <meshBasicMaterial
              ref={(m) => {
                pads.current[i] = m
              }}
              color={palette.ink800}
              toneMapped={false}
            />
          </mesh>
        ))}
        {/* laptop: we see its back */}
        <mesh position={[width * 0.3, top + 0.14, BOOTH_Z - 0.05]} rotation={[-0.25, -0.35, 0]}>
          <boxGeometry args={[0.34, 0.22, 0.015]} />
          <meshStandardMaterial color={palette.ink800} metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* the DJ: a flat silhouette, nodding on the beat */}
      {/* stands on a riser: head and shoulders show against the LED wall */}
      <group ref={dj} position={[0, top - 0.32, DJ_Z]}>
        <mesh>
          <shapeGeometry args={[torso]} />
          <meshBasicMaterial color={SILHOUETTE} />
        </mesh>
        {/* arms reaching down to the decks */}
        <mesh position={[-0.27, 0.42, 0.05]} rotation={[0, 0, -0.5]}>
          <planeGeometry args={[0.1, 0.62]} />
          <meshBasicMaterial color={SILHOUETTE} />
        </mesh>
        <mesh position={[0.27, 0.42, 0.05]} rotation={[0, 0, 0.5]}>
          <planeGeometry args={[0.1, 0.62]} />
          <meshBasicMaterial color={SILHOUETTE} />
        </mesh>
        <group ref={head} position={[0, 1.02, 0]}>
          <mesh>
            <circleGeometry args={[0.13, 32]} />
            <meshBasicMaterial color={SILHOUETTE} />
          </mesh>
          {/* headphones */}
          <mesh>
            <torusGeometry args={[0.155, 0.022, 8, 32, Math.PI]} />
            <meshBasicMaterial color={SILHOUETTE} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.15, -0.01, 0]}>
              <circleGeometry args={[0.055, 16]} />
              <meshBasicMaterial color={SILHOUETTE} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
