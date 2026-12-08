import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, LatheGeometry, Vector2, type ConeGeometry, type Group, type Mesh, type MeshBasicMaterial, type ShaderMaterial } from 'three'
import { createBeamMaterial } from './beamMaterial'
import { aimToPanTilt, type Fixture } from './fixtureAim'
import { palette } from './palette'
import { sweepAt, type ShowClock } from './showClock'
import { showColour } from './showColours'
import { easeLock, TRUSS_TOP } from './stageLayout'
import { segment, stageAt, stagger, type Progress } from './stageTimeline'

const BEAM_HEIGHT = 7.4

/* Shape, in metres, hanging upside down from the truss: base on top, yoke below, head in the yoke. */
const RIG_Y = TRUSS_TOP - 0.24
const PIVOT_Y = -0.33
const ARM_X = 0.215
const LENS_Y = -0.2

/**
 * Side profile of the head, back (top) to front (lens), spun around its axis:
 * a rounded back, a long body, and a slightly wider front bezel.
 */
const HEAD_PROFILE = [
  [0, 0.21],
  [0.06, 0.205],
  [0.1, 0.19],
  [0.128, 0.16],
  [0.14, 0.11],
  [0.146, 0.02],
  [0.15, -0.1],
  [0.166, -0.15],
  [0.17, -0.19],
  [0.158, LENS_Y],
  [0.135, LENS_Y + 0.004],
  [0, LENS_Y + 0.004],
].map(([r, y]) => new Vector2(r, y))

const LENS_OFF = new Color(palette.ink800)
const WHITE = new Color(palette.bone)

// satin dark grey housing, like the photo (strong metalness looks black without reflections)
const body = { color: palette.ink800, metalness: 0.3, roughness: 0.38 }
const trim = { color: palette.ink900, metalness: 0.4, roughness: 0.6 }

/** One moving head, built to look like a real beam/spot fixture (base, U-yoke, round head, big lens). */
export function MovingHead({
  fixture,
  index,
  count,
  progress,
  clock,
  beam: showBeam = true,
}: {
  fixture: Fixture
  index: number
  count: number
  progress: Progress
  clock: ShowClock
  /** false: the fixture alone, lens lit (product pictures for the light show) */
  beam?: boolean
}) {
  const { x, tiltZ, tiltX, color, intensity } = fixture
  const beam = useMemo(() => createBeamMaterial(color, 0), [color])
  const headShape = useMemo(() => new LatheGeometry(HEAD_PROFILE, 32), [])
  const base = useMemo(() => new Color(color), [color])
  const lit = useMemo(() => new Color(), [])
  const lens = useRef<MeshBasicMaterial>(null)
  const core = useRef<MeshBasicMaterial>(null)
  const rig = useRef<Group>(null)
  const yoke = useRef<Group>(null)
  const head = useRef<Group>(null)
  const cone = useRef<Mesh<ConeGeometry, ShaderMaterial>>(null)

  useEffect(
    () => () => {
      beam.dispose()
      headShape.dispose()
    },
    [beam, headShape],
  )

  useFrame(() => {
    const { speakers, lights, live } = stageAt(progress.get())
    // hangs on the truss together with the line arrays
    const hang = segment(speakers, 0.5, 1)
    if (rig.current) {
      rig.current.visible = hang > 0
      rig.current.position.y = RIG_Y + 4 * (1 - easeLock(hang))
    }
    // sweeps fade in with the show; the yoke pans and the head tilts, like the real fixture
    const sweep = sweepAt(clock.time, index, count)
    const { pan, tilt } = aimToPanTilt(tiltX + sweep.tilt * live, tiltZ + sweep.pan * live)
    yoke.current?.rotation.set(0, pan, 0)
    head.current?.rotation.set(tilt, 0, 0)
    // red (and one white) at first; the 5-second alternating colours take over with the show
    showColour(lit, base, clock.time, index, live)
    const on = stagger(lights, index, count, 0.45)
    // the white centre beam is dimmer; once it changes colour it gets full power
    const power = intensity + (1.5 - intensity) * live
    if (cone.current) {
      const u = cone.current.material.uniforms
      u.uIntensity.value = power * on
      u.uColor.value.copy(lit)
    }
    lens.current?.color.lerpColors(LENS_OFF, lit, on)
    if (core.current) {
      core.current.color.lerpColors(LENS_OFF, lit, on)
      core.current.color.lerp(WHITE, 0.55 * on) // hot white centre, like the photo
    }
  })

  return (
    <group ref={rig} position={[x, RIG_Y, 0]}>
      {/* clamp and base box with a small display on the front */}
      <mesh position={[0, 0.095, 0]}>
        <boxGeometry args={[0.07, 0.06, 0.07]} />
        <meshStandardMaterial {...trim} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.46, 0.13, 0.32]} />
        <meshStandardMaterial {...body} />
      </mesh>
      <mesh position={[0.08, 0, 0.161]}>
        <planeGeometry args={[0.11, 0.045]} />
        {/* dim menu display */}
        <meshBasicMaterial color={palette.lightSky} transparent opacity={0.16} />
      </mesh>
      <mesh position={[-0.12, 0, 0.161]}>
        <planeGeometry args={[0.12, 0.07]} />
        <meshStandardMaterial {...trim} />
      </mesh>

      <group ref={yoke}>
        {/* U-shaped yoke: a cross plate and two arms down to the head's tilt hubs */}
        <mesh position={[0, -0.085, 0]}>
          <boxGeometry args={[0.48, 0.04, 0.13]} />
          <meshStandardMaterial {...body} />
        </mesh>
        {[-ARM_X, ARM_X].map((ax) => (
          <group key={ax} position={[ax, 0, 0]}>
            <mesh position={[0, (PIVOT_Y - 0.085) / 2, 0]}>
              <boxGeometry args={[0.05, -PIVOT_Y + 0.02, 0.12]} />
              <meshStandardMaterial {...body} />
            </mesh>
            <mesh position={[0, PIVOT_Y, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.07, 0.07, 0.06, 24]} />
              <meshStandardMaterial {...body} />
            </mesh>
          </group>
        ))}

        <group position={[0, PIVOT_Y, 0]}>
          <group ref={head} rotation={[tiltX, 0, 0]}>
            <mesh geometry={headShape}>
              <meshStandardMaterial {...body} />
            </mesh>
            {/* lens: coloured glass with a hot centre */}
            <mesh position={[0, LENS_Y + 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.135, 32]} />
              <meshBasicMaterial ref={lens} color={palette.ink800} />
            </mesh>
            <mesh position={[0, LENS_Y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.07, 32]} />
              <meshBasicMaterial ref={core} color={palette.ink800} />
            </mesh>
            {showBeam && (
              <mesh ref={cone} position={[0, LENS_Y - BEAM_HEIGHT / 2, 0]} material={beam}>
                <coneGeometry args={[1.35, BEAM_HEIGHT, 48, 1, true]} />
              </mesh>
            )}
          </group>
        </group>
      </group>
    </group>
  )
}
