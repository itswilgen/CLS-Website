import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { createBeamMaterial } from './beamMaterial'
import { palette } from './palette'

/**
 * The hero stage. Phase 1: a single still render of the final frame
 * ("the lights settle into red", STORYBOARD 01, 85–100%).
 * Phase 2 drives every part of this scene from scroll progress.
 */

const TRUSS_TOP = 3.4
const FLOOR = -2.6
const BEAM_HEIGHT = 7.4

/** Desktop gets the wide stage; phones (portrait) get a narrower one so the beams stay in frame. */
const LAYOUT = {
  wide: { span: 4.4, towerX: 5.6, speakerX: 4.85, subX: 4.4, fov: 42 },
  compact: { span: 1.9, towerX: 2.75, speakerX: 2.45, subX: 2.2, fov: 52 },
} as const
type Layout = (typeof LAYOUT)[keyof typeof LAYOUT]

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

function MovingHead({ x, tiltZ, tiltX, color, intensity }: Fixture) {
  const beam = useMemo(() => createBeamMaterial(color, intensity), [color, intensity])
  return (
    <group position={[x, TRUSS_TOP - 0.35, 0]}>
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
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh position={[0, -0.16 - BEAM_HEIGHT / 2, 0]} material={beam}>
          <coneGeometry args={[1.35, BEAM_HEIGHT, 48, 1, true]} />
        </mesh>
      </group>
    </group>
  )
}

/** Four-chord box truss: a top span and two towers. */
function Truss({ towerX }: { towerX: number }) {
  const chord = { color: palette.ash, metalness: 0.9, roughness: 0.3 }
  const towerHeight = TRUSS_TOP - FLOOR
  const offsets = [
    [0.14, 0.14],
    [0.14, -0.14],
    [-0.14, 0.14],
    [-0.14, -0.14],
  ] as const
  return (
    <group>
      {offsets.map(([a, b]) => (
        <mesh key={`top-${a}-${b}`} position={[0, TRUSS_TOP + a, b]}>
          <boxGeometry args={[towerX * 2 + 0.3, 0.035, 0.035]} />
          <meshStandardMaterial {...chord} />
        </mesh>
      ))}
      {[-towerX, towerX].map((tx) =>
        offsets.map(([a, b]) => (
          <mesh key={`tower-${tx}-${a}-${b}`} position={[tx + a, FLOOR + towerHeight / 2, b]}>
            <boxGeometry args={[0.035, towerHeight, 0.035]} />
            <meshStandardMaterial {...chord} />
          </mesh>
        )),
      )}
    </group>
  )
}

/** A hanging line array (slight curve) plus two subwoofers on the floor. */
function SpeakerStack({ side, layout }: { side: -1 | 1; layout: Layout }) {
  const x = side * layout.speakerX
  const boxes = 6
  return (
    <group>
      {Array.from({ length: boxes }, (_, i) => (
        <mesh key={i} position={[x, TRUSS_TOP - 0.55 - i * 0.36, 0.5]} rotation={[i * 0.045, side * -0.18, 0]}>
          <boxGeometry args={[0.95, 0.32, 0.6]} />
          <meshStandardMaterial color={palette.ink900} metalness={0.25} roughness={0.6} />
        </mesh>
      ))}
      {[0, 1].map((i) => (
        <mesh key={`sub-${i}`} position={[side * layout.subX, FLOOR + 0.38 + i * 0.76, 0.9]} rotation={[0, side * -0.2, 0]}>
          <boxGeometry args={[1.2, 0.74, 0.95]} />
          <meshStandardMaterial color={palette.ink900} metalness={0.25} roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

export default function StageScene({ fixtures = 7, compact = false }: { fixtures?: number; compact?: boolean }) {
  const layout = compact ? LAYOUT.compact : LAYOUT.wide
  const heads = useMemo(() => makeFixtures(fixtures, layout.span), [fixtures, layout.span])
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      camera={{ position: [0, 0.2, 11], fov: layout.fov }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <color attach="background" args={[palette.ink950]} />
      <fog attach="fog" args={[palette.ink950, 9, 22]} />
      <ambientLight intensity={0.12} />
      {/* red back light: outlines the speakers and truss */}
      <directionalLight position={[0, 3, -6]} intensity={1.6} color={palette.signal} />
      <pointLight position={[0, FLOOR + 0.6, 1.5]} intensity={22} distance={10} decay={1.4} color={palette.signal} />

      <Truss towerX={layout.towerX} />
      <SpeakerStack side={-1} layout={layout} />
      <SpeakerStack side={1} layout={layout} />
      {heads.map((f) => (
        <MovingHead key={f.x} {...f} />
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
