import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { createBeamMaterial } from './beamMaterial'
import { palette } from './palette'

/**
 * Phase 0 stack check: a small truss with three moving heads and their beams.
 * Phase 2 grows this into the full hero stage (docs/STORYBOARD.md, section 01).
 * Colours mirror the theme tokens (signal, light-sky, light-pink).
 */
const BEAM_HEIGHT = 5.2
const FIXTURES = [
  { x: -2.2, color: palette.lightSky, phase: 0 },
  { x: 0, color: palette.signal, phase: 1.3 },
  { x: 2.2, color: palette.lightPink, phase: 2.6 },
] as const

function MovingHead({ x, color, phase, animate }: { x: number; color: string; phase: number; animate: boolean }) {
  const pivot = useRef<Group>(null)
  const material = useMemo(() => createBeamMaterial(color, 1.4), [color])

  useFrame(({ clock }) => {
    if (!animate || !pivot.current) return
    const t = clock.getElapsedTime()
    pivot.current.rotation.z = Math.sin(t * 0.55 + phase) * 0.38
    pivot.current.rotation.x = Math.sin(t * 0.4 + phase * 0.7) * 0.12
  })

  return (
    <group position={[x, 2.6, 0]}>
      {/* yoke + head */}
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.34, 0.12, 0.22]} />
        <meshStandardMaterial color={palette.ink800} metalness={0.6} roughness={0.4} />
      </mesh>
      <group ref={pivot} rotation={[0, 0, (phase - 1.3) * 0.25]}>
        <mesh>
          <cylinderGeometry args={[0.13, 0.16, 0.26, 24]} />
          <meshStandardMaterial color={palette.ink900} metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.1, 24]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {/* the beam hangs from the lens: apex at the top */}
        <mesh position={[0, -0.14 - BEAM_HEIGHT / 2, 0]} material={material}>
          <coneGeometry args={[1.05, BEAM_HEIGHT, 48, 1, true]} />
        </mesh>
      </group>
      {/* floor pool of light */}
      <pointLight position={[0, -2.2, 0.6]} color={color} intensity={6} distance={4.5} decay={1.6} />
    </group>
  )
}

function Truss() {
  return (
    <group position={[0, 2.95, 0]}>
      {[0.12, -0.12].map((z) =>
        [0.1, -0.1].map((y) => (
          <mesh key={`${z}-${y}`} position={[0, y, z]}>
            <boxGeometry args={[7.4, 0.03, 0.03]} />
            <meshStandardMaterial color={palette.ash} metalness={0.9} roughness={0.3} />
          </mesh>
        )),
      )}
    </group>
  )
}

export default function BeamPreview({ animate, visible }: { animate: boolean; visible: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={animate && visible ? 'always' : 'demand'}
      camera={{ position: [0, 1.1, 7.2], fov: 42 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <color attach="background" args={[palette.ink950]} />
      <fog attach="fog" args={[palette.ink950, 6, 14]} />
      <ambientLight intensity={0.15} />
      <Truss />
      {FIXTURES.map((f) => (
        <MovingHead key={f.x} {...f} animate={animate} />
      ))}
      {/* stage floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color={palette.ink900} metalness={0.3} roughness={0.55} />
      </mesh>
    </Canvas>
  )
}
