// Optional dense QA. Sample the actual render triangles independently of the
// walker's floor and collision metadata. Run with node tests/routes-geometry.js
import { pathToFileURL } from 'node:url'
import { Ray, Triangle, Vector3 } from 'three'
import { district } from '../src/district.js'
import { Walker } from '../src/nav.js'
import { M, stride } from '../src/math.js'

const materialNames = Object.keys(M)
const eyeRadius = .065
const down = new Ray(new Vector3(), new Vector3(0, -1, 0))

function surfaces(world, triangle, inspect) {
  const {a,b,c} = triangle
  for (const group of world.groups) {
    if (group.lod < 0 || group.npc) continue
    const v = group.buffer
    for (let k = 0; k < v.length; k += 4*stride) {
      const mat = v[k+8]
      // The two alpha-tested foliage quads are transparent except at leaves.
      if (mat === M.ivy || mat === M.leaf) continue
      a.fromArray(v,k)
      b.fromArray(v,k+stride)
      c.fromArray(v,k+2*stride)
      inspect(mat)
      b.copy(c)
      c.fromArray(v,k+3*stride)
      inspect(mat)
    }
  }
}

export function inspectRoutes(world, spacing = .1) {
  const walker = new Walker(world)
  const x0 = Math.floor(Math.min(...world.patches.map(p => p.x1)))
  const z0 = Math.floor(Math.min(...world.patches.map(p => p.z1)))
  const cols = Math.ceil((Math.max(...world.patches.map(p => p.x2)) - x0) / spacing)
  const rows = Math.ceil((Math.max(...world.patches.map(p => p.z2)) - z0) / spacing)
  const floor = new Float32Array(rows * cols).fill(NaN)
  const eye = new Float32Array(rows * cols)
  const supported = new Uint8Array(rows * cols)
  const clips = new Uint8Array(rows * cols)
  let total = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + c * spacing, z = z0 + r * spacing, k = r * cols + c
      if (!walker.valid(x, z)) continue
      floor[k] = walker.height(x, z, true)
      eye[k] = walker.height(x, z) + 1.58
      total++
    }
  }

  const triangle = new Triangle(), hit = new Vector3(), p = new Vector3()
  const {a,b,c} = triangle
  function inspect(mat) {
    const left = Math.max(0, Math.ceil((Math.min(a.x,b.x,c.x)-eyeRadius-x0)/spacing))
    const right = Math.min(cols-1, Math.floor((Math.max(a.x,b.x,c.x)+eyeRadius-x0)/spacing))
    const top = Math.max(0, Math.ceil((Math.min(a.z,b.z,c.z)-eyeRadius-z0)/spacing))
    const bottom = Math.min(rows-1, Math.floor((Math.max(a.z,b.z,c.z)+eyeRadius-z0)/spacing))
    const low = Math.min(a.y,b.y,c.y), high = Math.max(a.y,b.y,c.y)
    for (let r = top; r <= bottom; r++) for (let col = left; col <= right; col++) {
      const k = r*cols + col
      if (!Number.isFinite(floor[k])) continue
      const x = x0 + col*spacing, z = z0 + r*spacing
      if (!supported[k] && low <= floor[k] + .07 && high >= floor[k] - .07) {
        down.origin.set(x, floor[k]+.07, z)
        if (down.intersectTriangle(a,b,c,false,hit) && hit.y >= floor[k]-.07) supported[k] = 1
      }
      if (low > eye[k]+eyeRadius || high < eye[k]-eyeRadius) continue
      p.set(x,eye[k],z)
      triangle.closestPointToPoint(p, hit)
      if (p.distanceToSquared(hit) < eyeRadius*eyeRadius) clips[k] = mat+1
    }
  }
  surfaces(world, triangle, inspect)
  const missing = [], blocked = []
  for (let k = 0; k < floor.length; k++) {
    if (!Number.isFinite(floor[k]) || (supported[k] && !clips[k])) continue
    const x = x0 + (k%cols)*spacing, z = z0 + Math.floor(k/cols)*spacing
    if (!supported[k]) missing.push({x,z})
    if (clips[k]) blocked.push({x,z,material:materialNames[clips[k]-1]})
  }
  return {total, missing, blocked}
}

// Stand just inside every outside edge. A visible curb, wall or railing
// should explain why movement stops, even on an elevated side connector.
export function inspectEdges(world, spacing = .15) {
  const walker = new Walker(world), probes = [], bins = new Map()
  const reach = .86
  const key = (x,z) => Math.floor(x)*65536 + Math.floor(z)
  for (const p of world.patches) {
    for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const from = dx ? p.z1 : p.x1, to = dx ? p.z2 : p.x2
      for (let u = from+spacing/2; u < to; u += spacing) {
        const ex = dx ? (dx > 0 ? p.x2 : p.x1) : u
        const ez = dz ? (dz > 0 ? p.z2 : p.z1) : u
        const x = ex-dx*.225, z = ez-dz*.225
        if (!walker.valid(x,z) || walker.region(ex+.026*dx,ez+.026*dz)) continue
        const point = {x,z,y:walker.height(x,z),dx,dz,hit:false}
        probes.push(point)
        // Cardinal segments shorter than a metre touch at most two cells.
        for (const id of new Set([key(x,z),key(x+dx*reach,z+dz*reach)])) {
          if (!bins.has(id)) bins.set(id,[])
          bins.get(id).push(point)
        }
      }
    }
  }
  const ray = new Ray(), hit = new Vector3(), triangle = new Triangle()
  const {a,b,c} = triangle
  surfaces(world, triangle, () => {
    const low = Math.min(a.y,b.y,c.y), high = Math.max(a.y,b.y,c.y)
    if (low === high) return
    const l = Math.min(a.x,b.x,c.x), r = Math.max(a.x,b.x,c.x)
    const t = Math.min(a.z,b.z,c.z), u = Math.max(a.z,b.z,c.z)
    for (let i = Math.floor(l); i <= r; i++) for (let j = Math.floor(t); j <= u; j++) {
      const bucket = bins.get(key(i,j))
      if (!bucket) continue
      for (const p of bucket) {
        if (p.hit || (p.dx ? p.z<t || p.z>u : p.x<l || p.x>r)) continue
        for (const height of [.08,.2,.43,.78,1.15,1.5]) {
          if (p.y+height < low || p.y+height > high) continue
          ray.origin.set(p.x,p.y+height,p.z)
          ray.direction.set(p.dx,0,p.dz)
          if (ray.intersectTriangle(a,b,c,false,hit) && hit.distanceTo(ray.origin) <= reach) {
            p.hit = true
            break
          }
        }
      }
    }
  })
  return {total:probes.length, unguarded:probes.filter(p => !p.hit)}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const world = district(2012, undefined, [], process.argv.includes('--mobile')), fine = process.argv.includes('--fine')
  const {total, missing, blocked} = inspectRoutes(world, fine ? .05 : .1)
  const {total:edges, unguarded} = inspectEdges(world, fine ? .025 : .15)
  console.log({total, unsupported:missing.length, eyeClips:blocked.length, edges, unguarded:unguarded.length})
  const rounded = ({x,z,...other}) => ({x:+x.toFixed(3), z:+z.toFixed(3), ...other})
  if (unguarded.length) console.table(unguarded.slice(0,12).map(rounded))
  if (missing.length) console.table(missing.slice(0,12).map(rounded))
  const examples = new Map()
  for (const item of blocked) {
    const key = item.material+':'+Math.round(item.x/2)+':'+Math.round(item.z/2)
    if (!examples.has(key)) examples.set(key, {...item,count:0})
    examples.get(key).count++
  }
  if (examples.size) console.table([...examples.values()].sort((a,b) => b.count-a.count).slice(0,12).map(rounded))
  if (missing.length || blocked.length || unguarded.length) process.exitCode = 1
}
