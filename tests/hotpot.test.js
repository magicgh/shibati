import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { isOpen } from '../src/activity.js'
import { hotpotService } from '../src/hotpotService.js'
import { M, stride } from '../src/math.js'
import { Walker } from '../src/nav.js'
import { canteen } from '../src/room.js'
import { World } from '../src/world.js'

test('both hotpot tables have a continuous 66 cm walking route past the folded doors', () => {
  const room = new World()
  const frame = room.root.child(1.62, -9.94, 46.21, Math.PI / 2)
  canteen(frame, 6.18, 3.94, false, 'hotpot')
  room.finish()
  const walker = new Walker(room)
  for (const side of [-1, 1]) {
    const route = [
      [0, .304], [2.266, .304], [2.285, .496], [2.357, .631],
      [2.52, .857], [2.52, 2.853], [0, 2.853], [0, .304],
    ]
    for (let i = 1; i < route.length; i++) {
      const [x, z] = route[i - 1], [x1, z1] = route[i]
      for (let j = 0; j <= 100; j++) {
        const [u, , v] = frame.at(side * (x + (x1 - x) * j / 100), 0, z + (z1 - z) * j / 100)
        assert.ok(walker.valid(u, v, .33), 'clearance at ' + u + ', ' + v)
      }
    }
  }
  assert.equal(room.timeProps.filter(a => a.kind === 'hotpotTable').length, 2)
  assert.equal(room.labels.filter(a => a.label === '山城啤酒').length, 1)
  for(const key of ['beer/cq','beer/snow','beer/tsingtao']){
    assert.ok(room.labels.some(a=>a.key===key),'missing cooler stock '+key)
  }
})

test('hotpot service labels the beer and sends steam only from uncovered pots', () => {
  const signs = { labels: [], cards: new Map(['cq','snow','tsingtao'].map(k=>['beer/'+k, [.12,.16,.202,.047]])) }
  for (const [hour, count] of [[9, 0], [11, 1], [12, 2], [16, 1], [19, 2], [21, 2], [22, 0], [23.5, 0]]) {
    const world = new World(), steam = []
    for (let table = 0; table < 2; table++) {
      hotpotService(world.root, table, { index: 215, month: 8, hour }, isOpen('hotpot', hour), steam, signs)
    }
    world.finish()
    let labels = 0, liquid = 0
    for (const { buffer } of world.groups) {
      assert.ok(buffer.every(Number.isFinite))
      for (let i = 8; i < buffer.length; i += 4 * stride) {
        if (buffer[i] === M.sign) labels++
        if (buffer[i] === M.broth) liquid++
      }
    }
    assert.equal(steam.length, 2 * count)
    assert.equal(liquid > 0, count > 0)
    assert.equal(labels > 0, count > 0)
    assert.deepEqual(world.solids, [])
  }
})
