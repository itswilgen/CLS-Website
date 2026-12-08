import { useState } from 'react'
import { Mesh, MeshStandardMaterial, type AnimationClip, type Material, type Object3D, type Texture } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { boneName, CLIPS, MODELS } from '../three/peopleCast'

/**
 * Dev tool (/people-convert, dev server only): turns Wilgen's Mixamo FBX files in
 * brand/3d/mixamo/ into small GLB files in public/people/ for the hero stage.
 * - people: shared vertices, colour textures only (512 px, JPEG unless see-through),
 *   materials made standard, no animation
 * - clips.glb: all five moves on one bare skeleton, walking drift removed
 */
const SOURCE = '/brand/3d/mixamo'
const TEXTURE_MAX = 512

function toStandard(m: Material) {
  const old = m as Material & { map?: MeshStandardMaterial['map']; normalMap?: MeshStandardMaterial['normalMap']; color?: MeshStandardMaterial['color'] }
  const next = new MeshStandardMaterial({
    name: m.name,
    map: old.map ?? null,
    roughness: 0.8,
    metalness: 0,
    transparent: m.transparent,
    alphaTest: m.alphaTest,
    side: m.side,
  })
  if (old.color && !old.map) next.color.copy(old.color)
  return next
}

/** Same bone names on every skeleton and in every move (see boneName). */
function renameBones(object: Object3D) {
  object.traverse((o) => {
    o.name = boneName(o.name)
  })
}

function renameTracks(clip: AnimationClip) {
  for (const track of clip.tracks) track.name = boneName(track.name)
  return clip
}

/** Keep each move on the spot: the hips may bob up and down but not wander across the stage. */
function stayInPlace(clip: AnimationClip) {
  for (const track of clip.tracks) {
    if (!/Hips\.position$/.test(track.name)) continue
    const v = track.values
    for (let i = 0; i < v.length; i += 3) {
      v[i] = v[0]
      v[i + 2] = v[2]
    }
  }
  return clip
}

const hasImage = (t: Texture) => {
  const img = t.image as { width?: number; complete?: boolean } | null | undefined
  return !!img && (img.width ?? 0) > 0 && img.complete !== false
}

/** FBX textures load after the model: wait for them, then drop any that never arrive. */
async function settleTextures(object: Object3D, say: (line: string) => void) {
  const materials: MeshStandardMaterial[] = []
  object.traverse((o) => {
    if (o instanceof Mesh) materials.push(...([] as MeshStandardMaterial[]).concat(o.material))
  })
  const slots = ['map'] as const
  const pending = () => materials.flatMap((m) => slots.map((k) => m[k]).filter((t): t is Texture => !!t && !hasImage(t)))
  for (let waited = 0; pending().length && waited < 20000; waited += 250) await new Promise((r) => setTimeout(r, 250))
  let dropped = 0
  for (const m of materials)
    for (const k of slots) {
      const t = m[k]
      if (t && !hasImage(t)) {
        m[k] = null
        dropped++
      }
    }
  if (dropped) say(`  (${dropped} texture(s) never loaded and were left out)`)
}

/**
 * Make a person light enough for a phone: FBX stores every triangle corner on its own,
 * so share identical vertices; save opaque colour maps as JPEG (see-through ones stay PNG).
 */
function slim(object: Object3D) {
  object.traverse((o) => {
    if (!(o instanceof Mesh)) return
    o.geometry.deleteAttribute('uv1')
    o.geometry.deleteAttribute('color')
    o.geometry = mergeVertices(o.geometry, 1e-4)
    for (const m of ([] as MeshStandardMaterial[]).concat(o.material)) {
      if (m.map) m.map.userData.mimeType = m.transparent || m.alphaTest > 0 ? 'image/png' : 'image/jpeg'
    }
  })
}

async function exportGlb(object: Object3D, animations: AnimationClip[] = []) {
  const result = await new GLTFExporter().parseAsync(object, { binary: true, animations, maxTextureSize: TEXTURE_MAX })
  return result as ArrayBuffer
}

async function save(name: string, data: ArrayBuffer) {
  const res = await fetch(`/__dev/save-person?name=${name}`, { method: 'POST', body: data })
  if (!res.ok) throw new Error(await res.text())
  return res.text()
}

export function PeopleConvert() {
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const say = (line: string) => setLog((l) => [...l, line])

  const run = async () => {
    setBusy(true)
    setLog([])
    const fbx = new FBXLoader()
    try {
      for (const model of MODELS) {
        say(`Loading ${model}.fbx…`)
        const person = await fbx.loadAsync(`${SOURCE}/${model}.fbx`)
        person.animations = []
        renameBones(person)
        person.traverse((o) => {
          const mesh = o as Mesh
          if (!(mesh instanceof Mesh)) return
          mesh.material = Array.isArray(mesh.material) ? mesh.material.map(toStandard) : toStandard(mesh.material)
        })
        await settleTextures(person, say)
        slim(person)
        say(await save(`${model}.glb`, await exportGlb(person)))
      }

      let skeleton: Object3D | null = null
      const clips: AnimationClip[] = []
      for (const name of CLIPS) {
        say(`Loading ${name}.fbx…`)
        const file = await fbx.loadAsync(`${SOURCE}/${name}.fbx`)
        const clip = file.animations[0]
        if (!clip) throw new Error(`${name}.fbx has no animation in it`)
        clip.name = name
        clips.push(stayInPlace(renameTracks(clip)))
        if (!skeleton) {
          renameBones(file)
          skeleton = file
        }
      }
      say(await save('clips.glb', await exportGlb(skeleton!, clips)))
      say('Done. Reload the home page to see the people on stage.')
    } catch (error) {
      say(`Stopped: ${error instanceof Error ? error.message : String(error)}`)
    }
    setBusy(false)
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-bone">
      <h1 className="type-display text-4xl">Convert Mixamo people</h1>
      <p className="mt-4 text-ash">
        Reads {MODELS.length + CLIPS.length} FBX files from <code>brand/3d/mixamo/</code> and saves small GLB files in{' '}
        <code>public/people/</code>.
      </p>
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="type-label mt-8 h-11 cursor-pointer rounded-sharp bg-signal px-5 text-sm disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? 'Converting…' : 'Convert'}
      </button>
      <ol aria-live="polite" className="mt-8 space-y-1 font-mono text-sm text-ash">
        {log.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ol>
    </main>
  )
}
