import { M, PI, TAU, blend, cos, floor, min, plus, rng, sin, sub, times, tint, unit } from './math.js'
import { shaft } from './poleConcrete.js'
import { cable, houseFeed } from './poleNetwork.js'
import { poleBills } from './poleBills.js'
import { coursePlacard, meterFace, poleStencil, utilityWarning } from './poleNotice.js'

const oxide = 0x783e24
const iron = 0x554f45
const rubber = 0x292727
const dust = 0x807568

// Independent street fittings. A bare transit pole has just the overhead
// hardware. Cabinet height and slack storage are chosen for each site.
const fixtures = [
  { box:3.39, riser:-1, hub:4.59, feed:[-1,4.64,.109], coil:.429, turns:3, straps:[.452,1.985,2.756], mark:2.264, warning:true },
  { hub:4.261, feed:[-1,3.72], coil:.571, turns:6, second:.375, straps:[2.343,2.825], course:true },
  { hub:4.46, coil:.353, turns:3, straps:[.64,2.354], mark:2.043 },
  { box:3.475, meter:0x938a6a, riser:1, hub:4.723, feed:[1,4.87], coil:.458, turns:4, second:.271, straps:[.39,1.06,2.159,2.897] },
  { straps:[.74], mark:2.18 },
  { box:3.20, hub:4.17, coil:.392, turns:4, straps:[1.918], warning:true },
  { hub:4.03, coil:.486, turns:3, second:.246, straps:[.607,2.248] },
  { box:3.58, meter:0x9b9c8e, riser:-1, hub:4.677, feed:[1,3.72,.45], straps:[.373,.917,2.062,2.922], mark:2.404 },
  { straps:[.346,1.879] },
  { box:3.12, hub:4.214, coil:.371, turns:3, straps:[1.037,2.282], mark:1.914 },
  // The transverse line on 厚慈街 has its own clamps and a single
  // weatherproof cabinet. Only the two service points carry excess wire.
  { straps:[.418,1.94] },
  { straps:[.557], hub:3.874, coil:.317, turns:3 },
  { straps:[1.913,2.451] },
  { straps:[.613,2.015], box:2.948, hub:4.018, coil:.284, turns:2, warning:true },
  { straps:[.433,1.048,1.872] },
  { straps:[.879,2.058] },
]

function form(g, height, index, side) {
  const w = g.w
  const slab = w.landings[index]
  side ??= g.x < (slab ? (slab.x1 + slab.x2) / 2 : 0) ? -1 : 1
  const seed = floor(g.z * 20597) ^ floor(g.x * 194931) ^ floor(height * 1682)
  const r = rng(seed), variation = floor(r(0, 3))
  const lean = r(-.064, .141)
  const base = r(.119, .128)
  const p = {
    g, w, r, seed, side, height, variation, landing:index,
    centre: y => lean * y / height,
    radius: y => base - .042 * y / height,
  }
  p.point = (a, y, lift = 0) => {
    const d = p.radius(y) + lift
    return [sin(a) * d, y, p.centre(y) - cos(a) * d]
  }
  p.front = y => g.child(0, y, p.centre(y), side * PI / 2)
  // Two channels strapped to the uphill face of the taper. Local coordinates
  // are shared by the pin, its binding, the drop to the box and both spans.
  p.pins = []
  const pitch = r(.341, .397)
  for (const y of [height - .185, height - r(.83, 1.01)]) {
    const z = p.centre(y - .204) - p.radius(y - .204) - .052
    // The channel is on the uphill face. A midspan pin directly in front of
    // the shaft would send the descending conductor through the concrete.
    for (const x of [-pitch, -side * .177, pitch]) p.pins.push([x, y, z])
  }
  return p
}

function band(p, y, h, col, clamp = true) {
  const {g, w, centre, radius, side} = p
  const rad = radius(y) + .006
  g.bar([0, y, centre(y)], [0, y + h, centre(y + h)], rad, M.metal, col, 18, rad - .0005, true)
  w.detail(2, () => {
    g.bar([0, y + h - .004, centre(y + h)], [0, y + h, centre(y + h)], rad + .001,
      M.metal, tint(col, 1.39), 18)
    if (!clamp) return
    const buckle = g.child(0, y + h * .5, centre(y), side * PI / 2 + .44)
    buckle.box(0, 0, -rad, .045, h + .005, .013, M.metal, tint(col, .67), 1, 1)
    buckle.bar([0, 0, -rad - .005], [0, 0, -rad - .012], .011, M.metal, oxide, 6, .009, 1)
  })
}

// The oxidised binding wire turns under the cap, crosses the saddle and
// returns to the other side of the same pin. It is visible in silhouette
// at the two ends of each street and on the heavy lower conductor.
function tiePin(g, x, y, z, side) {
  const path = [[x,y-.006,z+side*.014]]
  for (let i = 0; i <= 11; i++) {
    const t = i/11
    const a = (.08 + .85*t)*TAU
    path.push([x+.035*sin(a),y+.016-.026*t,z+side*.035*cos(a)])
  }
  path.push([x-.006,y+.004,z+side*.015])
  cable(g,path,.0043,0x885d3c,3,M.metal)
}

function arms(p) {
  const {w, g, r, centre, pins} = p
  for (const base of [0, 3]) {
    const [, y, z] = pins[base]
    const h = y - .204
    const steel = tint(iron, r(.78, 1.23))
    const length = pins[2][0] * 2 + (base ? .263 : .322)
    g.box(0, h, z + .023, length, .071, .045, M.metal, steel)
    g.box(0, h + .037, z, length + .009, .011, .104, M.metal, tint(steel, 1.29))
    g.box(0, h - .034, z, length + .008, .009, .072, M.metal, tint(steel, .82))
    band(p, h - .028, .064, iron)
    w.detail(1, () => {
      // Zinc is gone where water stands on the channel and round the bolts.
      // Rust scale blooms there and runs down the outer web.
      const q = rng(p.seed ^ (base + 1) * 0x9e37)
      for (let i = 0; i < 7; i++) {
        const x = q(-.5, .5) * (length - .03), width = q(.018, .075), drop = q(.012, .058)
        const top = h + .034, col = tint([0x7a3f22, 0x5c3626, 0x8e5530][i % 3], q(.86, 1.12))
        g.face([x - width, top - drop * .4, z - .0003], [x + width, top - drop * .5, z - .0003],
          [x + width * .7, top, z - .0003], [x - width * .8, top, z - .0003], M.metal, col)
        if (i % 2) g.face([x - .005, h - q(.022, .033), z - .0004], [x + .006, h - q(.018, .033), z - .0004],
          [x + .007, h + .02, z - .0004], [x - .006, h + .02, z - .0004], M.metal, tint(0x6b3b22, q(.8, 1.1)))
      }
    })
    // The saddle physically joins the rolled channel to the pole strap. The
    // braces are structural too and stay visible with the pole at every LOD.
    g.box(0, h, z + .062, .146, .084, .091, M.metal, 0x534434)
    for (const s of [-1, 1]) {
      g.bar([s * .034, h - .263, centre(h - .263) - .05],
        [s * (length * .5 - .08), h - .004, z + .014],
        .019, M.metal, steel, 4)
      w.detail(2, () => {
        for (const dx of [.061, length * .5 - .08]) {
          g.bar([s * dx, h, z + .052], [s * dx, h, z - .016], .019,
            M.metal, 0x886749, 6, .016, 1)
        }
      })
    }
    for (const [x] of pins.slice(base, base + 3)) {
      g.bar([x, h - .07, z], [x, y - .043, z], .021, M.metal, steel, 6, .016)
      const ceramic = r() < .17 ? 0x7d4a32 : r() < .55 ? 0xb0bfad : 0xcbcab4
      g.bar([x, y - .117, z], [x, y, z], .034, M.glass,
        tint(ceramic, .75), 8, .024, 1)
      // The wire axis goes through the dark groove of the pin cap.
      g.bar([x, y - .017, z], [x, y + .021, z], .026, M.metal, 0x514a40, 7, .032, 1)
      w.detail(1, () => {
        const tier = (a, b, radius, upper, shade) => g.bar(
          [x, y + a, z], [x, y + b, z], radius,
          M.glass, tint(ceramic, shade), 8, upper)
        tier(-.114, -.107, .032, .059, .57)
        tier(-.107, -.097, .059, .059, 1.08)
        tier(-.097, -.068, .059, .029, .94)
        tier(-.068, -.058, .029, .047, .58)
        tier(-.058, -.049, .047, .048, 1.12)
        tier(-.049, -.018, .048, .025, .96)
        // The tie is attached to the pin cap, not to the level-of-detail
        // geometry of the cable. Removing it cannot break a long span.
        if (base === 3 && x === pins[3][0] || [0,18,20,30].includes(p.landing)) {
          w.detail(2, () => tiePin(g,x,y,z,p.side))
        }
      })
    }
  }
}

function cabinet(p, y, warning) {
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
    if (warning) utilityWarning(f,p.landing >= 20)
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
      f.bar([x, -.051, -.324], [x, -.015, -.324], .004, M.metal, 0x939283, 4)
    }
    f.box(.136, -.059, -.331, .038, .038, .018, M.metal, 0xb38c4e)
  })
}

function meterCabinet(p, y, col) {
  const f = p.front(y)
  for (const h of [-.174, .174]) {
    band(p, y + h - .023, .047, iron)
    f.box(0, h, -.111, .374, .042, .052, M.metal, iron)
  }
  const rust = 0x6e422d
  f.box(0, 0, -.2, .324, .506, .155, M.metal, col)
  f.box(0, .262, -.206, .371, .019, .238, M.metal, tint(col, .78))
  f.box(0, .252, -.322, .369, .023, .009, M.metal, rust)
  f.box(0, .063, -.285, .275, .285, .035, M.metal, 0x423d34)
  f.box(0, -.155, -.284, .276, .125, .036, M.metal, tint(col, .86))
  p.w.detail(1, () => {
    meterFace(f, p.landing)
    for (const x of [-.133, .133]) {
      f.box(x, .063, -.307, .013, .286, .012, M.metal, tint(col, .7))
      for (const h of [-.129, .18]) f.bar([x, h, -.297], [x, h, -.316], .007,
        M.metal, rust, 6, .006, 1)
    }
    for (const x of [-.087, -.03, .03, .087]) {
      f.bar([x, -.179, -.303], [x, -.179, -.32], .012, M.metal, 0x68533b, 6, .009, 1)
      f.panel(x, -.179, -.321, .012, .003, M.plain, 0x42372c)
    }
    f.box(.032, -.078, -.314, .045, .046, .021, M.metal, 0x907045)
    f.bar([.031, -.073, -.323], [.031, -.108, -.34], .005, M.metal, iron, 5)
    f.box(.031, -.117, -.341, .026, .023, .011, M.metal, 0xb48656)
  })
}

// Short rubber leads sag in smooth bends between points of support. Limit
// the tangent to the shorter adjacent segment at a gland or a tight elbow.
function lead(f, knots, radius, colour, sides, material) {
  const lengths = knots.slice(1).map((b, i) => Math.hypot(...sub(b, knots[i])))
  const tangents = knots.map((q, i) => {
    const dir = unit(sub(knots[i + 1] ?? q, knots[i - 1] ?? q))
    return times(dir, min(lengths[i - 1] ?? Infinity, lengths[i] ?? Infinity) / 3)
  })
  const path = [knots[0]]
  for (let i = 1; i < knots.length; i++) {
    const a = knots[i - 1], d = knots[i]
    const b = plus(a, tangents[i - 1]), c = sub(d, tangents[i])
    for (const t of [1 / 3, 2 / 3]) {
      const m = blend(b, c, t)
      path.push(blend(blend(blend(a, b, t), m, t), blend(m, blend(c, d, t), t), t))
    }
    path.push(d)
  }
  cable(f, path, radius, colour, sides, material)
}

// The first and last sections of a reserve loop both enter the iron keeper.
// Its top rail goes through the return coils and is bolted to the junction box.
function reserveLoops(p, f, x, z, diameter, turns, wire) {
  const r = p.r
  const A = diameter * .5, B = A * r(1.01, 1.19)
  const lean = r(-.24, .29)
  const steps = diameter > .4 ? 32 : 24
  const n = steps * turns
  const path = [[x - .039, 0, z]]
  let lowest
  for (let i = 0; i <= n; i++) {
    const t = i * TAU / steps, q = i / n - .5
    const u = sin(t) * (A + .056 * q + .009 * sin(1.75 * t))
    const v = cos(t) * (B + .056 * q + .005 * cos(2.31 * t)) - B
    const b = [
      x + u + q * .037 + lean * v,
      v - .031 * q + .016 * sin(t * .27),
      z + .095 * q + .021 * sin(t * .63) + u * lean,
    ]
    path.push(b)
    if (i === steps * (.5 + floor(turns / 2))) lowest = b
  }
  path.push([x + .048, 0, z])
  cable(f, path, wire, rubber)
  f.bar([x - .081, 0, z], [x + .084, 0, z], .018, M.metal, iron, 6, .018, true)
  f.bar([0, 0, -.176], [x, 0, z], .021, M.metal, 0x70503b, 4)
  f.bar([x, .006, z + .062], [x, -.005, z - .063], .016, M.cloth, 0x675b44, 5, .013, true)
  if (turns > 3) {
    const [a, b] = lowest
    f.bar([a, b, z - .05], [a, b, z + .061], .014, M.cloth, 0x504538, 5, .012, true)
  }
}

// PVC rising out of the pavement and curling into a cable gland under the
// cabinet. In the rotated service frame the tilt of the pole is along x.
function conduit(p, box, sign, straps) {
  const f = p.front(box)
  const axis = h => p.side * (p.centre(box) - p.centre(h))
  const at = h => [axis(h) + sign * (p.radius(h) + .016), h - box, -.047]
  const path = [at(-.117), at(.22), at(box - .602)]
  path.push([sign * .132, -.515, -.068], [sign * .129, -.464, -.119],
    [sign * .122, -.43, -.199], [sign * .113, -.384, -.222], [sign * .112, -.231, -.229])
  lead(f, path, .023, 0xa09a89, 8, M.metal)
  f.bar([sign * .112, -.317, -.229], [sign * .112, -.234, -.229], .034,
    M.metal, 0x665541, 7, .032, true)
  for (const h of straps) {
    const [x, y, z] = at(h)
    f.bar([x, y - .006, z], [x, y + .038, z], .029, M.metal, iron, 8, .03, true)
    f.box(x - sign * .032, y + .014, z, .094, .03, .028, M.metal, iron)
    f.bar([x - sign * .03, y + .014, z], [x - sign * .03, y + .014, z - .046],
      .009, M.metal, 0x815232, 6, .008, 1)
  }
  const h = .551
  const [x, y, z] = at(h)
  f.bar([x, y, z], [x, y + .091, z], .027, M.metal, 0x7f7869, 8, .027, true)
}

function junction(p, gear) {
  const { w, side, r } = p
  const { box, hub, turns, coil, second } = gear
  const f = p.front(hub)
  const end = index => {
    const [x, y, z] = p.pins[index]
    return [side * (p.centre(hub) - z), y - hub, side * x]
  }
  band(p, hub - .037, .069, iron)
  // Every line begins or ends inside a metal case or at the wire groove on
  // a pin. The case and its bracket belong to the same LOD as the main lead.
  f.box(0, 0, -.119, .202, .104, .117, M.metal, iron)
  f.box(0, 0, -.19, .194, .185, .101, M.metal, 0x514f46)
  if (gear.feed && w.landings[p.landing]) houseFeed(f, w.landings[p.landing], side, ...gear.feed)
  const leads = [side > 0 ? 3 : 5, 4, side > 0 ? 0 : 2, 1]
  const rise = i => {
    const pin = end(leads[i]), [x, h, z] = pin
    const u = (i - 1.5) * .047
    const a = (i % 2 ? 1 : -1) * r(.142, .216)
    const path = [
      [u, .053, -.181], [u, .163, -.186 - i * .012],
      [a * .72, h * .32, -.155], [a, h * .59, -.162 - .019 * i],
      [a * .93 + x * .37, h * .778, z - .102],
      [x + a * .437, h - .119, z - .119], [x + a * .159, h - .041, z - .079], pin,
    ]
    lead(f, path, i === 0 ? .0195 : r(.007, .012), [0x313232, 0x493d34, 0x272527, 0x635646][i])
  }
  rise(0)
  w.detail(1, () => {
    const mainX = second ? -.107 : r(-.074, .087)
    if (coil) reserveLoops(p, f, mainX, -.319, coil, turns, .012)
    if (second) reserveLoops(p, f, .241, -.238, second, 2, .009)
    for (let i = 1; i < (box ? 4 : 2); i++) rise(i)
    for (const x of [-.074, .074]) {
      f.bar([x, 0, -.237], [x, 0, -.251], .012, M.metal, 0x735b40, 6, .009, 1)
    }
  })
  if (!box) return
  const h = box - hub, dx = side * (p.centre(hub) - p.centre(box))
  lead(f, [
    [dx - .093, h + .195, -.203], [dx - .102, h + .383, -.197],
    [dx - .157, h + .625, -.171], [-.154, -.214, -.168], [-.071, -.068, -.18],
  ], .018, 0x373535)
  w.detail(1, () => {
    // A drip loop below each gland keeps water out of the service box.
    for (let i = 0; i < (gear.meter ? 1 : gear.riser ? 2 : 3); i++) {
      const dir = i % 2 ? 1 : -1
      const x = dx + (i - 1) * .056, z = -.167 - i * .029
      const b = dir * r(.203, .277)
      const path = [
        [x, h - .231, z], [x, h - .343, z], [x * 1.1, h - .443, z],
        [b * .53, h - .493, z - .013], [b * .87, h - .486, z], [b, h - .397, z],
        [b * 1.09, h - .151, -.131], [b * 1.012, h + .166, -.119],
        [b * .84, h + .399, -.127], [dir * .137, -.194, -.158], [dir * .057, -.061, -.201],
      ]
      lead(f, path, r(.008, .0125), i % 2 ? rubber : 0x433931)
      f.bar([x, h - .233, z], [x, h - .297, z], .021, M.metal, 0x535049, 5, .016, 1)
    }
  })
}

// Through-bolted clamp and hook for the telephone messenger, on the shop
// side of the uphill face so both spans clear the concrete.
function messenger(p) {
  const { g, centre, radius, side } = p
  const y = p.pins[3][1] - .64, x = -side * .21, z = centre(y) - radius(y) - .05
  band(p, y - .031, .062, iron)
  g.bar([0, y, centre(y)], [x, y, z], .013, M.metal, tint(iron, .86), 4)
  g.box(x, y, z, .034, .052, .03, M.metal, 0x4b4740)
  p.w.detail(1, () => g.bar([x, y + .026, z], [x, y + .062, z], .008, M.metal, oxide, 5, .006, 1))
  return g.at(x, y - .012, z)
}

export function oldPole(f, height = 7.1, index, side) {
  const p = form(f, height, index, side)
  const {w} = p
  const gear = fixtures[index / 2] || { straps:[] }
  const {box, hub, straps, riser} = gear
  p.straps = [...straps, p.pins[4][1] - .232, p.pins[1][1] - .232]
  if (hub) p.straps.push(hub - .037)
  if (box) p.straps.push(box - .202)
  shaft(p)
  for (const [i, y] of straps.entries()) band(p, y, gear.course ? .021 : .032, i ? iron : dust, !gear.course)
  arms(p)
  if (gear.meter) meterCabinet(p, box, gear.meter)
  else if (box) cabinet(p, box, gear.warning)
  if (riser) conduit(p, box, riser, straps)
  if (hub) junction(p, gear)
  if (gear.mark) w.detail(2, () => poleStencil(p, gear.mark, .23 * p.side))
  if (gear.course) w.detail(1, () => coursePlacard(p))
  poleBills(p)
  const site = {
    x:f.x, y:f.y, z:f.z, angle:f.a, i:index, side:p.side, height,
    pins:p.pins.map(pin => f.at(...pin)), bundle:messenger(p),
  }
  const bank = index >= 20 ? (w.marketPoles ??= []) : (w.utilityPoles ??= [])
  bank.push(site)
  return site
}
