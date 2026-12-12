import { cableHeight } from './crtArt.js'
import { cabinet } from './crtCase.js'
import { cardUV } from './inkAtlas.js'
import { M, clamp, floor, sin, smooth } from './math.js'

const frac = t => t - floor(t)

// The set is already switched by the home schedule in household(). The local
// evening bulletin has its own ident. The other slots show the neighbourhood
// weather and a view of the river after dark. Nothing is streamed or fetched.
export function programme(sky) {
  const { hour } = sky.climate
  if (hour >= 18.5 && hour < 20) return 'news'
  return hour >= 20 || (hour >= 17.5 && sky.dayMix < .24) ? 'night' : 'weather'
}

function digitIndex(char) {
  return char === ':' ? 10 : char === '-' ? 11 : Number(char)
}

export function television(moving, screen, t, state, on, lightGroups) {
  const { signs, sky, world } = state
  const { housing, standby, glass } = cabinet(screen, world, lightGroups, signs)
  world.groups.push(...housing)
  const { width: w, height: h, pos, angle } = screen
  const f = moving.root.child(...pos, angle)
  const frame = w / .748
  f.panel(.428 * frame, -.217 * frame, .0175, .0124, .0054, M.night, on ? 0x90bb51 : 0xbb351e)
  if (!on) {
    world.groups.push(...standby)
    return
  }
  const slot = programme(sky)
  const cycle = frac(t / 28)
  const channel = slot === 'news' && cycle >= .24 && cycle < .93 ? 'field' : slot
  const main = cardUV(signs, 'crt-' + channel)
  if (!main) {
    // Headless layout checks without a canvas have no illustration atlas.
    f.panel(0, 0, -.003, w, h, M.night, 0x41637b)
    return
  }
  const c = sky.climate, title = channel === 'news'
  const overcast = channel === 'weather' ? .24 * c.rain + .09 * c.cloud : 0
  const shimmer = 1 + .011 * sin(t * 24.2) + .007 * sin(t * 9.7)
  const gain = (.65 + sky.dayMix * .21) * shimmer
  const scan = frac(t * .361 + .791)

  function brightness(x, y) {
    const band = 1 - smooth(0, .095, Math.abs(y / 480 - scan))
    const sheen = title ? 1 - smooth(0, 96, Math.abs(x + y * .23 - 1024 * frac(t / 6.3) + 84)) : 0
    const falloff = (x / 320 - 1) ** 2 + (y / 240 - 1) ** 2
    const clouds = overcast * smooth(68, 121, y) * (1 - smooth(314, 379, y)) * smooth(262, 358, x)
    return 1 + gain * (1 - .257 * falloff + .165 * band + .22 * sheen - clouds)
  }

  // Lock the station flag to the tube while the title pushes in. The row
  // displacement is shared across adjacent faces so the image never tears.
  const pulse = title ? smooth(0, .085, cycle) * (1 - smooth(.16, .24, cycle)) : 0
  const crop = .009
  const [u0, v0, du, dv] = main
  const cols = 12, rows = 16
  function sweep(j) {
    const trim = crop + .022 * pulse * smooth(2, 5, j)
    const span = 1 - 2 * trim
    const ripple = slot === 'news' ? 0 : smooth(315, 429, j * 30) * .0046 * sin(3.4 * j + 2.21 * t)
    const jitter = .00066 * sin(1.2 * j + 20 * t) + .0004 * sin(7.5 * j - 34 * t)
    return {
      u: u0 + du * (trim + ripple + jitter),
      v: v0 + (trim + (1 - j / rows) * span) * dv,
      dx: du * span / cols
    }
  }
  let high = sweep(0)
  for (let j = 0; j < rows; j++) {
    const top = j * 480 / rows, bottom = (j + 1) * 480 / rows
    const low = sweep(j + 1)
    for (let i = 0; i < cols; i++) {
      const left = i * 640 / cols, right = (i + 1) * 640 / cols
      const ub = low.u + i * low.dx, ut = high.u + i * high.dx
      f.face(
        glass(left, bottom), glass(right, bottom), glass(right, top), glass(left, top),
        M.sign, 0xffffff,
        [brightness(left, bottom), brightness(right, bottom), brightness(right, top), brightness(left, top)],
        [ub, low.v, ub + low.dx, low.v, ut + high.dx, high.v, ut, high.v]
      )
    }
    high = low
  }

  function sprite(uv, count, index, x, y, width, height) {
    if (!uv) return
    const [u, v, du, dv] = uv
    const at = (x, y) => glass(x, y, .00135)
    f.face(at(x, y + height), at(x + width, y + height), at(x + width, y), at(x, y),
      M.sign, 0xffffff, brightness(x, y), [u + du * index / count, v, du / count, dv])
  }

  const digits = cardUV(signs, 'crt-number')
  function line(value, x, y, width, height) {
    for (const char of value) {
      sprite(digits, 12, digitIndex(char), x, y, width, height)
      x += width
    }
  }

  const minutes = Math.round(c.hour * 60)
  const pad = value => String(value).padStart(2, '0')
  line(pad(floor(minutes / 60) % 24) + ':' + pad(minutes % 60), 502, 32, 19, 31)
  if (channel === 'field') {
    line(pad(c.month + 1) + '-' + pad(c.day), 481, 399, 18, 28)
    tram(glass, f, t, (cycle - .24) / .69, cardUV(signs,'crt-cabin'), crop)
  }
  if (channel === 'weather') {
    const icon = c.rain > .025 ? 2 : c.mist > 1.59 ? 3 : c.cloud > .38 ? 1 : 0
    sprite(cardUV(signs, 'crt-sky'), 4, icon, 38, 145, 83, 83)
    const temp = String(clamp(Math.round(c.temp), -9, 49))
    line(temp, 213 - temp.length * 42, 148, 42, 71)
  }

  if (!title) ferry(glass, f, t, channel === 'night')
}

function tram(glass, f, t, phase, art, crop) {
  if (!art) return
  // Start and end on a hard broadcast cut with the car entirely in shot.
  const span = 1 - 2 * crop
  const x = 573 - 480 * phase, y = cableHeight(x)
  const s = .54 + .58 * phase
  const sway = 2.4 * sin(t * 1.37)
  const at = (u, v, lift = .0012) => glass((u - 640 * crop) / span, (v - 480 * crop) / span, lift)
  const ink = 0x26303a
  const cx = x + sway, cy = y + 36 * s
  for (const side of [-1, 1]) {
    const a = x + side * 13 * s, b = cx + side * 29 * s
    const l = a - 6 * s, r = a + 6 * s
    const yl = cableHeight(l), yr = cableHeight(r)
    f.face(at(l, yl + 4 * s), at(r, yr + 4 * s), at(r, yr - 4 * s), at(l, yl - 4 * s), M.night, ink)
    f.face(at(b - 2 * s, cy), at(b + 2 * s, cy), at(a + 2 * s, cableHeight(a)),
      at(a - 2 * s, cableHeight(a)), M.night, ink)
  }
  const body = (u, v) => at(cx + u * s, cy + v * s + u * sway * .012, .0016)
  f.face(body(-56, 56), body(56, 56), body(56, 0), body(-56, 0), M.sign, 0xffffff, 1.62, art)
}

function ferry(glass, f, t, night) {
  // A passenger boat labours across the lower third. Clip it to the inner
  // screen so neither the white wake nor the pennant escapes the bezel.
  const p = frac(t * .038 + .276) * 762 - 61
  const b = 365 + 1.17 * sin(t * 3.4) + .94 * sin(t * 2)
  const rect = (x, y, width, height, color, lift) => {
    const a = clamp(p + x, 4, 636), r = clamp(p + x + width, 4, 636)
    if (r <= a) return
    const at = (x, y) => glass(x, b + y, lift)
    f.face(at(a, y + height), at(r, y + height), at(r, y), at(a, y), M.night, color, 1)
  }
  for (let i = 0; i < 5; i++) {
    const w = 10 + 9 * sin(i * 4.15 + 3 * t)
    rect(-53 + i * 8, 4 + 2.7 * sin(i), w, 1.6, night ? 0x889eaa : 0xe7cda7, .0011)
  }
  if (p > 29 && p < 608) {
    const bow = (x, y) => glass(p + x, b + y, .0015)
    f.face(bow(-23,5), bow(21,5), bow(31,-3), bow(-25,-2), M.night, 0x24354a)
  } else rect(-24, -2, 52, 6.7, 0x24354a, .0015)
  rect(-21, -9, 41, 7, 0xd7c193, .0017)
  rect(-14, -14, 27, 6, 0xabc9ce, .0018)
  rect(-15, -16, 30, 2, 0x974733, .0019)
  rect(6, -25, 1.7, 10, 0x414651, .002)
  rect(-2, -25, 9, 5, 0xe04421, .0022)
  for (let i = 0; i < 6; i++) {
    rect(-19 + i * 6.5, -8, 4, 4, night ? 0xffdf7c : 0x254454, .0023)
  }
}
