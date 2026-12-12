import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { specialCards } from '../src/inkAtlas.js'
import { programme, television } from '../src/crt.js'

const cards = new Map([...specialCards.keys()]
  .filter(key => key.startsWith('crt-'))
  .map((key, i) => [key, [i / 16, .01, .058, .9]]))
const screen = { pos: [-4.11256, -14.37219, 96.67249], angle: -Math.PI / 2, width: .585684, height: .416556 }
function render(hour, t, on = true, date = {}) {
  const climate = { hour, month: 5, day: 9, cloud: .6, rain: 0, temp: 27, mist: 0, ...date }
  const world = { groups: [], lamps: [] }
  const frame = new World()
  television(frame, screen, t, { world, signs: { cards }, sky: { climate, dayMix: .67 } }, on, () => {})
  const quads = new Map()
  for (const { buffer } of frame.finish().groups) {
    assert.ok(buffer.every(Number.isFinite))
    for (let i = 0; i < buffer.length; i += stride * 4) {
      if (buffer[i + 8] !== M.sign) continue
      const match = [...cards].find(([, [u, v, w, h]]) => {
        for (let j = i; j < i + 4 * stride; j += stride) {
          const a = buffer[j + 6] - u, b = buffer[j + 7] - v
          if (a < -1e-6 || a > w + 1e-6 || b < -1e-6 || b > h + 1e-6) return false
        }
        return true
      })
      assert.ok(match, 'four corners must sample the same atlas card')
      const key = match[0]
      if (!quads.has(key)) quads.set(key, [])
      quads.get(key).push(buffer.slice(i, i + stride * 4))
    }
  }
  assert.ok(frame.faces < 245)
  return quads
}

test('The evening bulletin runs from 18:30 until 20:00', () => {
  const programmeAt = hour => programme({ climate: { hour }, dayMix: .8 })
  assert.equal(programmeAt(18 + 29 / 60), 'weather')
  assert.equal(programmeAt(18.5), 'news')
  assert.equal(programmeAt(19 + 59 / 60), 'news')
  assert.equal(programmeAt(20), 'night')
  assert.ok(render(7, 0).has('crt-sky'))
  assert.ok(render(21, 0).has('crt-night'))
  assert.equal(render(0, 0, false).size, 0)
})

test('A moving cable car and the simulated date accompany the evening report', () => {
  const ident = render(18.5, 1)
  assert.equal(ident.get('crt-news').length, 12 * 16)
  assert.equal(ident.get('crt-number').length, 5)
  const a = render(18.5, 9)
  const b = render(18.5, 20, true, { month: 11, day: 31 })
  assert.equal(a.get('crt-field').length, 12 * 16)
  assert.equal(a.get('crt-number').length, 10)
  assert.notEqual(a.get('crt-cabin')[0][2], b.get('crt-cabin')[0][2])
  assert.notEqual(a.get('crt-number')[5][6], b.get('crt-number')[5][6])
})

test('The tube sweep leaves no discontinuity between rows', () => {
  for (const [hour, t, channel] of [[7, 4, 'weather'], [19, 1, 'news'], [19, 12, 'field'], [21, 22, 'night']]) {
    const faces = render(hour, t).get('crt-' + channel)
    for (let i = 12; i < faces.length; i++) {
      for (const k of [0, 1, 2, 6, 7]) {
        assert.ok(Math.abs(faces[i - 12][k] - faces[i][3 * stride + k]) < 1e-6)
        assert.ok(Math.abs(faces[i - 12][stride + k] - faces[i][2 * stride + k]) < 1e-6)
      }
    }
  }
})

test('The CRT corners remain convex after rounding the glass', () => {
  const picture = render(18.5, 1).get('crt-news')
  // Looking at this set from the doorway, local screen X runs along world Z.
  for (const quad of picture) for (let i = 0; i < 4; i++) {
    const a = stride * i, b = stride * ((i + 1) % 4), c = stride * ((i + 2) % 4)
    const area = (quad[b + 2] - quad[a + 2]) * (quad[c + 1] - quad[a + 1])
      - (quad[c + 2] - quad[a + 2]) * (quad[b + 1] - quad[a + 1])
    assert.ok(area > 0, 'the glass may not fold into the bezel')
  }
})
