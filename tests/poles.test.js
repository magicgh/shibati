import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Vector3 } from 'three'
import { ExtendedTriangle } from 'three-mesh-bvh'
import { World } from '../src/world.js'
import { M, rng } from '../src/math.js'
import { pole } from '../src/props.js'
import { connectPoles, houseFeed, serviceDrop, stairService, wallCable } from '../src/poleNetwork.js'

function record(w) {
  const faces = []
  const emit = w.emit
  w.emit = function(a, b, c, d, m, colour, shade, uv, normals) {
    faces.push({ pts:[a,b,c,d], m, lod:this.lod, normals })
    emit.call(this, a, b, c, d, m, colour, shade, uv, normals)
  }
  return faces
}

const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]))
const centre = points => [0, 1, 2].map(i => points.reduce((sum, p) => sum + p[i], 0) / points.length)

function checkCables(faces, from, to) {
  // Check real end rings, including their offsets on a rotated pole. Also
  // ensure that every subsequent ring reuses the previous one exactly.
  const sides = 4, perWire = faces.length / from.length
  assert.ok(perWire >= sides * 2 && perWire % sides === 0)
  for (let i = 0; i < from.length; i++) {
    const q = faces.slice(i * perWire, (i + 1) * perWire)
    const entry = centre(q.slice(0, sides).map(a => a.pts[0]))
    const exit = centre(q.slice(-sides).map(a => a.pts[3]))
    assert.ok(distance(entry, from[i]) < 1e-8)
    assert.ok(distance(exit, to[i]) < 1e-8)
    for (let j = sides; j < q.length; j++) {
      assert.deepEqual(q[j].pts[0], q[j - sides].pts[3])
      assert.deepEqual(q[j].pts[1], q[j - sides].pts[2])
    }
  }
}

test('the tapered concrete shell has no open edge or inverted course, even with all close detail culled', () => {
  for (let i = 0; i <= 18; i += 2) {
    const w = new World()
    const faces = record(w)
    const f = w.root.child(3.7, -i * 2, 4.6 + i, i * .312)
    const height = 6.24 + i * .095
    const site = pole(f, height, i, i % 4 ? -1 : 1)
    assert.equal(w.solids.length, 1)
    const shell = faces.filter(q => q.lod === 0 && q.m === M.concrete && q.normals)
    assert.ok(shell.length > 50)
    const ys = shell.flatMap(q => q.pts.map(a => a[1]))
    assert.ok(Math.min(...ys) < f.y - .1)
    assert.equal(Math.max(...ys), f.y + height)
    const edges = new Map()
    for (const { pts } of shell) {
      if (pts[2] !== pts[3]) {
        assert.ok(pts[0][1] < pts[3][1])
        assert.ok(pts[1][1] < pts[2][1])
      }
      for (let k = 0; k < 4; k++) {
        const a = pts[k].join(','), b = pts[(k + 1) % 4].join(',')
        if (a === b) continue
        const id = [a, b].sort().join('|')
        edges.set(id, (edges.get(id) || 0) + 1)
      }
    }
    for (const [edge, count] of edges) assert.equal(count, 2, edge)
    const metal = faces.filter(q => q.m === M.metal && q.lod === 0)
    for (const tip of site.pins) assert.ok(metal.some(q => q.pts.some(p => distance(p, tip) < .023)))
    assert.ok(faces.every(q => q.pts.every(p => p.every(Number.isFinite))))
  }
})

test('all six sloping spans run from pin to pin after a change of street bearing', () => {
  const w = new World()
  const a = pole(w.root.child(-1.3, -7, 12, -.33), 6.741, 2, -1)
  const b = pole(w.root.child(3.5, -11.37, 30, .59), 7.13, 4, 1)
  const faces = record(w)
  connectPoles(w.root, a, b)
  assert.equal(a.pins.length, 6)
  assert.equal(b.pins.length, 6)
  assert.ok(faces.every(q => q.lod === 0))
  checkCables(faces, a.pins, b.pins)
})

test('the two inner wires pass beside the concrete shaft on both sides of a bend', () => {
  const triangles = ({ pts }) => {
    const [a,b,c,d] = pts.map(p => new Vector3(...p))
    return [new ExtendedTriangle(a,b,c), new ExtendedTriangle(a,c,d)]
  }
  for (const side of [-1,1]) {
    const w = new World(), faces = record(w)
    const a = pole(w.root.child(0, 0, 0, -side * .29), 7.38, 2, side)
    const shell = faces.filter(q => q.lod === 0 && q.m === M.concrete && q.normals &&
      q.pts.some(p => p[1] > 5)).flatMap(triangles)
    assert.ok(shell.length)
    const b = pole(w.root.child(0, -4.89, 28), 7.01, 4, -side)
    faces.length = 0
    connectPoles(w.root, a, b)
    const n = faces.length / a.pins.length
    for (const q of faces.filter((_,i) => i % n < 4).flatMap(triangles)) {
      assert.ok(!shell.some(body => q.intersectsTriangle(body, null, true)))
    }
  }
})

function assertSpaced(faces, sides, count, gap) {
  const cable = faces.filter(q => q.m === M.plain)
  const length = cable.length / count
  assert.ok(length > 2 * sides && length % sides === 0)
  for (let i = length; i < cable.length; i += sides) {
    const wireY = k => centre(cable.slice(k, k + sides).map(q => q.pts[3]))[1]
    assert.ok(Math.abs(wireY(i) - wireY(i - length)) > gap)
  }
}

test('parallel façade and cross-street wires keep separate grooves and do not cross', () => {
  const w = new World(), faces = record(w)
  const a = w.root.child(-2, 4, 9, -1.57), b = w.root.child(3, 3, 11, 1.57)
  serviceDrop(a, b, [.36,.88,.38,.87].map(drop => ({ drop, radius:.021 })))
  assertSpaced(faces, 4, 4, .045)
  faces.length = 0
  for (let i = 0; i < 3; i++) {
    wallCable(a, 4.47, 3.7 + .08 * i, 3.92 - .14 * i, i === 1 ? .35 : .04,
      .019, i, 3, { shop:0, room:'noodles' })
  }
  assertSpaced(faces, 3, 3, .04)
})

test('a house feed finds an upper wall on a landing with several addresses', () => {
  const w = new World(), faces = record(w)
  const landing = { x1:-1, x2:2, z1:15, z2:27, z:21 }
  const block = (z, levels) => ({ door:[-1.048, 0, z, -Math.PI / 2], z1:z-2, z2:z+2, levels })
  w.mapBlocks = [block(17, 3), block(21, 1), block(25, 2)]
  houseFeed(w.root.child(1, 4.26, 23.6, Math.PI / 2), landing, 1, -1, 3.72)
  const end = centre(faces.filter(q => q.m === M.plain).slice(-4).map(q => q.pts[3]))
  const wall = w.root.child(...w.mapBlocks[2].door)
  assert.ok(distance(end, wall.at(-2 + .267, 3.72, -.326)) < 1e-8)
})

test('wall spans use the insulator grooves and do not end in midair beside an open terrace', () => {
  const w = new World()
  w.mapBlocks = []
  const faces = record(w)
  const wires = [{drop:.32, radius:.011}, {drop:.26, radius:.008}]
  stairService(w, { i:0, x1:-1, x2:2, z1:4, z2:9 }, wires)
  assert.equal(faces.length, 0)
  const a = w.root.child(-1.7, 3.8, 10, -.863), b = w.root.child(3, 3.1, 13, 1.457)
  serviceDrop(a, b, wires, .237)
  const pins = wall => [wall.at(0, 0, -.237), wall.at(0, .114, -.237)]
  checkCables(faces.filter(q => q.m === M.plain), pins(a), pins(b))
})

test('pole bills are unique, fully covered by the local pen contours and independent of the street seed', () => {
  const w = new World(12), sequence = rng(12)
  const ink = readFileSync(new URL('../public/ink/pen.svg', import.meta.url), 'utf8')
  const glyphs = new Set([...ink.matchAll(/id="u([a-fA-F0-9]+)"/g)].map(m => String.fromCodePoint(parseInt(m[1], 16))))
  const counts = []
  for (let i = 0; i <= 18; i += 2) {
    const start = w.labels.length
    pole(w.root.child(1.5, 0, i * 9), 7.31, i, i % 4 ? -1 : 1)
    counts.push(w.labels.slice(start).filter(q => q.key?.startsWith('pole:bill:')).length)
    for (let j = 0; j < 3; j++) sequence()
  }
  assert.equal(w.random(), sequence())
  assert.ok(counts.includes(0) && counts.includes(1) && Math.max(...counts) >= 3)
  const bills = w.labels.filter(q => q.key?.startsWith('pole:bill:'))
  assert.equal(new Set(bills.map(q => q.key)).size, bills.length)
  assert.equal(w.labels.filter(q => q.key === 'pole:training').length, 1)
  for (const {key, label, paint} of w.labels) {
    if (!key?.startsWith('pole:')) continue
    assert.equal(typeof paint, 'function')
    assert.match(label, /^[\u4e00-\u9fff ]+$/u)
    for (const ch of label.replaceAll(' ', '')) assert.ok(glyphs.has(ch), ch)
  }
})
