import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds } from '@react-three/drei'
import { MovingHead } from '../three/MovingHead'
import { createShowClock } from '../three/showClock'
import { createProgress } from '../three/stageTimeline'
import { TRUSS_TOP } from '../three/stageLayout'
import { palette } from '../three/palette'

/**
 * Dev tool (/fixture-shots?kind=move|wash|glow|spot, dev server only): renders one light
 * fixture on a see-through background and saves it as public/stills/fixture-<kind>.webp
 * for the light show (section 03). Generic fixtures in the stage's style, not CLS's own gear.
 */
const KINDS = ['move', 'wash', 'glow', 'spot'] as const
type Kind = (typeof KINDS)[number]
const SIZE = 1024
const QUALITY = 0.86

const body = { color: palette.ink800, metalness: 0.3, roughness: 0.38 } as const
const trim = { color: palette.ink900, metalness: 0.4, roughness: 0.6 } as const
const LIT = palette.bone

/** LED PAR / wash light: a round can in a U-bracket, its face full of small LEDs. */
function WashLight() {
  const leds = useMemo(() => {
    const out: Array<[number, number]> = [[0, 0]]
    for (const [ring, n] of [
      [0.062, 6],
      [0.124, 12],
    ] as const)
      for (let i = 0; i < n; i++) out.push([Math.cos((i / n) * Math.PI * 2) * ring, Math.sin((i / n) * Math.PI * 2) * ring])
    return out
  }, [])
  return (
    <group rotation={[0.18, -0.55, 0]}>
      {/* U-bracket and knobs */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.205, -0.1, 0]}>
            <boxGeometry args={[0.025, 0.26, 0.05]} />
            <meshStandardMaterial {...trim} />
          </mesh>
          <mesh position={[s * 0.23, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.04, 20]} />
            <meshStandardMaterial {...trim} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.23, 0]}>
        <boxGeometry args={[0.435, 0.025, 0.05]} />
        <meshStandardMaterial {...trim} />
      </mesh>
      {/* the can, facing the camera */}
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.185, 0.17, 0.26, 40]} />
          <meshStandardMaterial {...body} />
        </mesh>
        {/* cooling fins at the back */}
        {[-0.1, -0.07, -0.04].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.178, 0.006, 8, 40]} />
            <meshStandardMaterial {...trim} />
          </mesh>
        ))}
        <mesh position={[0, 0.131, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.18, 0.012, 10, 40]} />
          <meshStandardMaterial {...trim} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.131]}>
        <circleGeometry args={[0.172, 40]} />
        <meshStandardMaterial color={palette.ink950} roughness={0.4} />
      </mesh>
      {leds.map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x, y, 0.133]}>
          <circleGeometry args={[0.024, 20]} />
          <meshBasicMaterial color={LIT} />
        </mesh>
      ))}
    </group>
  )
}

/** Battery uplight: a small upright box on the floor, its LED face tipped up at the wall. */
function UpLight() {
  return (
    <group rotation={[0, -0.6, 0]}>
      <group rotation={[-0.32, 0, 0]} position={[0, 0.14, 0]}>
        <mesh>
          <boxGeometry args={[0.3, 0.3, 0.11]} />
          <meshStandardMaterial {...body} />
        </mesh>
        <mesh position={[0, 0, 0.056]}>
          <planeGeometry args={[0.25, 0.25]} />
          <meshStandardMaterial color={palette.ink950} roughness={0.4} />
        </mesh>
        {/* carry handle on top */}
        <mesh position={[0, 0.15, 0]}>
          <torusGeometry args={[0.07, 0.012, 10, 24, Math.PI]} />
          <meshStandardMaterial {...trim} />
        </mesh>
        {[-1, 0, 1].flatMap((col) =>
          [-1, 1].map((row) => (
            <mesh key={`${col}${row}`} position={[col * 0.075, row * 0.055, 0.058]}>
              <circleGeometry args={[0.03, 24]} />
              <meshBasicMaterial color={LIT} />
            </mesh>
          )),
        )}
      </group>
      {/* kickstand foot */}
      <mesh position={[0, -0.005, -0.02]}>
        <boxGeometry args={[0.34, 0.02, 0.2]} />
        <meshStandardMaterial {...trim} />
      </mesh>
    </group>
  )
}

/** Follow spot: a long barrel on a tripod, lens at the front, handle at the back. */
function FollowSpot() {
  return (
    <group rotation={[0, -0.75, 0]}>
      <group position={[0, 0.62, 0]} rotation={[0.12, 0, 0]}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 0.78, 32]} />
            <meshStandardMaterial {...body} />
          </mesh>
          <mesh position={[0, 0.43, 0]}>
            <cylinderGeometry args={[0.13, 0.11, 0.1, 32]} />
            <meshStandardMaterial {...body} />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.04, 32]} />
            <meshStandardMaterial {...trim} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.482]}>
          <circleGeometry args={[0.112, 32]} />
          <meshBasicMaterial color={LIT} />
        </mesh>
        {/* handle and focus knobs */}
        <mesh position={[0, 0.06, -0.47]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, 0.16, 12]} />
          <meshStandardMaterial {...trim} />
        </mesh>
        {[0.1, 0.22].map((z) => (
          <mesh key={z} position={[0.105, 0, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.03, 12]} />
            <meshStandardMaterial {...trim} />
          </mesh>
        ))}
      </group>
      {/* yoke and tripod */}
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[0.04, 0.16, 0.04]} />
        <meshStandardMaterial {...trim} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.48, 12]} />
        <meshStandardMaterial {...trim} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          // each leg runs from the foot of the pole down and out
          <mesh key={i} position={[Math.sin(a) * 0.13, -0.14, Math.cos(a) * 0.13]} rotation={[-Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9]}>
            <cylinderGeometry args={[0.012, 0.012, 0.34, 10]} />
            <meshStandardMaterial {...trim} />
          </mesh>
        )
      })}
    </group>
  )
}

function Fixture({ kind }: { kind: Kind }) {
  const [progress] = useState(() => createProgress(1))
  const [clock] = useState(() => createShowClock(true))
  if (kind === 'move')
    return (
      // stood on its base for a product view (it hangs upside down on the truss)
      <group rotation={[0, 0.5, Math.PI]} position={[0, TRUSS_TOP, 0]}>
        <MovingHead
          fixture={{ x: 0, tiltX: -0.55, tiltZ: 0, color: LIT, intensity: 1 }}
          index={0}
          count={1}
          progress={progress}
          clock={clock}
          beam={false}
        />
      </group>
    )
  if (kind === 'wash') return <WashLight />
  if (kind === 'glow') return <UpLight />
  return <FollowSpot />
}

export function FixtureShots() {
  const [kind] = useState<Kind>(() => {
    const k = new URLSearchParams(location.search).get('kind')
    return (KINDS as readonly string[]).includes(k ?? '') ? (k as Kind) : 'move'
  })
  const [log, setLog] = useState('')

  const save = async () => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-shot] canvas')
    const blob = await new Promise<Blob | null>((r) => canvas?.toBlob(r, 'image/webp', QUALITY))
    if (!blob) return setLog('Could not read the picture.')
    const res = await fetch(`/__dev/save-still?name=fixture-${kind}.webp`, { method: 'POST', body: blob })
    setLog(await res.text())
  }

  return (
    <main className="p-6 text-bone">
      <p className="mb-4 font-mono text-sm text-ash">
        {KINDS.map((k) => (
          <a key={k} href={`?kind=${k}`} className={k === kind ? 'mr-3 text-bone underline' : 'mr-3'}>
            {k}
          </a>
        ))}
        ·{' '}
        <button type="button" onClick={save} className="cursor-pointer underline">
          Save picture
        </button>{' '}
        · <span aria-live="polite">{log}</span>
      </p>
      {/* checkerboard behind, to see the see-through background */}
      <div
        data-shot
        style={{ width: SIZE / 2, height: SIZE / 2, background: 'repeating-conic-gradient(#333 0 25%, #222 0 50%) 0 0 / 24px 24px' }}
      >
        <Canvas dpr={2} gl={{ preserveDrawingBuffer: true, antialias: true }} camera={{ position: [0, 0.4, 3], fov: 26 }}>
          <ambientLight intensity={0.35} />
          {/* key light from the front left, a cool rim from behind right, a soft fill from below */}
          <directionalLight position={[-2, 3, 3]} intensity={2.4} color={palette.bone} />
          <directionalLight position={[3, 2, -2.5]} intensity={3} color={palette.lightSky} />
          <pointLight position={[0, -1.5, 1.5]} intensity={2} color={palette.bone} />
          <Bounds fit clip margin={1.12}>
            <Fixture kind={kind} />
          </Bounds>
        </Canvas>
      </div>
    </main>
  )
}
