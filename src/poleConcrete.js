import { M, PI, TAU, cos, sin, max, min, rng, tint, unit } from './math.js'

const sides = 24
const concrete = [0xaca895, 0x989993, 0xb5ac96, 0xa49d89, 0xa09e8e]

// One continuous spun concrete shell, including the weathered socket at the
// foot. Every vertex is shared by the two neighbouring bands, including the
// last-to-first sector. Detail culling never removes a piece of the shaft.
export function shaft(p) {
  const { g, height, point, centre, w } = p
  const r = rng(p.seed ^ 0xb063d)
  const seam = r(-1.91, .48)
  const colour = concrete[(p.landing / 2) % concrete.length] ?? concrete[0]
  const footing = r(.185, .274)
  // Height, extra build-up, exposure, slope of the collar.
  const levels = [
    [-.197, .023, .34], [.018, .025, .45], [.064, .021, .59],
    [footing - .041, .014, .69, .12], [footing, .005, .78, .37],
    [footing + .027, 0, .71], [.461, 0, .86], [.819, 0, .92],
    [1.534, 0, .975], [2.268, 0, .951], [3.524, 0, .89],
    [height * .723, 0, .98], [height - .395, 0, .87],
    [height - .019, 0, .953], [height, -.007, .99, .48],
  ]
  const rings = levels.map(([y, extra, light, bevel = 0], j) => {
    return Array.from({ length:sides }, (_, k) => {
      const a = k * TAU / sides + seam
      // Adjacent rings share a crest. The top of a chip cannot invert the
      // next ring even on a broken edge of the patching mortar.
      const crest = j >= 3 && j <= 5 ? .021 * sin(5 * a) + .011 * cos(9 * a) : 0
      const spall = j === 3 || j === 4 ? max(0, sin(4 * a + 1.2) - .53) * r(.011, .026) : 0
      const normal = unit([sin(a), bevel + (.042 + centre(height) * cos(a)) / height, -cos(a)])
      const weather = .976 + .044 * sin(7 * a + y) + .06 * cos(4 * a) + r(-.034, .038)
      return {
        xyz:g.at(...point(a, y + crest, extra - spall)),
        n:g.dir(normal), light:light * weather * (1 - spall * 22),
      }
    })
  })
  for (let j = 1; j < levels.length; j++) {
    const low = levels[j - 1][0], high = levels[j][0]
    for (let k = 0; k < sides; k++) {
      const next = (k + 1) % sides
      const a = rings[j - 1][k], b = rings[j - 1][next]
      const c = rings[j][next], d = rings[j][k]
      w.emit(a.xyz, b.xyz, c.xyz, d.xyz, M.concrete, colour, [a.light, b.light, c.light, d.light],
        [k / sides + seam, low * 1.34, 1 / sides, (high - low) * 1.34], [a.n, b.n, c.n, d.n])
    }
  }
  for (const j of [0, rings.length - 1]) {
    const y = levels[j][0], mid = g.at(0, y, centre(y)), n = [0, j ? 1 : -1, 0]
    for (let k = 0; k < sides; k++) {
      const a = rings[j][k].xyz, b = rings[j][(k + 1) % sides].xyz
      w.emit(mid, a, b, b, M.concrete, colour, .84, undefined, [n, n, n, n])
    }
  }

  w.detail(2, () => {
    for (const theta of [seam, seam + PI]) {
      // A narrow ridge left by the two halves of the casting mould.
      let y = footing + .072
      for (let i = 6; i < levels.length - 1; i++) {
        const end = levels[i][0] - .01
        for (const [s, col] of [[1, 0x7d7465], [-1, 0xb9b5a3]]) {
          const a = theta + .019 * s
          g.face(point(a, y, .0007), point(theta, y, .0018),
            point(theta, end, .0018), point(a, end, .0007), M.concrete, col)
        }
        y = end + r(.007, .04)
      }
    }
    for (const h of p.straps) runoff(p, r, h)
    for (const y of [r(.68,.96), r(1.27,1.78), r(1.95,2.46), r(3.17,3.74)]) {
      const angle = -p.side * PI / 2 + r(-1.21, 1.21)
      fissure(p, r, angle, y, r(-.049, .057), r(.0013, .0022), 10)
    }
  })
  w.detail(3, () => {
    const pocks = r(3, 9)
    for (let i = 0; i < pocks; i++) {
      const angle = -p.side * PI / 2 + r(-1.74, 1.74)
      const y = i === 0 ? r(.38, .687) : r(.48, 2.347)
      pit(p, r, angle, y, r(.008, .029), r(.011, .043))
    }
    for (let i = 0; i < 39; i++) {
      const angle = r(-PI, PI), y = r(.35, 2.506), width = r(.013, .054)
      const h = r(.0027, .009)
      g.face(point(angle, y, .0006), point(angle + width, y - h * .7, .00057),
        point(angle + width * 1.25, y + h * .25, .00065), point(angle + .013, y + h, .00059),
        M.stone, tint(0x746b56, r(.66, 1.6)))
    }
  })
}

// A dark fractured edge and a short pale mineral lip share the same irregular
// path. The fissure tapers into hairline branches, widest at the first chip.
function fissure(p, r, theta, y, slope, width, count) {
  const { g, point } = p
  const at = (a, h, w) => [point(a - w, h, .00059), point(a, h, .00082), point(a + w * .38, h, .0006)]
  let a = theta, h = y, last = at(a, h, width / p.radius(h))
  for (let i = 0; i < count; i++) {
    a += slope + r(-.107, .098)
    h -= r(.009, .033)
    const t = (i + 1) / count
    const edge = at(a, h, width * (1.12 - t) / p.radius(h))
    g.face(last[0], edge[0], edge[1], last[1], M.concrete, 0x514b40, 1 + t * .34)
    g.face(last[1], edge[1], edge[2], last[2], M.concrete, 0xb8ac92)
    if (count > 6 && i === 2) fissure(p, r, a, h, slope > 0 ? -.17 : .17, width * .65, 5)
    last = edge
  }
}

function pit(p, r, a, y, width, h) {
  const { point, g } = p
  let last
  const arc = width / p.radius(y)
  const n = 6, slope = r(-.57, .22)
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const mid = y + slope * t * h
    const top = mid + h * (.069 + sin(t * PI) * r(.21, .61))
    const low = mid - h * (.073 + sin(t * PI) * r(.23, .59))
    const b = a + arc * t
    const rim = [
      point(b, low - .0015, .00075), point(b + .004, low, .0009),
      point(b + .012, top, .00084), point(b + .016, top + .0018, .00073),
    ]
    if (last) {
      for (let j = 0; j < 3; j++) {
        const c = [0xbcad94, tint(0x92866f, r(.88, 1.11)), 0x71654f][j]
        g.face(last[j], rim[j], rim[j + 1], last[j + 1], M.concrete, c, [1.08, 1.05, .87, .9])
      }
    }
    last = rim
  }
}

function runoff(p, r, h) {
  const { g, point } = p
  for (let j = 0; j < 4; j++) {
    let a = -p.side * PI / 2 + r(-1.91, 1.83), y = h
    const length = min(h - .333, r(.084, .464))
    if (length <= 0) return
    let d = r(.018, .082)
    const col = tint(j === 0 ? 0x9e623d : 0x91806a, r(.733, 1.05))
    for (let k = 0; k < 4; k++) {
      const b = a + r(-.021, .021), v = h - length * (k + 1) * .25
      const e = d * r(.48, .86)
      g.face(point(a - d, y, .00042), point(a + d, y, .00042),
        point(b + e, v, .00045), point(b - e, v, .00045), M.concrete, col, [.84, .87, 1, .97])
      a = b
      y = v
      d = e
    }
  }
}
