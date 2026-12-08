import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { MovingHead } from '../three/MovingHead'
import { makeFixtures } from '../three/fixtureAim'
import { createShowClock } from '../three/showClock'
import { createProgress } from '../three/stageTimeline'
import { TRUSS_TOP } from '../three/stageLayout'
import { palette } from '../three/palette'

/** Dev check (/fixture): one moving head up close, to compare with the reference photo. */
export function FixturePreview() {
  const [progress] = useState(() => createProgress(1))
  const [clock] = useState(() => createShowClock(true))
  const [fixture] = useState(() => ({ ...makeFixtures(3, 1)[1], x: 0, tiltX: -0.7 }))
  return (
    <main className="h-svh bg-ink-950">
      <Canvas camera={{ position: [0.5, TRUSS_TOP - 0.75, 1.5], fov: 35 }} onCreated={({ camera }) => camera.lookAt(0, TRUSS_TOP - 0.45, 0)}>
        <ambientLight intensity={0.6} />
        <pointLight position={[1, TRUSS_TOP, 2]} intensity={14} color={palette.bone} />
        <MovingHead fixture={fixture} index={1} count={3} progress={progress} clock={clock} />
      </Canvas>
    </main>
  )
}
