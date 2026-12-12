import test from 'node:test'
import assert from 'node:assert/strict'
import { M } from '../src/math.js'
import { materials } from '../src/mats.js'
import { mineralLayer, gritLayer } from '../src/mineral.js'
import { fractures } from '../src/wear.js'

const { pixels, N, D } = materials()
const read = (layer, x, y, channel = 0) =>
  pixels[4 * (layer * D + ((y + N) % N) * N + (x + N) % N) + channel]

test('open cracks and filled mineral veins have opposite local contrast and relief', () => {
  for (const [seed, traces, layer, channel, sign] of [
    [79023, 8, M.stone, 0, -1], [710194, 7, M.stone, 0, 1],
    [79023, 8, mineralLayer, 0, -1], [710194, 7, mineralLayer, 0, 1],
    [61341, 8, gritLayer, 0, -1], [61341, 8, gritLayer, 1, -1]
  ]) {
    const mask = fractures(N, seed, traces)
    let delta = 0, samples = 0
    for (let i = 0; i < D; i++) {
      if (mask[i] < .55) continue
      const x = i % N, y = Math.floor(i / N)
      for (const [u, v] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (mask[((v + N) % N) * N + (u + N) % N] > .16) continue
        delta += read(layer, x, y, channel) - read(layer, u, v, channel)
        samples++
      }
    }
    assert.ok(samples > 64 && sign * delta / samples > 6, `layer ${layer} contrast ${delta / samples}`)
  }
})

test('tile boundaries have comparable contrast to equivalent interior samples', () => {
  for (const [layer, courses] of [[M.stone, N], [M.brick, 32], [M.block, 12], [gritLayer, N], [mineralLayer, N]]) {
    // The top/bottom edge is always a mortar bed. Compare it with other
    // beds, as the centre of a brick has much smaller tonal variation.
    for (const vertical of [false, true]) {
      const n = vertical ? courses : N
      let seam = 0, total = 0
      for (let j = 0; j < n; j++) {
        const k = Math.round(j * N / n)
        for (let i = 0; i < N; i++) {
          const delta = vertical ? read(layer, i, k) - read(layer, i, k - 1)
            : read(layer, k, i) - read(layer, k - 1, i)
          if (!j) seam += Math.abs(delta)
          total += Math.abs(delta)
        }
      }
      const ratio = seam * n / total
      assert.ok(ratio > .6 && ratio < 1.55, `layer ${layer}, boundary ratio ${ratio}`)
    }
  }
})

test('worn mortar remains legible with both old dark joints and patched lime', () => {
  for (const [layer, courses] of [[M.brick, 32], [M.block, 12]]) {
    let contrast = 0, dark = 0, pale = 0
    for (let row = 0; row < courses; row++) {
      const y = Math.round(row * N / courses)
      const center = Math.floor((row + .5) * N / courses)
      for (let x = 0; x < N; x++) {
        const joint = Math.min(read(layer, x, y), read(layer, x, y - 1))
        contrast += read(layer, x, center) - joint
        if (joint < 80) dark++
        if (joint > 140) pale++
      }
    }
    const n = N * courses
    assert.ok(contrast / n > 32 && contrast / n < 86)
    assert.ok(dark / n > .05 && pale / n > .05)
  }
})
