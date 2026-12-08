import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, ShaderMaterial, type Mesh, type PlaneGeometry } from 'three'
import { palette } from './palette'
import type { ShowClock } from './showClock'
import { showColour } from './showColours'
import { stageAt, type Progress } from './stageTimeline'

const RED = new Color(palette.signal)

/**
 * Stage haze: two thin layers of slowly drifting noise, lit in the current light
 * colours. Strongest high up where the beams are. Cheap: 3 octaves of value noise.
 */
export function Haze({ progress, clock }: { progress: Progress; clock: ShowClock }) {
  const layers = useMemo(
    () =>
      [0, 1].map(
        (i) =>
          new ShaderMaterial({
            uniforms: {
              uTime: { value: 0 },
              uAmount: { value: 0 },
              uA: { value: new Color(palette.signal) },
              uB: { value: new Color(palette.signal) },
              uSeed: { value: i * 17.3 },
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
              uniform float uAmount;
              uniform vec3 uA;
              uniform vec3 uB;
              uniform float uSeed;
              varying vec2 vUv;
              float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
              float noise(vec2 p) {
                vec2 i = floor(p); vec2 f = fract(p);
                vec2 u = f * f * (3.0 - 2.0 * f);
                return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                           mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
              }
              void main() {
                vec2 p = vUv * vec2(6.0, 3.0) + vec2(uTime * 0.05 + uSeed, uTime * 0.015);
                float n = noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15;
                float height = smoothstep(0.05, 0.75, vUv.y) * smoothstep(1.0, 0.8, vUv.y);
                float edges = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
                vec3 col = mix(uA, uB, smoothstep(0.3, 0.7, vUv.x + (n - 0.5) * 0.4));
                gl_FragColor = vec4(col * n * height * edges * uAmount, 1.0);
                #include <colorspace_fragment>
              }
            `,
            transparent: true,
            depthWrite: false,
            blending: AdditiveBlending,
          }),
      ),
    [],
  )
  const meshes = useRef<Array<Mesh<PlaneGeometry, ShaderMaterial> | null>>([])

  useEffect(() => () => layers.forEach((m) => m.dispose()), [layers])

  useFrame(() => {
    const { lights, live } = stageAt(progress.get())
    // small numbers: the sRGB output step makes low values much brighter on screen
    const amount = 0.009 * lights + 0.006 * live
    for (const mesh of meshes.current) {
      if (!mesh) continue
      mesh.visible = amount > 0
      const u = mesh.material.uniforms
      u.uTime.value = clock.time
      u.uAmount.value = amount
      showColour(u.uA.value, RED, clock.time, 0, live)
      showColour(u.uB.value, RED, clock.time, 1, live)
    }
  })

  return (
    <>
      {layers.map((material, i) => (
        <mesh
          key={i}
          ref={(m) => {
            // each haze mesh is built with a plane and one of the shader layers above
            meshes.current[i] = m as Mesh<PlaneGeometry, ShaderMaterial> | null
          }}
          position={[0, 0.6, i === 0 ? -1.2 : 1.4]}
          material={material}
          visible={false}
        >
          <planeGeometry args={[26, 9]} />
        </mesh>
      ))}
    </>
  )
}
