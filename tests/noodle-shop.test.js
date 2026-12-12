import assert from 'node:assert/strict'
import test from 'node:test'
import { inventory } from '../src/activity.js'
import { calendar, weather } from '../src/climate.js'
import { specialCards } from '../src/inkAtlas.js'
import { Walker } from '../src/nav.js'
import { canteen } from '../src/room.js'
import { World } from '../src/world.js'

// Same width, depth and orientation as the first landing. Exercise the actual
// furnishings and service logic without rebuilding the rest of the district.
const world = new World()
const room = world.root.child(0, 0, 0, -Math.PI / 2)
world.patch(0, 4, -2.25, 2.25, 0)
canteen(room, 4.48, 3.94, false, 'noodles')
world.finish()

test('a 63 cm wide path reaches both dining tables, the back of the boiler and the fridge', () => {
  const walker = new Walker(world)
  function clearPath(points) {
    for (let i = 1; i < points.length; i++) {
      const [x0, z0] = points[i - 1]
      const [x1, z1] = points[i]
      const samples = Math.ceil(Math.hypot(x1 - x0, z1 - z0) * 100)
      for (let j = 0; j <= samples; j++) {
        const u = x0 + (x1 - x0) * j / samples
        const v = z0 + (z1 - z0) * j / samples
        const [x, , z] = room.at(u, 0, v)
        assert.ok(walker.valid(x, z, .315), `Insufficient clearance at local ${u}, ${v}`)
      }
    }
  }
  clearPath([[0, -1], [0, 2.7], [-1.16, 2.7], [-1.16, 1.68]])
  clearPath([[0, .48], [1.41, .48]])
  clearPath([[0, 1.69], [1.64, 1.69]])
  clearPath([[0, 2.7], [.6, 2.72], [.825, 2.876], [1.64, 2.876]])
})

test('permanent kitchen furniture blocks walking while serving and clearing meals do not move obstacles', () => {
  const walker = new Walker(world)
  for (const [u,v] of [[-.84,.85],[-1.64,.85],[1.55,1.1],[1.55,2.29],[.96,1.1],[1.58,3.5]]) {
    const [x, , z] = room.at(u, 0, v)
    assert.equal(walker.valid(x, z), false)
  }
  const solids = structuredClone(world.solids)
  const state = { world, sky:{} }
  const at = minutes => {
    state.sky.climate = weather(calendar(11, 5, minutes))
    return inventory(state)
  }
  const breakfast = at(8 * 60)
  assert.equal(at(8 * 60 + 18), breakfast)
  const afternoon = at(16 * 60)
  const night = at(22 * 60)
  const size = pass => pass.groups.reduce((n, g) => n + g.n, 0)
  assert.ok(size(breakfast) > size(afternoon))
  assert.ok(size(afternoon) > size(night))
  assert.ok(breakfast.steam.length >= 3)
  assert.equal(night.steam.length, 0)
  assert.deepEqual(world.solids, solids)
  for (const pass of [world, breakfast, afternoon, night]) {
    for (const group of pass.groups) assert.ok(group.buffer.every(Number.isFinite))
  }
})


test('noodle-shop labels resolve to inline SVG, including the model plate, handwritten order and menu', () => {
  const entries = world.labels.filter(label => label.key?.startsWith('noodles/'))
  const cards = new Map(entries.map(label => [label.key, specialCards.get(label.key)]))
  for (const [key, card] of cards) {
    assert.ok(card, key)
    assert.match(card.artwork, /^<svg /)
    assert.doesNotMatch(card.artwork, /undefined|NaN|<image\b/)
  }
  assert.match(cards.get('noodles/plate').artwork, /双门电冰箱/)
  assert.match(cards.get('noodles/repair').artwork, /十八梯家电维修/)
  for (const key of ['noodles/order', 'noodles/prices', 'noodles/counter']) {
    const { artwork } = cards.get(key)
    assert.match(artwork, /<path /)
    assert.doesNotMatch(artwork, /<text /)
  }
})

test('the mobile noodle service keeps the fine strands on both lunch tables and clears them at closing',()=>{
  const w=new World(1812,true)
  canteen(w.root,4.48,3.94,false,'noodles')
  w.finish()
  const {tableX,tableY,front,back}=w.timeProps.find(p=>p.kind==='noodleService')
  const state={world:w,sky:{}}
  for(const hour of [12,0]){
    state.sky.climate=weather(calendar(7,4,hour*60))
    const stock=inventory(state)
    for(const [x,z] of [[tableX-.078,front+.027],[tableX-.132,back-.031]]){
      let vertices=0
      for(const {buffer:b} of stock.groups)for(let j=0;j<b.length;j+=16){
        if(b[j+1]>tableY+.065&&b[j+1]<tableY+.109&&Math.hypot(b[j]-x,b[j+2]-z)<.089)vertices++
      }
      assert.ok(hour?vertices>4000:vertices===0,'hour '+hour+' had '+vertices+' vertices')
    }
  }
})
