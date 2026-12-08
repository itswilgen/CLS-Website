import { AdditiveBlending, Color, DoubleSide, ShaderMaterial } from 'three'

/**
 * Cheap "volumetric" stage beam: an open cone drawn with additive blending.
 * Bright at the lens (apex), fading toward the floor, softer at the silhouette edges.
 */
export function createBeamMaterial(color: string, intensity = 1) {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color(color) },
      uIntensity: { value: intensity },
    },
    vertexShader: /* glsl */ `
      varying float vAlong;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vAlong = uv.y; // 1 at the apex (lens), 0 at the base
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying float vAlong;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vView)));
        float core = pow(facing, 2.2);
        float falloff = pow(vAlong, 1.6);
        gl_FragColor = vec4(uColor * uIntensity * core * falloff * 0.55, 1.0);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  })
}
