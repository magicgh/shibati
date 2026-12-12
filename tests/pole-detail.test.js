import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { World } from '../src/world.js'
import { M, rng } from '../src/math.js'
import { oldPole } from '../src/poles.js'
import { houciService } from '../src/poleHouci.js'

function centre(faces, corner) {
  return [0,1,2].map(d => faces.reduce((n,q) => n + q[corner][d], 0) / faces.length)
}

test('the six Houci feeders turn with the street and miss every concrete shaft', () => {
  const w = new World(970), r = rng(970)
  const f = w.root.child(12, -5.86, 32.3, .72)
  const spans = []
  const metal = []
  w.emit = function(a,b,c,d,m,color) {
    if (this.lod !== 0) return
    if (m === M.plain && color === 0x272625) spans.push([a,b,c,d])
    if (m === M.metal) metal.push(a)
  }
  const posts = houciService(f)
  assert.equal(w.random(), r())
  assert.equal(posts.length, 6)
  assert.equal(w.utilityPoles, undefined)
  assert.equal(w.solids.length, 6)
  for (const p of posts) {
    assert.equal(p.pins.length, 6)
    for (const [x,y,z] of p.pins) {
      assert.ok(metal.some(q => Math.hypot(q[0]-x,q[1]-y,q[2]-z)<.04))
    }
  }
  const n = spans.length / (posts.length - 1) / 6
  assert.ok(n >= 12 && n % 4 === 0)
  for (let i=0; i<posts.length-1; i++) for (let j=0; j<6; j++) {
    const start = (i*6+j)*n, end = start+n
    const a = centre(spans.slice(start,start+4),0)
    const b = centre(spans.slice(end-4,end),3)
    for (let d=0; d<3; d++) {
      assert.ok(Math.abs(a[d]-posts[i].pins[j][d])<1e-8)
      assert.ok(Math.abs(b[d]-posts[i+1].pins[j][d])<1e-8)
    }
    for (let k=start; k<end; k++) {
      if (k > start+3) {
        assert.deepEqual(spans[k][0],spans[k-4][3])
        assert.deepEqual(spans[k][1],spans[k-4][2])
      }
      for (const q of [posts[i],posts[i+1]]) {
        // The shaft leans only in the local z direction. Project onto
        // each post's arm so the test also covers rotated street frames.
        for (const [x,,z] of spans[k]) {
          const sideways = (x-q.x)*Math.cos(q.angle) - (z-q.z)*Math.sin(q.angle)
          if (Math.hypot(x-q.x,z-q.z)<.53) assert.ok(Math.abs(sideways)>.126)
        }
      }
    }
  }
})

test('paper silhouettes retain positive, in-tile UV triangles through folds and tears', () => {
  const random = rng(42979)
  for (let run=0; run<6; run++) {
    const w = new World()
    let faces = 0
    w.emit = (a,b,c,d,m,colour,shade,uv) => {
      if (m !== M.sticker || uv.length !== 8) return
      const id = Math.floor(uv[0])
      assert.match(w.labels[id].key,/^pole:bill:/)
      const u = i => uv[i*2]-id, v = i => uv[i*2+1]
      for (let i=0; i<4; i++) assert.ok(u(i)>0 && u(i)<1 && v(i)>0 && v(i)<1)
      for (const j of [1,2]) {
        const area = (u(j)-u(0))*(v(j+1)-v(0)) - (u(j+1)-u(0))*(v(j)-v(0))
        assert.ok(area>1e-7, w.labels[id].key)
      }
      faces++
    }
    for (let i=0;i<32;i+=2) {
      const f = w.root.child(random(-12,12),random(-35,0),random(0,252),random(-2.2,2.2))
      oldPole(f,random(5.7,7.8),i,i%4?1:-1)
    }
    assert.ok(faces>500)
    const bills = w.labels.filter(q => q.key?.startsWith('pole:bill:'))
    assert.equal(bills.length,new Set(bills.map(q => q.label)).size)
    assert.ok(bills.some(q => q.label.includes('钟点工')))
    // Do not grow the atlas beyond the previous allocation for ten poles,
    // even with the extra handbills installed on the lower street.
    const pixels = bills.reduce((sum,q) => sum+(q.widthPx+12)*(q.heightPx+12),0)
    assert.ok(pixels<=601771)
  }
})

test('the mover’s torn contacts are physical slits attached to one sheet', () => {
  const w = new World()
  const sheet = [], tabs = [], free = []
  w.emit = (a,b,c,d,m,colour,shade,uv) => {
    if (m !== M.sticker || uv.length !== 8 || w.labels[Math.floor(uv[0])].key !== 'pole:bill:搬家') return
    if (uv[1] === .256) sheet.push(a,b)
    if (uv[5] === .256) tabs.push(d,c)
    if (Math.max(uv[1],uv[3]) < .05) free.push(uv[0],uv[2])
  }
  oldPole(w.root,7.28,0,-1)
  assert.ok(tabs.length>8)
  assert.deepEqual(sheet,tabs)
  const gaps = free.slice(1).filter((u,i) => u-free[i]>.001)
  assert.ok(gaps.length>=2)
})

test('all additional pole copy exists in the bundled lettering sheets', () => {
  const w = new World()
  houciService(w.root)
  for (const hand of ['pen','paint','brush']) {
    const ink = readFileSync(new URL('../public/ink/'+hand+'.svg',import.meta.url),'utf8')
    const glyphs = new Set([...ink.matchAll(/id="u([a-fA-F0-9]+)"/g)].map(m=>String.fromCodePoint(parseInt(m[1],16))))
    for(const card of w.labels) for (const c of card.label.replaceAll(' ','')) assert.ok(glyphs.has(c),hand+' '+c)
  }
})
