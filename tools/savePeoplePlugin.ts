import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/**
 * Dev server only: lets the /people-convert page save the converted GLB files
 * into public/people/. Plain file names only, nothing outside that folder.
 */
export function savePeople(root: string): Plugin {
  const dir = join(root, 'public', 'people')
  return {
    name: 'cls-save-people',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/save-person', (req, res) => {
        const name = new URL(req.url ?? '', 'http://dev').searchParams.get('name') ?? ''
        if (req.method !== 'POST' || !/^[a-z0-9-]+\.glb$/.test(name)) {
          res.statusCode = 400
          res.end('POST a .glb with ?name=plain-name.glb')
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
    },
  }
}
