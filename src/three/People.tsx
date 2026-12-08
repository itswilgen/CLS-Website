import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AnimationMixer, Box3, Group, MeshStandardMaterial, Vector3, type AnimationClip, type Mesh, type Object3D } from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { fitClip } from './fitClip'
import { CLIPS, crowdCast, fitScale, MODELS, PEOPLE_URL, shouldLoadPeople, type Clip, type Model } from './peopleCast'
import { peopleStatus } from './peopleStatus'
import type { ShowClock } from './showClock'
import { easeOut, FLOOR, type Layout } from './stageLayout'
import { stageAt, stagger, type Progress } from './stageTimeline'

type Loaded = { models: Record<Model, GLTF>; clips: Record<Clip, AnimationClip>; clipHips: number }

const HIPS = 'mixamorigHips'

let loading: Promise<Loaded | null> | null = null

/** Loads the converted people once. Any missing file: null, and the stage keeps its silhouettes. */
function loadPeople() {
  loading ??= (async () => {
    const loader = new GLTFLoader()
    try {
      const [models, clipFile] = await Promise.all([
        Promise.all(MODELS.map((m) => loader.loadAsync(`${PEOPLE_URL}/${m}.glb`))),
        loader.loadAsync(`${PEOPLE_URL}/clips.glb`),
      ])
      const clips = Object.fromEntries(CLIPS.map((c) => [c, clipFile.animations.find((a) => a.name === c)]))
      const clipHips = clipFile.scene.getObjectByName(HIPS)?.position.y
      if (Object.values(clips).some((c) => !c) || !clipHips) return null
      return {
        clipHips,
        models: Object.fromEntries(MODELS.map((m, i) => [m, models[i]])) as Record<Model, GLTF>,
        clips: clips as Record<Clip, AnimationClip>,
      }
    } catch {
      return null
    }
  })()
  return loading
}

type Actor = { root: Group; mixer: AnimationMixer; offset: number }

/** One person: a copy of the model, scaled to a real height, playing one move. */
function makeActor(gltf: GLTF, clip: AnimationClip, clipHips: number, scale: number, offset: number): Actor {
  const body = cloneSkinned(gltf.scene)
  const bodyHips = body.getObjectByName(HIPS)?.position.y ?? clipHips
  const height = new Box3().setFromObject(body).getSize(new Vector3()).y
  body.traverse((o: Object3D) => {
    const mesh = o as Mesh
    if (!mesh.isMesh) return
    mesh.frustumCulled = false // the moves take arms outside the T-pose box
    // a touch of roughness so stage light reads as fabric and skin, not plastic
    if (mesh.material instanceof MeshStandardMaterial) mesh.material.roughness = Math.max(mesh.material.roughness, 0.7)
  })
  const root = new Group()
  root.add(body)
  root.scale.setScalar(fitScale(height) * scale)
  const mixer = new AnimationMixer(body)
  mixer.clipAction(fitClip(clip, bodyHips / clipHips)).play()
  return { root, mixer, offset }
}

/**
 * The real DJ behind the booth and real people in the front row (Mixamo).
 * They move on the show clock, so Pause show freezes them too.
 * Until the files load (or if they are missing) the flat silhouettes stay.
 */
export function People({ layout, progress, clock, djZ }: { layout: Layout; progress: Progress; clock: ShowClock; djZ: number }) {
  const invalidate = useThree((st) => st.invalidate)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const cast = useMemo(() => crowdCast(layout), [layout])

  // the download starts when the scroll reaches layout.peopleFrom (checked every frame below)
  const asked = useRef(false)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const askForPeople = () => {
    asked.current = true
    loadPeople().then((result) => {
      if (!alive.current || !result) return
      setLoaded(result)
      invalidate()
    })
  }

  const actors = useMemo(() => {
    if (!loaded) return null
    const dj = makeActor(loaded.models.dj, loaded.clips['dj-move'], loaded.clipHips, 1, 0)
    dj.root.position.set(0, FLOOR, djZ)
    const crowd = cast.map((p) => {
      const a = makeActor(loaded.models[p.model], loaded.clips[p.clip], loaded.clipHips, p.scale, p.offset)
      a.root.position.set(p.x, FLOOR, p.z)
      a.root.rotation.y = p.turn
      return a
    })
    return { dj, crowd }
  }, [loaded, cast, djZ])

  useEffect(() => {
    if (!actors) return
    peopleStatus.ready = true
    return () => {
      peopleStatus.ready = false
      for (const a of [actors.dj, ...actors.crowd]) a.mixer.stopAllAction()
    }
  }, [actors])

  const djGroup = useRef<Group>(null)
  const crowdGroup = useRef<Group>(null)

  useFrame(() => {
    if (!asked.current && shouldLoadPeople(progress.get(), layout)) askForPeople()
    if (!actors) return
    const { lights, crowd } = stageAt(progress.get())
    const t = clock.time
    if (djGroup.current) djGroup.current.visible = lights > 0
    if (lights > 0) actors.dj.mixer.setTime(t)
    if (crowdGroup.current) crowdGroup.current.visible = crowd > 0
    if (crowd === 0) return
    actors.crowd.forEach((a, i) => {
      const rise = easeOut(stagger(crowd, i, actors.crowd.length, 0.6))
      a.root.position.y = FLOOR - 1.9 * (1 - rise)
      a.mixer.setTime(t + a.offset)
    })
  })

  if (!actors) return null
  return (
    <>
      <group ref={djGroup} visible={false}>
        <primitive object={actors.dj.root} />
      </group>
      <group ref={crowdGroup} visible={false}>
        {actors.crowd.map((a, i) => (
          <primitive key={i} object={a.root} />
        ))}
      </group>
    </>
  )
}
