import { M } from '../math.js'
import { addCard } from '../inkAtlas.js'

// All packages are sheets in the existing sign texture. A single registration
// also covers packets that only appear after a change of season or opening hour.
const designs = new Map()
const worlds = new WeakMap()

export function card(id, label, widthPx, heightPx, paint, bg = 0xf4e9cf) {
  // A dev server can evaluate one module twice after a hot update. The same
  // sheet registered again is replaced; a second design under one id is not.
  const prior = designs.get(id)
  if (!id || typeof id !== 'string' || prior && (prior.label !== label ||
      prior.widthPx !== widthPx || prior.heightPx !== heightPx || prior.bg !== bg))
    throw new TypeError('Invalid or duplicate product sheet ' + id)
  const key = 'cq4/' + id
  if (typeof paint !== 'function' && typeof paint !== 'string')
    throw new TypeError('Missing package drawing ' + key)
  const draw = typeof paint === 'function' ? (ctx, w, h) => {
    ctx.save()
    ctx.fillStyle = '#' + bg.toString(16).padStart(6, '0')
    ctx.fillRect(0, 0, w, h)
    paint(ctx, w, h)
    ctx.restore()
  } : undefined
  addCard(key, widthPx, heightPx, draw || paint)
  designs.set(id, {
    key, label, kind:'vector', bg, fg:0x453323,
    widthPx, heightPx, w:widthPx, h:heightPx, paint:draw
  })
  return id
}

// The static district uses integer sign indices during construction. Rebuilt
// inventory and hotpot tables need final, already packed coordinates instead.
export function bindPrint(f, signs) {
  const w = f.w
  if (worlds.get(w)?.signs !== signs) worlds.set(w, { signs, tiles:new Map() })
}
function tile(w, id, art) {
  let cached = worlds.get(w)
  if (!cached) worlds.set(w, cached = { signs:null, tiles:new Map() })
  const { tiles, signs } = cached
  if (tiles.has(id)) return tiles.get(id)
  const atlas = signs || w.printed
  let region
  if (atlas) {
    region = atlas.cards?.get(art.key)
    if (!region) {
      const slot = atlas.labels?.find(s => s.key === art.key)
      if (slot && atlas.width && atlas.height) region = [
        (slot.x+.5)/atlas.width, (slot.y+.5)/atlas.height,
        (slot.widthPx-1)/atlas.width, (slot.heightPx-1)/atlas.height
      ]
    }
  } else {
    const ix = w.labels.push(art)-1
    const u = .5/art.widthPx, v = .5/art.heightPx
    region = [ix+u, v, 1-2*u, 1-2*v]
  }
  tiles.set(id, region)
  return region
}

// Normalized rectangles use a bottom-left origin, also when a printed band
// crosses several facets. Reversed UVs are useful for the underside of folds.
export function ink(f, id, u=0, v=0, w=1, h=1) {
  const art = designs.get(id)
  if (!art) throw new Error('Unknown package drawing ' + id)
  const region = tile(f.w, id, art)
  if (!region) return [M.cloth, art.bg, [0,0,1,1]]
  const [x,y,a,b] = region
  return [M.sign, 0xffffff, [x+u*a, y+v*b, w*a, h*b]]
}
export function skin(f, id, points, shade=1, u=0, v=0, w=1, h=1) {
  const [m,c,uv] = ink(f,id,u,v,w,h)
  f.face(...points,m,c,shade,uv)
}
export function panel(f, id, x, y, z, w, h, shade=1) {
  const [m,c,uv] = ink(f,id)
  f.panel(x,y,z,w,h,m,c,shade,uv)
}
