import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Color, ShaderMaterial, type Group, type Mesh, type PlaneGeometry } from 'three'
import { getLogoTexture } from './logoTexture'
import { palette } from './palette'
import { showColour } from './showColours'
import type { ShowClock } from './showClock'
import { easeOut, FLOOR, wallCentreY, WALL_Z, type Layout } from './stageLayout'
import { segment, stageAt, type Progress } from './stageTimeline'

const BASE_A = new Color(palette.signal)
const BASE_B = new Color(palette.signal)

/**
 * The LED wall behind the DJ. A shader draws moving colour bands in the current
 * light colours, a fine LED pixel grid, and the official logo in the middle.
 * It rises with the speakers and powers on just before the show.
 */
export function LedWall({ layout, progress, clock }: { layout: Layout; progress: Progress; clock: ShowClock }) {
  const invalidate = useThree((st) => st.invalidate)
  const rig = useRef<Group>(null)
  const panel = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null)
  const { w, h } = layout.wall
  const centreY = wallCentreY(layout)

  const material = useMemo(() => {
    const logo = getLogoTexture(() => invalidate())
    return new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOn: { value: 0 },
        uA: { value: new Color(palette.signal) },
        uB: { value: new Color(palette.signal) },
        uLogo: { value: logo },
        uSize: { value: [w, h] },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uOn;
        uniform vec3 uA;
        uniform vec3 uB;
        uniform sampler2D uLogo;
        uniform vec2 uSize;
        varying vec2 vUv;
        void main() {
          vec2 world = vUv * uSize;
          // slow diagonal colour bands, plus brighter bars that run across
          float band = 0.5 + 0.5 * sin(world.x * 1.3 + world.y * 0.8 - uTime * 1.4);
          float bars = smoothstep(0.75, 1.0, 0.5 + 0.5 * sin(world.x * 2.6 - uTime * 3.2));
          vec3 col = mix(uA, uB, band) * (0.12 + 0.22 * bars);
          // soft dark centre so the logo reads
          float centre = length((vUv - 0.5) * vec2(uSize.x / uSize.y, 1.0));
          col *= smoothstep(0.12, 0.62, centre) * 0.8 + 0.2;
          // the official logo, square, 72% of the wall height
          float size = 0.72 * uSize.y;
          vec2 p = (vUv - 0.5) * uSize / size + 0.5;
          if (p.x > 0.0 && p.x < 1.0 && p.y > 0.0 && p.y < 1.0) {
            vec4 logo = texture2D(uLogo, p);
            col = mix(col, logo.rgb * 0.85, logo.a);
          }
          // LED pixel grid: dark gaps between the diodes
          vec2 cell = fract(world * 22.0);
          float diode = smoothstep(0.0, 0.18, cell.x) * smoothstep(0.0, 0.18, cell.y);
          col *= mix(0.45, 1.0, diode);
          // off: a dark panel with a faint grid
          col = mix(vec3(0.012) * mix(0.6, 1.0, diode), col, uOn);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  }, [invalidate, w, h])

  useEffect(() => () => material.dispose(), [material])

  useFrame(() => {
    const { speakers, led, live } = stageAt(progress.get())
    if (rig.current) {
      // rises out of the stage floor with the subwoofers
      const rise = easeOut(segment(speakers, 0.1, 0.6))
      rig.current.visible = rise > 0
      rig.current.position.y = -(h + 1.4) * (1 - rise)
    }
    if (!panel.current) return
    const u = panel.current.material.uniforms
    u.uTime.value = clock.time
    u.uOn.value = led
    showColour(u.uA.value, BASE_A, clock.time, 0, live)
    showColour(u.uB.value, BASE_B, clock.time, 1, live)
  })

  return (
    <group ref={rig}>
      {/* frame */}
      <mesh position={[0, centreY, WALL_Z - 0.06]}>
        <boxGeometry args={[w + 0.16, h + 0.16, 0.1]} />
        <meshStandardMaterial color={palette.ink900} metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh ref={panel} position={[0, centreY, WALL_Z]} material={material}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {/* the stand it sits on */}
      <mesh position={[0, (FLOOR + centreY - h / 2) / 2, WALL_Z - 0.1]}>
        <boxGeometry args={[w * 0.6, centreY - h / 2 - FLOOR, 0.1]} />
        <meshStandardMaterial color={palette.ink950} />
      </mesh>
    </group>
  )
}
