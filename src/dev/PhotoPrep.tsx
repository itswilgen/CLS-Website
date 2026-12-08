import { useState } from 'react'
import { photoWidths } from '../lib/gallery'

/**
 * Dev tool (/photo-prep, dev server only): turns CLS's event photos into small WebP files
 * for the gallery (public/events/<name>-<width>.webp). Each photo keeps its own shape (no crop),
 * and is saved at the standard widths, never wider than the original.
 * Drawing the photo again also drops its hidden details (EXIF), such as the GPS location.
 * Use real CLS photos only, with CLS's permission for guests' faces.
 */
const QUALITY = 0.82
const kebab = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

type Size = { width: number; height: number }
type Item = { file: File; url: string; name: string; alt: string; month: string; log: string; size?: Size }

async function readSize(file: File): Promise<Size> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const size = { width: bitmap.width, height: bitmap.height }
  bitmap.close()
  return size
}

async function encode(file: File, width: number) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const height = Math.round((width * bitmap.height) / bitmap.width)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  return new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', QUALITY))
}

export function PhotoPrep() {
  const [items, setItems] = useState<Item[]>([])
  const update = (i: number, change: Partial<Item>) => setItems((all) => all.map((it, j) => (j === i ? { ...it, ...change } : it)))

  const pick = (files: FileList | null) => {
    const picked = [...(files ?? [])].map((file) => ({
      file,
      url: URL.createObjectURL(file),
      name: kebab(file.name.replace(/\.[^.]+$/, '')),
      alt: '',
      month: '',
      log: '',
    }))
    setItems(picked)
    picked.forEach((it, i) => readSize(it.file).then((size) => update(i, { size })))
  }

  const save = async (i: number) => {
    const it = items[i]
    if (!/^[a-z0-9-]+$/.test(it.name)) return update(i, { log: 'Name: lowercase letters, numbers and dashes only.' })
    if (!it.size) return update(i, { log: 'Still reading the photo size. Try again.' })
    const done: string[] = []
    for (const w of photoWidths(it.size.width)) {
      const blob = await encode(it.file, w)
      if (!blob) return update(i, { log: 'Could not make the WebP.' })
      const res = await fetch(`/__dev/save-photo?name=${it.name}-${w}.webp`, { method: 'POST', body: blob })
      done.push(await res.text())
    }
    update(i, { log: done.join(' · ') })
  }

  const snippet = (it: Item) =>
    it.size
      ? `photo: { name: '${it.name}', alt: '${it.alt.replace(/'/g, "\\'")}', width: ${it.size.width}, height: ${it.size.height}, widths: [${photoWidths(it.size.width).join(', ')}]${it.month ? `, month: '${it.month}'` : ''} }`
      : 'Reading the photo size…'

  return (
    <main className="mx-auto max-w-4xl p-6 text-bone">
      <h1 className="type-display text-3xl">Photo prep (dev only)</h1>
      <p className="mt-2 text-sm text-ash">
        Pick real CLS event photos. Each one keeps its own shape and is saved in a few sizes to public/events. The GPS location
        and other hidden details are removed. Then paste the line shown into the gallery item in src/content/site.ts.
      </p>
      <input type="file" accept="image/*" multiple onChange={(e) => pick(e.target.files)} className="mt-6 text-sm" />
      <ul className="mt-8 flex flex-col gap-8">
        {items.map((it, i) => (
          <li key={it.url} className="flex gap-6 border-t border-line pt-6">
            <img src={it.url} alt="" className="h-auto w-40 shrink-0 self-start" />
            <div className="flex flex-1 flex-col gap-3 text-sm">
              <label className="flex flex-col gap-1">
                File name
                <input value={it.name} onChange={(e) => update(i, { name: kebab(e.target.value) })} className="bg-ink-800 px-3 py-2" />
              </label>
              <label className="flex flex-col gap-1">
                Alt text (what the photo shows, for people who cannot see it)
                <input value={it.alt} onChange={(e) => update(i, { alt: e.target.value })} className="bg-ink-800 px-3 py-2" />
              </label>
              <label className="flex flex-col gap-1">
                Month and year (for example May 2026)
                <input value={it.month} onChange={(e) => update(i, { month: e.target.value })} className="bg-ink-800 px-3 py-2" />
              </label>
              <button type="button" onClick={() => save(i)} className="w-fit cursor-pointer underline">
                Save sizes{it.size ? ` (${photoWidths(it.size.width).join(', ')} px)` : ''}
              </button>
              <p aria-live="polite" className="text-ash">
                {it.log}
              </p>
              <code className="bg-ink-900 p-2 text-xs break-all">{snippet(it)}</code>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
