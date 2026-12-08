import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  type BoxGeometry,
  type DirectionalLight,
  type Group,
  type LineBasicMaterial,
  type LineSegments,
  type Mesh,
  type MeshStandardMaterial,
  type PointLight,
} from 'three'
import { MovingHead } from './MovingHead'
import { makeFixtures } from './fixtureAim'
import { getLogoTexture } from './logoTexture'
import { palette } from './palette'
import { createProgress, segment, stageAt, stagger, type Progress } from './stageTimeline'
import { createShowClock, type ShowClock } from './showClock'
import { showColour } from './showColours'
import {
  CAMERA_Z,
  DJ_Z,
  easeInOut,
  easeLock,
  easeOut,
  FLOOR,
  LAYOUT,
  TRUSS_TOP,
  trussJoints,
  type Layout,
} from './stageLayout'
import { LedWall } from './LedWall'
import { DjBooth } from './DjBooth'
import { Haze } from './Haze'
import { People } from './People'

/**
 * The hero stage (STORYBOARD 01). Every part reads the shared scroll progress
 * and the show clock each frame. frameloop="demand": a frame is drawn when the
 * scroll moves, and continuously only while the timed show plays on screen.
 */

const CHORD = 0.14 // half the truss width
const LACE_STEP = 0.3
/** Corner block where a tower meets the top span, and the base plate under each tower. */
const ELBOW = 0.36
const PLATE = 0.62


/** Redraw when the scroll moves (the canvas only renders on demand). */
function ProgressDriver({ progress }: { progress: Progress }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => progress.subscribe(() => invalidate()), [progress, invalidate])
  return null
}

/**
 * Runs the show clock. While the timed show is live, not paused and on screen,
 * it asks for the next frame itself; otherwise frames are only drawn on scroll.
 */
function Animator({ progress, clock }: { progress: Progress; clock: ShowClock }) {
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const onScreen = useRef(true)

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting
      if (entry.isIntersecting) invalidate()
    })
    io.observe(gl.domElement)
    return () => io.disconnect()
  }, [gl, invalidate])
  useEffect(() => clock.subscribe(() => invalidate()), [clock, invalidate])

  useFrame((state, dt) => {
    const { live } = stageAt(progress.get())
    if (live > 0 && onScreen.current && !clock.paused) {
      clock.tick(dt)
      state.invalidate()
    }
  })
  return null
}

/** The camera creeps forward while the stage builds, then pulls back over the crowd at showtime. */
function CameraDolly({ progress, from }: { progress: Progress; from: number }) {
  useFrame(({ camera }) => {
    const p = progress.get()
    const { show } = stageAt(p)
    const pull = easeInOut(show)
    camera.position.z = from - (from - CAMERA_Z) * easeOut(segment(p, 0, 0.6)) + 1.6 * pull
    camera.position.y = 0.2 + 0.35 * pull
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

  // joints: floor plates draw first, corner elbows as each tower reaches the top
  const { elbows, plates } = trussJoints(towerX)
  for (const [px, py] of plates) {
    const h = PLATE / 2
    const sq: Vec[] = [
      [px - h, py, -h],
      [px + h, py, -h],
      [px + h, py, h],
      [px - h, py, h],
    ]
    sq.forEach((a, i) => lines.push({ a, b: sq[(i + 1) % 4], t: 0 }))
  }
  for (const [ex, ey] of elbows) {
    const h = ELBOW / 2
    for (const [u, v] of [
      [-h, -h],
      [-h, h],
      [h, -h],
      [h, h],
    ]) {
      // the 12 edges of the corner block
      lines.push({ a: [ex - h, ey + u, v], b: [ex + h, ey + u, v], t: 0.5 })
      lines.push({ a: [ex + u, ey - h, v], b: [ex + u, ey + h, v], t: 0.5 })
      lines.push({ a: [ex + u, ey + v, -h], b: [ex + u, ey + v, h], t: 0.5 })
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
  const joints = trussJoints(towerX)
  const metal = { color: palette.ash, metalness: 0.9, roughness: 0.3, transparent: true, opacity: 0 }
  return (
    <group>
      <lineSegments ref={lines} geometry={geometry}>
        <lineBasicMaterial color={palette.bone} transparent opacity={0.85} depthWrite={false} />
      </lineSegments>
      <group ref={solid} visible={false}>
        {CORNERS.map(([a, b]) => (
          <mesh key={`top-${a}-${b}`} position={[0, TRUSS_TOP + a, b]}>
            <boxGeometry args={[towerX * 2, 0.035, 0.035]} />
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
        {joints.elbows.map(([ex, ey]) => (
          <mesh key={`elbow-${ex}`} position={[ex, ey, 0]}>
            <boxGeometry args={[ELBOW, ELBOW, ELBOW]} />
            <meshStandardMaterial {...metal} color={palette.ink800} metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
        {joints.plates.map(([px, py]) => (
          <mesh key={`plate-${px}`} position={[px, py + 0.015, 0]}>
            <boxGeometry args={[PLATE, 0.03, PLATE]} />
            <meshStandardMaterial {...metal} color={palette.ink800} metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ---------- Speakers ---------- */

const ARRAY_BOXES = 6
/** Badges are printed, not lit: a little under full white so they don't glow. */
const BADGE = palette.ash

/** Subwoofers rise out of the floor; the line array drops from above and locks on, box by box. */
function SpeakerStack({ side, layout, progress }: { side: -1 | 1; layout: Layout; progress: Progress }) {
  const x = side * layout.speakerX
  const invalidate = useThree((st) => st.invalidate)
  const logo = useMemo(() => getLogoTexture(() => invalidate()), [invalidate])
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
          <group position={[x, TRUSS_TOP - 0.55 - i * 0.36, 0.5]} rotation={[i * 0.045, side * -0.18, 0]}>
            <mesh>
              <boxGeometry args={[0.95, 0.32, 0.6]} />
              <meshStandardMaterial color={palette.ink900} metalness={0.25} roughness={0.6} />
            </mesh>
            {/* small CLS badge on the bottom box of the hang */}
            {i === ARRAY_BOXES - 1 && (
              <mesh position={[0, 0, 0.301]}>
                <planeGeometry args={[0.2, 0.2]} />
                <meshBasicMaterial map={logo} transparent color={BADGE} />
              </mesh>
            )}
          </group>
        </group>
      ))}
      <group ref={subs}>
        {[0, 1].map((i) => (
          <group key={`sub-${i}`} position={[side * layout.subX, FLOOR + 0.38 + i * 0.76, 0.9]} rotation={[0, side * -0.2, 0]}>
            <mesh>
              <boxGeometry args={[1.2, 0.74, 0.95]} />
              <meshStandardMaterial color={palette.ink900} metalness={0.25} roughness={0.6} />
            </mesh>
            {/* small CLS badge on the top bass box */}
            {i === 1 && (
              <mesh position={[0, 0.2, 0.476]}>
                <planeGeometry args={[0.24, 0.24]} />
                <meshBasicMaterial map={logo} transparent color={BADGE} />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  )
}

/* ---------- Room light ---------- */

/** A dim red rim light shows the speakers arriving; it reaches full strength with the moving heads. */
const RED = new Color(palette.signal)

function RoomLights({ progress, clock }: { progress: Progress; clock: ShowClock }) {
  const back = useRef<DirectionalLight>(null)
  const floor = useRef<PointLight>(null)
  const rigFill = useRef<PointLight>(null)
  useFrame(() => {
    const { speakers, lights, live } = stageAt(progress.get())
    if (rigFill.current) rigFill.current.intensity = 4 * speakers
    if (back.current) back.current.intensity = 1.6 * (0.45 * speakers + 0.55 * lights)
    if (floor.current) {
      floor.current.intensity = 22 * lights * (1 - 0.45 * live)
      showColour(floor.current.color, RED, clock.time, 0, live)
    }
  })
  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight ref={back} position={[0, 3, -6]} intensity={0} color={palette.signal} />
      {/* soft white work light in front of the truss: shows the fixtures' shape */}
      <pointLight ref={rigFill} position={[0, TRUSS_TOP - 1.2, 2.6]} intensity={0} distance={9} decay={1.6} color={palette.bone} />
      <pointLight ref={floor} position={[0, FLOOR + 0.6, 1.5]} intensity={0} distance={10} decay={1.4} color={palette.signal} />
    </>
  )
}

/* ---------- Scene ---------- */

const FINISHED = createProgress(1)
const STILL = createShowClock(true)

export default function StageScene({
  progress = FINISHED,
  clock = STILL,
  fixtures = 7,
  compact = false,
  capture = false,
}: {
  progress?: Progress
  clock?: ShowClock
  fixtures?: number
  compact?: boolean
  /** dev /hero-still only: keep the drawn frame so it can be saved as a picture */
  capture?: boolean
}) {
  const layout = compact ? LAYOUT.compact : LAYOUT.wide
  const heads = useMemo(() => makeFixtures(fixtures, layout.span), [fixtures, layout.span])
  return (
    <Canvas
      // phones draw at a lower resolution: far fewer pixels, the same look at arm's length
      dpr={capture ? 2 : compact ? [1, 1.25] : [1, 1.5]}
      frameloop="demand"
      camera={{ position: [0, 0.2, CAMERA_Z], fov: layout.fov }}
      gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: capture }}
      aria-hidden="true"
    >
      <ProgressDriver progress={progress} />
      <Animator progress={progress} clock={clock} />
      <CameraDolly progress={progress} from={layout.dollyFrom} />
      <color attach="background" args={[palette.ink950]} />
      <fog attach="fog" args={[palette.ink950, 9, 22]} />
      <RoomLights progress={progress} clock={clock} />

      <Truss towerX={layout.towerX} progress={progress} />
      <SpeakerStack side={-1} layout={layout} progress={progress} />
      <SpeakerStack side={1} layout={layout} progress={progress} />
      <LedWall layout={layout} progress={progress} clock={clock} />
      <DjBooth layout={layout} progress={progress} clock={clock} />
      {heads.map((f, i) => (
        <MovingHead key={f.x} fixture={f} index={i} count={heads.length} progress={progress} clock={clock} />
      ))}
      <Haze progress={progress} clock={clock} />
      <People layout={layout} progress={progress} clock={clock} djZ={DJ_Z} />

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
