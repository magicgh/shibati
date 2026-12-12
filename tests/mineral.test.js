import test from 'node:test'
import assert from 'node:assert/strict'
import { M } from '../src/math.js'
import { materials } from '../src/mats.js'
import { mineralLayer, gritLayer } from '../src/mineral.js'
import { fractures, pores } from '../src/wear.js'

const N = 128
const { pixels, count, D } = materials(N)
const channel = (layer, component, index) => pixels[(layer * D + index) * 4 + component]
const share = (layer, component, check) => {
  let n = 0
  for (let i = 0; i < D; i++) if (check(channel(layer, component, i))) n++
  return n / D
}

test('mineral maps append two deterministic RGBA slices after mesh materials', () => {
  assert.equal(mineralLayer, Math.max(...Object.values(M)) + 1)
  assert.equal(gritLayer, mineralLayer + 1)
  assert.equal(count, gritLayer + 1)
  assert.equal(pixels.byteLength, count * D * 4)
  const start = mineralLayer * D * 4
  assert.deepEqual(pixels.subarray(start), materials(N).pixels.subarray(start))
})

test('pits, sheltered moss and wall deposits are localized', () => {
  const masks = [
    [0, x => x < 62], [1, x => x > 48], [2, x => x < 86],
    [2, x => x > 165], [3, x => x > 42]
  ]
  for (const [component, check] of masks) {
    const ratio = share(mineralLayer, component, check)
    assert.ok(ratio > .005 && ratio < .28, `channel ${component} covers ${ratio}`)
  }
  for (const material of [M.stone, M.brick, M.block, M.render, M.peel, M.concrete]) {
    for (const c of [2, 3]) assert.ok(share(material, c, x => Math.abs(x - 128) > 6) > .1)
  }
})

test('stone and grain normals follow their height gradients across the tile edges', () => {
  for (const [map, index, normals] of [[gritLayer, 1, gritLayer], [mineralLayer, 0, M.stone]]) {
    const height = (x, y) => channel(map, index, ((y + N) % N) * N + (x + N) % N)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = height(x - 1, y) - height(x + 1, y)
      const dy = height(x, y - 1) - height(x, y + 1)
      for (const [component, gradient] of [[2, dx], [3, dy]]) {
        const slope = channel(normals, component, y * N + x) - 128
        assert.ok(Math.abs(gradient) < 8 || Math.sign(slope) === Math.sign(gradient))
      }
    }
  }
})

test('erosion produces raised rims and fine cracks that continue around the tile', () => {
  const field = pores(N, 58131, new Float32Array(D), 55, 849, 'stone')
  const cracks = fractures(N, 79023, 8)
  assert.ok(field.some(x => x > .1) && field.some(x => x < -.5))
  assert.ok(cracks.some(x => x > .5) && cracks.some(x => x > 0 && x < .1))
  for (const map of [field, cracks]) {
    assert.ok(map.filter(x => x !== 0).length < D / 4)
    let acrossX = false, acrossY = false
    for (let i = 0; i < N; i++) {
      acrossX ||= map[i * N] * map[i * N + N - 1] > .003
      acrossY ||= map[i] * map[(N - 1) * N + i] > .003
    }
    assert.ok(acrossX && acrossY)
  }
})
