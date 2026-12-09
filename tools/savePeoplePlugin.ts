import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/** Dev endpoints and where they save: plain file names only, nothing outside the folder. */
const TARGETS = [
  { path: '/__dev/save-person', folder: 'people', ext: 'glb' }, // /people-convert
  { path: '/__dev/save-still', folder: 'stills', ext: 'webp' }, // /hero-still
  { path: '/__dev/save-photo', folder: 'events', ext: 'webp' }, // /photo-prep
  { path: '/__dev/save-root-jpg', folder: '.', ext: 'jpg' }, // /share-image: share.jpg
  { path: '/__dev/save-root-png', folder: '.', ext: 'png' }, // /share-image: apple-touch-icon.png
  { path: '/__dev/save-brand-png', folder: 'brand', ext: 'png' }, // /share-image: cls-logo-512.png
] as const

/**
 * Dev server only: lets the dev tool pages save what they make into public/
 * (converted people as GLB, hero still pictures and event photos as WebP).
 */
export function savePeople(root: string): Plugin {
  return {
    name: 'cls-save-people',
    apply: 'serve',
    configureServer(server) {
      for (const { path, folder, ext } of TARGETS) {
        const dir = join(root, 'public', folder)
        const plainName = new RegExp(`^[a-z0-9-]+\\.${ext}$`)
        server.middlewares.use(path, (req, res) => {
          const name = new URL(req.url ?? '', 'http://dev').searchParams.get('name') ?? ''
          if (req.method !== 'POST' || !plainName.test(name)) {
            res.statusCode = 400
            res.end(`POST a .${ext} with ?name=plain-name.${ext}`)
            return
          }
          const chunks: Buffer[] = []
          req.on('data', (c: Buffer) => chunks.push(c))
          req.on('end', () => {
            mkdirSync(dir, { recursive: true })
            const data = Buffer.concat(chunks)
            writeFileSync(join(dir, name), data)
            res.end(`saved ${name} (${Math.round(data.length / 1024)} KB)`)
          })
        })
      }
    },
  }
}
