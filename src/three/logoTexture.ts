import { SRGBColorSpace, TextureLoader, type Texture } from 'three'

let logoTexture: Texture | null = null
const waiting = new Set<() => void>()

/** The official logo as one shared texture, loaded once (LED wall and speaker badges). */
export function getLogoTexture(onLoad: () => void) {
  if (!logoTexture) {
    logoTexture = new TextureLoader().load('/brand/cls-logo.svg', () => {
      waiting.forEach((fn) => fn())
      waiting.clear()
    })
    logoTexture.colorSpace = SRGBColorSpace
    logoTexture.anisotropy = 4
  }
  if (!logoTexture.image) waiting.add(onLoad)
  return logoTexture
}
