import { M, PI, TAU, abs, cos, cross, floor, max, plus, rng, sin, sub, times, tint, unit } from './math.js'
import { coursePlacard } from './poleNotice.js'

const oxide = 0x783e24
const iron = 0x554f45
const rubber = 0x292727
const dust = 0x807568
const nSides = 18

// In district.js the wire ends are in world axes, even though the footprint
// has a small yaw. Keep those axes, and lean each shaft behind the fixed ends.
function form(f, height) {
  const w = f.w
  const slab = w.landings.find(a => abs(f.z - a.z2 + .34) < .02 && abs(f.y - a.y) < .02)
  const side = f.x < (slab ? (slab.x1 + slab.x2) / 2 : 0) ? -1 : 1
  const g = f.child(0, 0, 0, -f.a)
  const seed = floor(f.z * 20597) ^ floor(f.x * 194931) ^ floor(height * 1682)
  const r = rng(seed)
  const variation = floor(r(0, 3))
  const params = {
    g, w, r, side, height, variation, landing:slab?.i,
    // Axis location in z and outer radius in metres at elevation y.
    centre: y => .12 * y / height,
    radius: y => .119 - .045 * y / height,
  }
  params.point = (a, y, lift = 0) => {
    const d = params.radius(y) + lift
    return [sin(a) * d, y, params.centre(y) - cos(a) * d]
  }
  params.front = y => g.child(0, y, params.centre(y), side * PI / 2)
  return params
}

function concrete(p) {
  const {g, r, w, side, point, height} = p
  const grey = [0xaaa799, 0xb1aca0, 0xaba99e][p.variation]
  const seam = r(-.8, .8)
  const levels = [
    // y, collar projection, exposure, pigment
    [-.15, .027, .31, 0x666352],
    [.048, .027, .56, 0x767869],
    [.312, .017, .78, 0x888275],
    [.356, .004, .86, 0x878471],
    [.371, 0, .72, grey],
    [1.005, 0, .97, grey],
    [2.04, 0, 1, grey],
    [3.42, 0, .86, grey],
    [4.79, 0, .95, grey],
    [height - .38, 0, .88, grey],
    [height, 0, 1, grey],
  ]
  const ring = (k, j) => {
    const [y, d, light] = levels[j]
    const a = k * TAU / nSides + seam
    const chip = j === 2 || j === 3 ? .016 * sin(7 * a) + .012 * cos(a * 3) : 0
    const pos = point(a, y + chip, d)
    const n = unit([sin(a), j === 3 ? .33 : .01, -cos(a)])
    return {
      pos:g.at(...pos), n, light:light * (.986 + .048 * sin(a * 7 + y * .96) + .042 * cos(a * 5)),
    }
  }
  for (let j = 1; j < levels.length; j++) {
    const low = levels[j - 1][0]
    const high = levels[j][0]
    for (let k = 0; k < nSides; k++) {
      const a = ring(k, j - 1), b = ring(k + 1, j - 1)
      const c = ring(k + 1, j), d = ring(k, j)
      w.emit(a.pos, b.pos, c.pos, d.pos, M.concrete, levels[j][3],
        [a.light, b.light, c.light, d.light],
        [k / nSides + seam, low * 1.28, 1 / nSides, (high - low) * 1.28],
        [a.n, b.n, c.n, d.n])
    }
  }
  // Top of the tapered spun concrete column.
  g.bar([0, height - .024, p.centre(height)], [0, height + .01, p.centre(height)],
    .075, M.concrete, 0x858174, 10, .07, 1)
  w.detail(2, () => {
    // Narrow dark cast joint with a light mineral rim, broken at the lower end.
    for (const angle of [seam, seam + PI]) {
      for (let j = 4; j < levels.length; j++) {
        const y = levels[j - 1][0] + .024, top = levels[j][0]
        for (const [s, c] of [[1, 0x72695e], [-1, 0xb7b29f]]) {
          const a = angle + s * .025
          g.face(point(a, y, .0008), point(angle, y, .0015),
            point(angle, top, .0015), point(a, top, .0008), M.concrete, c)
        }
      }
    }
    // Rust and rainwater follow gravity down from holes and bands.
    const run = (theta, y, len, width, c) => {
      let a = theta, h = y, d = width
      for (let k = 0; k < 3; k++) {
        const b = a + r(-.019, .019), v = y - len * (k + 1) / 3
        const e = d * r(.37, .77)
        g.face(point(a - d, h, .0016), point(a + d, h, .0016),
          point(b + e, v, .0016), point(b - e, v, .0016), M.concrete, c, [.72, .85, 1, .97])
        a = b; h = v; d = e
      }
    }
    for (const y of [1.068, 1.969, 2.835, 4.083, height - 1.12]) {
      for (let i = 0; i < 4; i++) {
        const a = -side * PI / 2 + r(-1.8, 1.8)
        run(a, y, r(.08, .5), r(.017, .071), i === 0 ? 0x995734 : 0x897865)
      }
    }
  })
}

function band(p, y, h, col, clamp = true) {
  const {g, w, centre, radius, side} = p
  const rad = radius(y) + .006
  g.bar([0, y, centre(y)], [0, y + h, centre(y + h)], rad, M.metal, col, 14, rad - .0005)
  w.detail(2, () => {
    g.bar([0, y + h - .004, centre(y + h)], [0, y + h, centre(y + h)], rad + .001,
      M.metal, tint(col, 1.39), 14)
    if (!clamp) return
    const buckle = g.child(0, y + h * .5, centre(y), side * PI / 2 + .44)
    buckle.box(0, 0, -rad, .045, h + .005, .013, M.metal, tint(col, .67), 1, 1)
    buckle.bar([0, 0, -rad - .005], [0, 0, -rad - .012], .011, M.metal, oxide, 6, .009, 1)
  })
}

// Chips of old paper and whiter patches where a bill was torn from the shaft.
function flakes(p) {
  const {g, r, side, point} = p
  for (let i = 0; i < 20; i++) {
    // The high armoured zone was scraped clean several times. Older yellow
    // paste surrounds the irregular islands of paper that are still attached.
    const angle = -side * PI / 2 + (i > 10 ? r(-2.64, 2.64) : r(-1.03, 1.03))
    const h = i === 0 ? 1.87 : r(.53, 2.17)
    const col = tint(i % 4 ? 0xe2dccb : 0xc9cbbb, r(.69, 1.11))
    const n = floor(r(3, 8)), d = r(.043, .124)
    const len = r(.032, .133)
    const lift = r(.0013, .0025)
    let last
    for (let j = 0; j <= n; j++) {
      const a = angle + (j - n * .5) * d
      const lo = h + r(-.29, .19) * len
      const hi = h + r(.31, .94) * len
      const q = [
        point(a, lo - r(.003, .022), lift),
        point(a + r(-.049, .041), lo, lift + .0004),
        point(a + r(-.039, .027), hi, lift),
      ]
      if (j) {
        g.face(last[0], q[0], q[1], last[1], M.concrete, 0x9e8b6d)
        g.face(last[1], q[1], q[2], last[2], M.concrete, col, [.83, .94, 1.06, .98])
      }
      last = q
    }
    for (let j = 0; j < 4; j++) {
      const a = angle + r(-.42, .43), b = a + r(.014, .073)
      const y = h + r(-.061, .075)
      const v = y + r(.005, .024)
      g.face(point(a, y, lift), point(b, y + .003, lift), point(b - .016, v, lift),
        point(a - .006, v - .001, lift), M.plain, tint(col, r(.81, 1.1)))
    }
  }
}

function bill(p, label, index, torn) {
  const {w, g, r, point, side} = p
  const angle = -side * PI / 2 + [-1.18, .84, -.07][index] + r(-.4, .4)
  const height = [.76, 1.27, 1.649][index] + r(-.118, .093)
  const tilt = r(-.016, .016)
  const w0 = r(.095, .121), h0 = w0 * r(1.51, 1.82)
  const bg = [0xd2c8a9, 0xe3ddc8, 0xd0c2a6][index]
  const fg = [0x303d5b, 0x623428, 0x273239][index]
  const id = w.labels.length
  w.labels.push({label, bg, fg, kind:'paper', w:w0, h:h0})
  const arc = w0 / p.radius(height)
  const angleTilt = -tilt * h0 / (w0 * p.radius(height))
  const vertex = (u, v, lift) => point(
    angle + arc * (u - .5) + angleTilt * (v - .5),
    height + tilt * (u - .5) + h0 * (v - .5), lift)
  const n = 7
  const grid = []
  const base = .0045 + index * .0005
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const curl = max(0, (u - .74) / .26)
    const top = torn ? .653 + .066 * u + r(-.036, .036) : 1 + r(-.017, .017)
    grid.push([
      vertex(u, r(-.012, .019) + .09 * curl, base + .013 * curl),
      vertex(u, .34, base + .001 * curl),
      vertex(u, top, base),
    ])
  }
  for (let i = 0; i < n; i++) {
    const lo = grid[i], hi = grid[i + 1]
    for (let j = 0; j < 2; j++) {
      // Crop the torn top character in the original atlas cell.
      const upper = torn ? .35 : .659
      const uv = [id + .001 + .998 * i / n, j ? .34 : .001, .998 / n, j ? upper : .339]
      g.face(lo[j], hi[j], hi[j + 1], lo[j + 1], M.sticker, 0xffffff, torn ? .82 : 1, uv)
    }
    const [x, y, z] = lo[0], [a, v, b] = hi[0]
    g.face([x, y - .004, z], [a, v - .003, b], hi[0], lo[0], M.concrete, 0xc7b99e, .87)
  }
  if (index === 0) return
  // Only the beginning of a local prefix is left on the torn-off phone strip.
  const num = w.labels.length
  w.labels.push({label:'0236', bg:0xcfbf9f, fg:0x3f3f39, kind:'number', w:w0, h:.031})
  const count = torn ? 2 : 4
  for (let i = 0; i < count; i++) {
    const a = i / 5, b = (i + 1) / 5
    const lower = (u, curl) => vertex(u, -.18 + r(-.028, .016) + curl * .09, base + curl * .009)
    g.face(lower(a, 0), lower(b, i === count - 1 ? 1 : 0), vertex(b, .003, base),
      vertex(a, .003, base), M.sticker, 0xffffff, .94, [num + .001 + a * .998, .001, .1996, .998])
  }
}

// Rolled steel channel and two generations of ceramic bells. The six tops
// coincide with the span endpoints produced by district() to the millimetre.
function arms(p) {
  const {w, g, r, height, centre} = p
  for (const drop of [.17, .91]) {
    const y = height - drop
    const h = y - .204
    const tintIron = tint(iron, r(.79, 1.19))
    g.box(0, h, .023, 1.12, .071, .045, M.metal, tintIron)
    g.box(0, h + .037, 0, 1.139, .011, .099, M.metal, tint(tintIron, 1.24))
    g.box(0, h - .034, -.002, 1.129, .009, .072, M.metal, tint(tintIron, .82))
    band(p, h - .028, .064, iron)
    for (const side of [-1, 1]) {
      g.bar([side * .046, h - .244, centre(h)], [side * .444, h - .007, .023],
        .018, M.metal, tintIron, 4)
      w.detail(2, () => {
        for (const dx of [.119, .434]) {
          g.bar([side * dx, h, .049], [side * dx, h, -.015], .019,
            M.metal, 0x886749, 6, .016, 1)
        }
      })
    }
    for (const x of [-.38, 0, .38]) {
      g.bar([x, h - .07, 0], [x, y - .043, 0], .021, M.metal, tintIron, 6, .016)
      const ceramic = r() < .17 ? 0x7d4a32 : r() < .55 ? 0xb0bfad : 0xcbcab4
      // A slightly darker ceramic core shows in the groove below each skirt.
      g.bar([x, y - .117, 0], [x, y + .004, 0], .034, M.glass,
        tint(ceramic, .75), 7, .024, 1)
      w.detail(1, () => {
        const tier = (a, b, radius, upper, shade) => g.bar(
          [x, y + a, 0], [x, y + b, 0], radius,
          M.glass, tint(ceramic, shade), 7, upper)
        tier(-.114, -.107, .032, .059, .57)
        tier(-.107, -.097, .059, .059, 1.08)
        tier(-.097, -.068, .059, .029, .94)
        tier(-.063, -.058, .029, .047, .58)
        tier(-.058, -.049, .047, .048, 1.12)
        tier(-.049, -.021, .048, .025, .96)
        g.bar([x, y - .014, 0], [x, y + .012, 0], .027, M.metal, 0x514a40, 6, .03, 1)
      })
    }
  }
}

function cabinet(p, y) {
  const {w, r, variation} = p
  const f = p.front(y)
  const metal = [0x74827f, 0x7f8270, 0x657271][variation]
  const door = tint(metal, 1.13)
  for (const s of [-1, 1]) {
    band(p, y + s * .179 - .022, .043, iron)
    f.box(0, s * .179, -.111, .391, .051, .04, M.metal, iron)
  }
  // Inner cabinet, dark reveal and offset door. The hood extends past the seams.
  f.box(0, 0, -.201, .347, .508, .154, M.metal, metal, .91)
  f.box(0, 0, -.282, .339, .496, .014, M.plain, 0x393733)
  f.box(.002, .001, -.292, .325, .484, .014, M.metal, door)
  f.box(0, .269, -.219, .392, .021, .24, M.metal, tint(metal, .89))
  f.box(0, .254, -.331, .393, .023, .012, M.metal, tint(oxide, .81))
  w.detail(1, () => {
    // Pressed louvers and the exposed iron edges of their slots.
    for (const y of [-.183, -.157, -.131, -.105]) {
      f.panel(0, y, -.301, .19, .014, M.plain, 0x393630)
      f.face([-.096, y, -.31], [.096, y, -.31], [.093, y + .012, -.3],
        [-.093, y + .012, -.3], M.metal, tint(door, 1.14))
    }
    for (const a of [-.151, .148]) {
      f.bar([-.168, a - .047, -.284], [-.168, a + .047, -.284],
        .012, M.metal, 0x72533c, 6, .012, 1)
    }
    f.box(.138, -.022, -.306, .052, .098, .012, M.metal, 0x57493b)
    f.box(.148, -.013, -.317, .066, .018, .013, M.metal, 0x965839)
    f.bar([.136, -.015, -.318], [.136, -.015, -.336], .012, M.metal, 0xb39870, 6, .01, 1)
    const id = String(12 + floor(r(0, 83)))
    f.panel(-.028, .169, -.301, .121, .072, M.metal, 0x624832)
    f.sign(-.028, .169, -.303, .109, .064, id, 0x254666, 0xe0d8bd, 'number')
    // Indented sides let the light catch the edge of the return.
    for (const side of [-1, 1]) {
      f.box(side * .172, -.011, -.257, .008, .477, .009, M.metal, 0x8f674b)
    }
  })
  w.detail(2, () => {
    for (const x of [-.075, .02]) {
      f.bar([x, .169, -.304], [x, .169, -.307], .004, M.metal, 0x70563d, 5, .003, 1)
    }
    // Chipped paint and long drips under the hinge. All marks are attached
    // to the plate, including the narrow bottom lip.
    for (let i = 0; i < 25; i++) {
      const edge = i % 3 === 0
      const x = edge ? -.144 + r(-.01, .01) : r(-.15, .148)
      const y = edge ? r(-.145, .166) : i % 2 ? r(.209, .239) : r(-.23, -.206)
      const width = r(.002, .015)
      const len = Math.min(y + .239, r(.018, edge ? .117 : .062))
      f.face([x, y, -.3004], [x + width, y - .003, -.3004],
        [x + width * .29, y - len, -.3004], [x, y - len * .57, -.3004],
        M.concrete, tint(i % 4 === 0 ? 0xaf805d : oxide, r(.78, 1.14)))
    }
    f.panel(0, -.237, -.301, .316, .005, M.concrete, 0x674333)
    // Short stem of the old hasp and a brass padlock.
    for (const x of [.126, .145]) {
      f.bar([x, -.051, -.33], [x, -.015, -.33], .004, M.metal, 0x939283, 4)
    }
    f.box(.136, -.059, -.331, .038, .038, .018, M.metal, 0xb38c4e)
  })
}

// Swept cross-sections share their rings. Parallel transport prevents twisting
// at the belly of a loop or where a cable changes from vertical to horizontal.
function cable(f, path, radius, col, sides = 3) {
  let last, normals, B
  for (let j = 0; j < path.length; j++) {
    const a = path[j - 1] || path[j]
    const b = path[j + 1] || path[j]
    const axis = unit(sub(b, a))
    const V = B || (abs(axis[2]) < .89 ? [0, 0, 1] : [1, 0, 0])
    const A = unit(cross(V, axis))
    B = cross(axis, A)
    const points = [], dirs = []
    for (let k = 0; k < sides; k++) {
      const t = k * TAU / sides
      const n = plus(times(A, sin(t)), times(B, cos(t)))
      points.push(f.at(...plus(path[j], times(n, radius))))
      dirs.push(f.dir(n))
    }
    if (last) for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides
      f.w.emit(last[i], last[k], points[k], points[i], M.plain, col, 1,
        [0, 0, 1, 1], [normals[i], normals[k], dirs[k], dirs[i]])
    }
    last = points
    normals = dirs
  }
}

function reserveLoops(p, f, x, y, z, diameter, turns, wire) {
  const r = p.r
  const A = diameter * .5, B = A * r(1, 1.25)
  const lean = r(-.31, .24)
  const n = 16 * turns
  const path = []
  for (let i = 0; i <= n; i++) {
    const t = i * TAU / 16
    const q = i / n - .5
    const u = sin(t) * (A + .041 * q + .009 * sin(1.75 * t))
    const v = cos(t) * (B + .051 * q + .005 * cos(2.31 * t))
    path.push([
      x + u + q * .037 + lean * (v - B),
      y + v - .032 * q + .016 * sin(t * .27),
      z + .073 * q + .026 * sin(t * .63) + u * lean,
    ])
  }
  const from = [x, y + B + .045, z + .027]
  // Insulated return cable looped around the bracket, with a faded tie.
  cable(f, [from, ...path, [x + .058, y + B + .04, z + .041]], wire, rubber, 4)
  f.bar([x - .082, y + B + .013, z], [x + .106, y + B + .013, z],
    .017, M.metal, iron, 5)
  f.bar([x, y + B + .047, z + .063], [x, y + B - .021, z - .059],
    .014, M.cloth, 0x675b44, 4)
  f.bar([0, y + B - .022, -.082], [x, y + B + .023, z], .021,
    M.metal, 0x70503b, 4)
}

function service(p, y) {
  const {w, side, r, height} = p
  const f = p.front(y)
  const crossX = side * p.centre(y)
  const high = height - .91 - y
  const spool = r(.79, 1.085)
  // Two short trunking runs behind the dial box and the bundle rising to the
  // arm. Their attachment heights follow each pole's real span.
  band(p, y + spool + .218, .057, iron)
  cable(f, [
    [-.107, .231, -.187], [-.113, .436, -.184], [-.163, .614, -.158],
    [-.171, spool, -.136], [-.118, spool + .245, -.128],
    [-.111, high - .726, -.133], [-.086, high - .308, -.206],
    [crossX, high - .133, -.294], [crossX, high, -.38],
  ], .021, 0x323334, 5)
  w.detail(1, () => {
    reserveLoops(p, f, -.061, spool, -.346, r(.443, .534), 3 + p.variation, .013)
    for (let i = 0; i < 4; i++) {
      const dir = i % 2 ? -1 : 1
      const x = (i - 1.5) * .062
      const b = dir * r(.176, .275)
      const span = high + (i > 1 ? .74 : 0)
      const radius = r(.007, .013)
      const col = [0x3a3230, 0x242624, 0x5b4d43, 0x3d3d3d][i]
      const depth = -.163 - i * .023
      const tail = i % 3 ? -.38 : 0
      const path = [
        [x, -.249, depth], [x, -.347, depth], [x * 1.15, -.441, depth - .012],
        [b * .69, -.509, depth - .016], [b, -.489, depth],
        [b * 1.11, -.357, -.16], [b * 1.04, -.123, -.091],
        [b * .86, .351, -.078], [b * .72, spool, -.149],
        [dir * .088, spool + .234, -.114],
        [dir * .159, span - .873, -.152], [dir * .179, span - .466, -.244],
        [dir * .133, span - .183, tail - .068], [crossX, span, tail],
      ]
      cable(f, path, radius, col)
      f.bar([x, -.255, depth], [x, -.311, depth], .021, M.metal, 0x535049, 5, .016)
    }
  })
  w.detail(2, () => {
    if (p.variation !== 1) {
      reserveLoops(p, f, .19, spool + .13, -.216, .286, 2, .009)
    }
    for (const dx of [-1, 1]) {
      f.bar([dx * .089, spool + .191, -.117], [dx * .087, spool + .256, -.112],
        .027, M.cloth, 0x332f2b, 6)
    }
    // A service line droops behind the coil before disappearing into the box.
    cable(f, [
      [.109, .231, -.209], [.117, .393, -.23], [.256, .682, -.347],
      [.293, .831, -.296], [.243, .993, -.226], [.084, spool + .237, -.107],
    ], .008, 0x514945)
  })
}

export function oldPole(f, height, labels) {
  const p = form(f, height)
  const {w} = p
  concrete(p)
  band(p, 1.068, .032, dust, false)
  band(p, 1.969, .037, 0x625545)
  arms(p)
  const boxY = p.r(3.127, 3.307)
  cabinet(p, boxY)
  service(p, boxY)
  if (p.landing === 2) {
    band(p, 2.343, .021, iron, false)
    band(p, 2.825, .021, iron, false)
    w.detail(1, () => coursePlacard(p))
  }
  w.detail(2, () => {
    w.detail(3, () => flakes(p))
    labels.forEach((label, i) => bill(p, label, i, i < 2 && labels.slice(i + 1).includes(label)))
  })
}
