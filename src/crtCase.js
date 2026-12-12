// Supplemental bezel and controls on the home set. The existing animation
// anchor is centred on the tube, 24 mm in front of the moulded fascia.
import { M, cos, sin, PI, rng, tint } from './math.js'
import { World } from './world.js'
import { cardUV } from './inkAtlas.js'

const cases = new WeakMap()

function tube(w, h) {
  return (x, y, overlay = 0) => {
    const u = x / 320 - 1, v = 1 - y / 240
    // A short radius at the corners blends into the much flatter bow of
    // each long side. Keep the live picture and standby reflections coincident.
    const corner = (u * v) ** 14
    return [
      w * .496 * u * (1 - .036 * v ** 4 - .043 * corner),
      h * .497 * v * (1 - .045 * u ** 4 - .065 * corner),
      -.002 - .022 * (1 - .86 * u * u) * (1 - .76 * v * v) - overlay,
    ]
  }
}

function surround(f, glass, w, h) {
  // Rubber seat, inner shadow, rounded reveal and rubbed edge. The first
  // ring uses the same 12 x 16 edge vertices as the picture.
  for (const horizontal of [true, false]) for (const side of [-1, 1]) {
    const n = horizontal ? 12 : 16
    let prev
    for (let i = 0; i <= n; i++) {
      const u = horizontal ? 2 * i / n - 1 : side
      const v = horizontal ? side : 2 * i / n - 1
      const p = glass((u + 1) * 320, (1 - v) * 240)
      const corner = (u * v) ** 14
      const ring = [
        p,
        [p[0] * 1.008, p[1] * 1.011, p[2] + .0012],
        [.506 * w * u * (1 - .03 * v ** 4 - .03 * corner),
          .511 * h * v * (1 - .037 * u ** 4 - .047 * corner), -.0013],
        [.514 * w * u, .5145 * h * v, .0007],
        [.518 * w * u, .518 * h * v, .0014],
      ]
      if (prev) {
        const colors = [0x383b35, 0x171a19, 0x373935, 0x777871]
        const sheen = horizontal ? side < 0 ? 1.17 : .63 : side < 0 ? .8 : .94
        for (let k = 0; k < 4; k++) {
          f.face(prev[k], ring[k], ring[k+1], prev[k+1], M.plain, colors[k], sheen)
        }
      }
      prev = ring
    }
  }
}

function switchedOff(f, glass) {
  for (let j = 0; j < 16; j++) for (let i = 0; i < 12; i++) {
    const l = i * 640 / 12, r = (i + 1) * 640 / 12, t = j * 30, b = t + 30
    const reflection = (a, b) => {
      const spot = Math.exp(-((a - 2) ** 2 * .55 + (b - 5) ** 2 * .15))
      return .38 + .43 * spot + .31 * (1 - b / 16)
    }
    f.face(glass(l, b), glass(r, b), glass(r, t), glass(l, t),
      M.glass, 0x263135, [
        reflection(i, j + 1), reflection(i + 1, j + 1), reflection(i + 1, j), reflection(i, j),
      ], [i / 12, 1 - (j + 1) / 16, 1 / 12, 1 / 16])
  }
}

function controls(f, w) {
  const a = f.child(.041 * w, -.388 * w, .024)
  const ink = 0xbdb89f, grey = 0x645f54
  const r = rng(93651)
  // Worn mould lines. The upper lip catches the lamp by the bed.
  a.panel(0, .702 * w, -.0006, .966 * w, .0038, M.plain, 0x79766b)
  a.panel(0, .697 * w, -.0004, .963 * w, .0018, M.plain, 0x31312e)
  a.panel(0, .054 * w, -.0009, .972 * w, .0022, M.plain, 0x2f2f2a)
  a.panel(0, .06 * w, -.0008, .971 * w, .0026, M.plain, 0x777467)
  for (const side of [-1, 1]) {
    a.panel(.489 * w * side, .379 * w, -.0004, .0029, .638 * w, M.plain, 0x807e72)
    a.panel(.485 * w * side, .379 * w, -.0006, .0022, .638 * w, M.plain, 0x31312e)
    a.panel((.419 + .055 * side) * w, .41 * w, -.0046, .0026, .539 * w, M.plain, 0x383a38)
  }

  // Hard plastic ribs on the grille and the original two grille slot covers.
  for (let j = 0; j < 32; j++) {
    const y = (.155 + j * .0165) * w
    a.panel(.419 * w, y, -.0042, .102 * w, .0024, M.plain, 0x343534, .85)
    a.panel(.419 * w, y + .00135, -.0043, .102 * w, .0007, M.plain, 0x8a8371)
  }
  for (const sign of [-1, 1]) {
    const y = (.41 + sign * .252) * w
    a.bar([.419 * w, y, -.0045], [.419 * w, y, -.006], .0067, M.plain, 0x383934, 8, .0054, 1)
    a.panel(.419 * w, y, -.0064, .006, .0016, M.plain, 0x191b1c)
  }

  // Separate keys, minus and plus, channel chevrons, power rocker and badge.
  for (let i = 0; i < 5; i++) {
    const x = (.159 + i * .035) * w, y = .078 * w
    a.panel(x, y, -.0169, .021 * w, .009 * w, M.plain, tint(grey, r(.73, .94)))
    a.panel(x, y + .0048, -.0171, .024 * w, .001, M.plain, 0x8a887b)
    if (!i) a.panel(x, y, -.0172, .0064, .0015, M.plain, ink)
    else if (i < 3) {
      a.panel(x, y, -.0172, .007, .0011, M.plain, ink)
      if (i === 2) a.panel(x, y, -.0174, .0012, .005, M.plain, ink)
    } else {
      const y1 = y + (i === 3 ? -.0021 : .0021)
      a.face([x-.0038, 2*y-y1, -.0172], [x+.0038, 2*y-y1, -.0172],
        [x+.0004,y1,-.0172], [x-.0004,y1,-.0172], M.plain, ink)
    }
  }
  const x = .415 * w, y = .114 * w
  a.panel(x, y, -.0185, .042 * w, .034 * w, M.plain, 0x50504a)
  a.panel(x, y + .014, -.0188, .043 * w, .0017, M.plain, 0x929083)
  for (let j = 0; j < 12; j++) {
    const key = (i, radius) => [x + sin(i) * radius, y + cos(i) * radius, -.019]
    const u = PI * (.19 + j * .135), v = u + .135 * PI
    a.face(key(u, .0061), key(v, .0061), key(v, .0078), key(u, .0078), M.plain, ink)
  }
  a.panel(x, y + .0052, -.019, .002, .009, M.plain, ink)
  a.panel(0, .081 * w, -.0026, .089 * w, .014 * w, M.plain, 0x514e43)
  for (let j = -2; j <= 2; j++) {
    const x = j * .0072
    a.face([x-.0048,.081*w-.003,-.003], [x-.001,.081*w-.003,-.003],
      [x+.0048,.081*w+.003,-.003], [x+.001,.081*w+.003,-.003], M.plain, ink)
  }
  // Dust and tiny knocks around the frequently used controls.
  for (let i = 0; i < 48; i++) {
    const x = r(-.456, .439), y = x > .125 ? r(.062, .096) : r(.055, .09)
    a.panel(x * w, y * w, -.0011, r(.0008, .006), r(.0003, .0014),
      M.plain, r() < .5 ? 0x2e302d : 0x938974, .87)
  }
}

function topCover(f, w, signs) {
  const z = .137 * w
  const a = f.child(.041 * w, .3265 * w + .001, .024)
  const r = rng(625)
  // A mottled upper moulding catches more dust than the vertical front.
  const dust = cardUV(signs, 'crt-dust')
  if (dust) a.floor(0, 0, .098 * w, .998 * w, .192 * w, M.sign, 0xffffff,
    [1, .94, .81, .87], dust)
  a.floor(0, .0003, .014 * w, .972 * w, .0029, M.plain, 0x938976)
  a.floor(0, .0003, .017 * w, .972 * w, .0014, M.plain, 0x393933)
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * .03 * w
    a.floor(x, .0004, z, .018 * w, .089 * w, M.plain, 0x746e5f)
    a.floor(x - .0007, .0008, z - .001, .014 * w, .086 * w, M.plain, 0x242422, .39)
    a.floor(x + .0043, .0011, z - .001, .0018, .084 * w, M.plain, 0x39352a, .67)
  }
  for (let k = 0; k < 45; k++) {
    const c = a.child(r(-.46, .46) * w, .00025, r(.03, .186) * w, r(-.54, .71))
    c.floor(0, 0, 0, r(.001, .021), r(.0004, .0015),
      M.plain, r() > .5 ? 0x8b806c : 0x504b42, r(.69, 1.07))
  }
  const uv = cardUV(signs, 'crt-repair')
  if (!uv) return
  const p = a.child(.328 * w, .00086, .113 * w, .172)
  p.floor(.001, -.00039, -.0003, .084, .0525, M.plain, 0x48443c, .85)
  const corner = i => (i === 2 ? .006 : i === 1 ? .00018 : 0)
  for (let i = 0; i < 2; i++) {
    const x = (i - 1) * .041
    p.face([x, corner(i), -.026], [x+.041, corner(i+1), -.026],
      [x+.041, 0, .026], [x, 0, .026], M.sign, 0xffffff, .94,
      [uv[0]+uv[2]*i*.5,uv[1],uv[2]*.5,uv[3]])
  }
}

export function cabinet(screen, world, lightGroups, signs) {
  if (cases.has(screen)) return cases.get(screen)
  const { width, height, pos, angle } = screen
  const glass = tube(width, height)
  function bake(draw) {
    const local = new World()
    draw(local.root.child(...pos, angle))
    const groups = local.finish().groups
    lightGroups(groups, world.lamps, .12)
    return groups
  }
  const housing = bake(f => {
    surround(f, glass, width, height)
    controls(f, width / .748)
    topCover(f, width / .748, signs)
  })
  const standby = bake(f => switchedOff(f, glass))
  const frame = { glass, housing, standby }
  cases.set(screen, frame)
  return frame
}
