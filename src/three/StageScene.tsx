import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  type BoxGeometry,
  type ConeGeometry,
  type DirectionalLight,
  type Group,
  type LineBasicMaterial,
  type LineSegments,
  type Mesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  type PointLight,
  type ShaderMaterial,
} from 'three'
import { gsap } from '../lib/gsap'
import { createBeamMaterial } from './beamMaterial'
import { palette } from './palette'
import { createProgress, segment, stageAt, stagger, type Progress } from './stageTimeline'

/**
 * The hero stage (STORYBOARD 01). Every part reads the shared scroll progress
 * each frame. frameloop="demand": a frame is drawn only when progress changes.
 *
 * Batch A: truss draws itself, speakers rise and drop, lights switch on.
 * Batch B: colour cues, sweeps, crowd, camera pull-back.
 */

const TRUSS_TOP = 3.4
const FLOOR = -2.6
const BEAM_HEIGHT = 7.4
const CHORD = 0.14 // half the truss width
const LACE_STEP = 0.3

const easeLock = gsap.parseEase('back.out(1.5)')
const easeOut = gsap.parseEase('power3.out')

/** Desktop gets the wide stage; phones (portrait) get a narrower one so the beams stay in frame. */
const LAYOUT = {
  wide: { span: 4.4, towerX: 5.6, speakerX: 4.85, subX: 4.4, fov: 42, dollyFrom: 13.5 },
  // phones start further back so both truss towers are in frame while they draw
  compact: { span: 1.9, towerX: 2.75, speakerX: 2.45, subX: 2.2, fov: 52, dollyFrom: 17 },
} as const
type Layout = (typeof LAYOUT)[keyof typeof LAYOUT]

/** Redraw when the scroll moves (the canvas only renders on demand). */
function ProgressDriver({ progress }: { progress: Progress }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => progress.subscribe(() => invalidate()), [progress, invalidate])
  return null
}

const CAMERA_Z = 11

/** The camera creeps forward while the stage builds. */
function CameraDolly({ progress, from }: { progress: Progress; from: number }) {
  useFrame(({ camera }) => {
    camera.position.z = from - (from - CAMERA_Z) * easeOut(segment(progress.get(), 0, 0.6))
  })
  return null
}

/* ---------- Truss ---------- */

type Vec = readonly [number, number, number]
type Line = { a: Vec; b: Vec; t: number }

const CORNERS = [
  [CHORD, CHORD],
  [CHORD, -CHORD],
  [-CHORD, CHORD],
  [-CHORD, -CHORD],
] as const

/**
 * Every chord and zig-zag lacing piece of a box truss as line segments,
 * sorted by draw time: towers grow from the floor up, then the top span
 * grows in from both towers and meets in the middle.
 */
function buildTrussLines(towerX: number) {
  const lines: Line[] = []
  const towerHeight = TRUSS_TOP - FLOOR

  for (const tx of [-towerX, towerX]) {
    const n = Math.ceil(towerHeight / LACE_STEP)
    const step = towerHeight / n
    for (let i = 0; i < n; i++) {
      const y0 = FLOOR + i * step
      const y1 = y0 + step
      const t = (0.5 * (i + 0.5)) / n
      const s = i % 2 === 0 ? 1 : -1
      for (const [a, b] of CORNERS) lines.push({ a: [tx + a, y0, b], b: [tx + a, y1, b], t })
      for (const f of [CHORD, -CHORD]) {
        lines.push({ a: [tx + f, y0, -CHORD * s], b: [tx + f, y1, CHORD * s], t })
        lines.push({ a: [tx - CHORD * s, y0, f], b: [tx + CHORD * s, y1, f], t })
      }
    }
  }

  const n = Math.ceil((towerX * 2) / LACE_STEP)
  const step = (towerX * 2) / n
  for (let i = 0; i < n; i++) {
    const x0 = -towerX + i * step
    const x1 = x0 + step
    const mid = (x0 + x1) / 2
    const t = 0.5 + (0.5 * (towerX - Math.abs(mid))) / towerX
    const s = i % 2 === 0 ? 1 : -1
    for (const [a, b] of CORNERS) lines.push({ a: [x0, TRUSS_TOP + a, b], b: [x1, TRUSS_TOP + a, b], t })
    for (const f of [CHORD, -CHORD]) {
      lines.push({ a: [x0, TRUSS_TOP + f, -CHORD * s], b: [x1, TRUSS_TOP + f, CHORD * s], t })
      lines.push({ a: [x0, TRUSS_TOP - CHORD * s, f], b: [x1, TRUSS_TOP + CHORD * s, f], t })
    }
  }

  lines.sort((p, q) => p.t - q.t)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(lines.flatMap((l) => [...l.a, ...l.b]), 3))
  return { geometry, count: lines.length }
}

/** Blueprint lines draw the truss; solid metal chords fade in once the sound arrives. */
function Truss({ towerX, progress }: { towerX: number; progress: Progress }) {
  const { geometry, count } = useMemo(() => buildTrussLines(towerX), [towerX])
  const lines = useRef<LineSegments<BufferGeometry, LineBasicMaterial>>(null)
  const solid = useRef<Group>(null)

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(() => {
    const { truss, speakers } = stageAt(progress.get())
    if (lines.current) {
      lines.current.geometry.setDrawRange(0, Math.round(count * truss) * 2)
      lines.current.material.opacity = 0.85 - 0.6 * speakers
    }
    if (solid.current) {
      solid.current.visible = speakers > 0.01
      for (const chord of solid.current.children as Mesh<BoxGeometry, MeshStandardMaterial>[]) {
        chord.material.opacity = speakers
      }
    }
  })

  const towerHeight = TRUSS_TOP - FLOOR
  const metal = { color: palette.ash, metalness: 0.9, roughness: 0.3, transparent: true, opacity: 0 }
  return (
    <group>
      <lineSegments ref={lines} geometry={geometry}>
        <lineBasicMaterial color={palette.bone} transparent opacity={0.85} depthWrite={false} />
      </lineSegments>
      <group ref={solid} visible={false}>
        {CORNERS.map(([a, b]) => (
          <mesh key={`top-${a}-${b}`} position={[0, TRUSS_TOP + a, b]}>
            <boxGeometry args={[towerX * 2 + 0.3, 0.035, 0.035]} />
            <meshStandardMaterial {...metal} />
          </mesh>
        ))}
        {[-towerX, towerX].map((tx) =>
          CORNERS.map(([a, b]) => (
            <mesh key={`tower-${tx}-${a}-${b}`} position={[tx + a, FLOOR + towerHeight / 2, b]}>
              <boxGeometry args={[0.035, towerHeight, 0.035]} />
              <meshStandardMaterial {...metal} />
            </mesh>
          )),
        )}
      </group>
    </group>
  )
}

/* ---------- Speakers ---------- */

const ARRAY_BOXES = 6

/** Subwoofers rise out of the floor; the line array drops from above and locks on, box by box. */
function SpeakerStack({ side, layout, progress }: { side: -1 | 1; layout: Layout; progress: Progress }) {
  const x = side * layout.speakerX
  const boxes = useRef<Array<Group | null>>([])
  const subs = useRef<Group>(null)

  useFrame(() => {
    const { speakers } = stageAt(progress.get())
    if (subs.current) subs.current.position.y = -2.4 * (1 - easeOut(segment(speakers, 0, 0.5)))
    const drop = segment(speakers, 0.3, 1)
    boxes.current.forEach((box, i) => {
      // the top box locks first, the rest follow down the hang
      if (!box) return
      const t = stagger(drop, i, ARRAY_BOXES, 0.5)
      box.visible = t > 0 // waiting above the frame: hidden, so a wide phone camera can't see it
      box.position.y = 5 * (1 - easeLock(t))
    })
  })

  return (
    <group>
      {Array.from({ length: ARRAY_BOXES }, (_, i) => (
        <group
          key={i}
          ref={(el) => {
            boxes.current[i] = el
          }}
        >
          <mesh position={[x, TRUSS_TOP - 0.55 - i * 0.36, 0.5]} rotation={[i * 0.045, side * -0.18, 0]}>
            <boxGeometry args={[0.95, 0.32, 0.6]} />
            <meshStandardMaterial color={palette.ink900} metalness={0.25} roughness={0.6} />
          </mesh>
        </group>
      ))}
      <group ref={subs}>
        {[0, 1].map((i) => (
          <mesh key={`sub-${i}`} position={[side * layout.subX, FLOOR + 0.38 + i * 0.76, 0.9]} rotation={[0, side * -0.2, 0]}>
            <boxGeometry args={[1.2, 0.74, 0.95]} />
            <meshStandardMaterial color={palette.ink900} metalness={0.25} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ---------- Moving heads ---------- */

type Fixture = { x: number; tiltZ: number; tiltX: number; color: string; intensity: number }

function makeFixtures(count: number, span: number): Fixture[] {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const x = -span + t * span * 2
    const inward = -x / span // +1 on the far left, -1 on the far right
    const crossing = i % 2 === 0 ? 1 : -0.55 // alternate beams cross over
    const isCentre = i === Math.floor(count / 2)
    return {
      x,
      tiltZ: inward * 0.36 * crossing,
      tiltX: 0.22 + (i % 3) * 0.05,
      color: isCentre ? palette.bone : palette.signal,
      intensity: isCentre ? 0.7 : 1.5,
    }
  })
}

const LENS_OFF = new Color(palette.ink800)

function MovingHead({
  fixture,
  index,
  count,
  progress,
}: {
  fixture: Fixture
  index: number
  count: number
  progress: Progress
}) {
  const { x, tiltZ, tiltX, color, intensity } = fixture
  const beam = useMemo(() => createBeamMaterial(color, 0), [color])
  const lensOn = useMemo(() => new Color(color), [color])
  const lens = useRef<MeshBasicMaterial>(null)
  const rig = useRef<Group>(null)
  const cone = useRef<Mesh<ConeGeometry, ShaderMaterial>>(null)

  useEffect(() => () => beam.dispose(), [beam])

  useFrame(() => {
    const { speakers, lights } = stageAt(progress.get())
    // hangs on the truss together with the line arrays
    const hang = segment(speakers, 0.5, 1)
    if (rig.current) {
      rig.current.visible = hang > 0
      rig.current.position.y = TRUSS_TOP - 0.35 + 4 * (1 - easeLock(hang))
    }
    const on = stagger(lights, index, count, 0.45)
    if (cone.current) cone.current.material.uniforms.uIntensity.value = intensity * on
    lens.current?.color.lerpColors(LENS_OFF, lensOn, on)
  })

  return (
    <group ref={rig} position={[x, TRUSS_TOP - 0.35, 0]}>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.38, 0.12, 0.26]} />
        <meshStandardMaterial color={palette.ink800} metalness={0.6} roughness={0.4} />
      </mesh>
      <group rotation={[tiltX, 0, tiltZ]}>
        <mesh>
          <cylinderGeometry args={[0.15, 0.18, 0.3, 24]} />
          <meshStandardMaterial color={palette.ink900} metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.12, 24]} />
          <meshBasicMaterial ref={lens} color={palette.ink800} />
        </mesh>
        <mesh ref={cone} position={[0, -0.16 - BEAM_HEIGHT / 2, 0]} material={beam}>
          <coneGeometry args={[1.35, BEAM_HEIGHT, 48, 1, true]} />
        </mesh>
      </group>
    </group>
  )
}

/* ---------- Room light ---------- */

/** A dim red rim light shows the speakers arriving; it reaches full strength with the moving heads. */
function RoomLights({ progress }: { progress: Progress }) {
  const back = useRef<DirectionalLight>(null)
  const floor = useRef<PointLight>(null)
  useFrame(() => {
    const { speakers, lights } = stageAt(progress.get())
    if (back.current) back.current.intensity = 1.6 * (0.45 * speakers + 0.55 * lights)
    if (floor.current) floor.current.intensity = 22 * lights
  })
  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight ref={back} position={[0, 3, -6]} intensity={0} color={palette.signal} />
      <pointLight ref={floor} position={[0, FLOOR + 0.6, 1.5]} intensity={0} distance={10} decay={1.4} color={palette.signal} />
    </>
  )
}

/* ---------- Scene ---------- */

const FINISHED = createProgress(1)

export default function StageScene({
  progress = FINISHED,
  fixtures = 7,
  compact = false,
}: {
  progress?: Progress
  fixtures?: number
  compact?: boolean
}) {
  const layout = compact ? LAYOUT.compact : LAYOUT.wide
  const heads = useMemo(() => makeFixtures(fixtures, layout.span), [fixtures, layout.span])
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      camera={{ position: [0, 0.2, CAMERA_Z], fov: layout.fov }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <ProgressDriver progress={progress} />
      <CameraDolly progress={progress} from={layout.dollyFrom} />
      <color attach="background" args={[palette.ink950]} />
      <fog attach="fog" args={[palette.ink950, 9, 22]} />
      <RoomLights progress={progress} />

      <Truss towerX={layout.towerX} progress={progress} />
      <SpeakerStack side={-1} layout={layout} progress={progress} />
      <SpeakerStack side={1} layout={layout} progress={progress} />
      {heads.map((f, i) => (
        <MovingHead key={f.x} fixture={f} index={i} count={heads.length} progress={progress} />
      ))}

      {/* back wall and floor */}
      <mesh position={[0, 0, -4]}>
        <planeGeometry args={[40, 20]} />
        <meshStandardMaterial color={palette.ink950} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={palette.ink900} metalness={0.35} roughness={0.5} />
      </mesh>
    </Canvas>
  )
}
