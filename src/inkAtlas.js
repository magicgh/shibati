import { loadHandwriting } from './handwriting.js'
// Special cards share the same atlas as static shop boards. Register once at
// module evaluation, before the street is built. No texture uploads per frame.
export const specialCards = new Map()

export function addCard(key, widthPx, heightPx, artwork) {
  if (typeof key !== 'string' || !key ||
      !Number.isInteger(widthPx) || !Number.isInteger(heightPx) ||
      widthPx < 1 || heightPx < 1 || widthPx > 2032 || heightPx > 2032)
    throw new TypeError('Invalid artwork key or size')
  specialCards.set(key, { key, widthPx, heightPx, artwork })
}

// World panels use bottom-left UV coordinates and an inset to prevent a
// bilinear sample straying into an adjacent atlas tile.
export function cardUV(signs, key) {
  return signs?.cards?.get(key) ?? null
}

const sheets = new Map(['noodles', 'barber', 'teahouse', 'menu', 'vendors', 'chalk', 'market', 'lanes'].map(k => ['ink:' + k, k + '.svg']))

function decode(source) {
  const img = new Image()
  img.decoding = 'async'
  img.src = globalThis.__ink?.(source)??source
  return img.decode().then(() => img)
}

// Static calligraphy sheets and original vector illustrations are decoded in
// parallel with street layout. A missing sheet falls back to local lettering.
export async function loadInk() {
  const images = new Map()
  if (typeof Image === 'undefined') return images
  const jobs = [loadHandwriting(import.meta.env?.BASE_URL ?? './').catch(e=>console.warn(e))]
  const load = (key, source) => jobs.push(
    decode(source).then(img => images.set(key, img)).catch(() => {})
  )
  for (const [key, file] of sheets) {
    load(key, (import.meta.env?.BASE_URL ?? './') + 'ink/' + file)
  }
  for (const { key, artwork } of specialCards.values()) {
    if (typeof artwork === 'string')
      load(key, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(artwork))
  }
  await Promise.all(jobs)
  return images
}
