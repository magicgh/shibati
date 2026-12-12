import { M, abs, clamp, cos, floor, max, min, mix, rng, sin, smooth } from './math.js'
import { fractures, pores } from './wear.js'

// Two extra slices in the same texture array. Mesh IDs, atlas dimensions
// and the channels used by the leaves, skin, broth and rain stay unchanged.
export const mineralLayer = Object.keys(M).length
export const gritLayer = mineralLayer + 1

const byte = n => clamp(Math.round(n * 255), 0, 255)

// Grit dragged across the face cuts several neighbouring grooves. At the
// two close-up scales, a texel covers 0.88 mm and 0.32 mm respectively.
// Rasterise the pressure profile across the stroke so it can taper below
// a texel and carry on over a tile boundary without breaking up.
function abrasions(N) {
  const out = new Float32Array(N * N), r = rng(47862)
  const scale = N / 256
  for (let group = 0; group < 39; group++) {
    const x = r(0, N), y = r(0, N), theta = r(-.86, .81)
    const length = r(11, 62) * scale, count = floor(r(2, 7))
    const bend = r(-.135, .135), pressure = r(.34, .93)
    for (let g = 0; g < count; g++) {
      const angle = theta + r(-.066, .066), c = cos(angle), s = sin(angle)
      const offset = r(-4.75, 4.75) * scale, start = r(-.32, .23) * length
      const n = Math.ceil(r(.94, 1.94) * length)
      const width = r(.146, .47) * scale
      for (let j = 0; j < n; j++) {
        const t = j / n, d = length * t + start
        const u = x + offset * c + d * (s + bend * t)
        const v = y - offset * s + d * c
        const f = pressure * (4 * t * (1 - t)) * r(.72, 1)
        const ix = Math.round(u), iy = Math.round(v)
        for (let yy = iy - 1; yy <= iy + 1; yy++) {
          const row = ((yy + N) % N) * N
          for (let xx = ix - 1; xx <= ix + 1; xx++) {
            const i = row + (xx + N) % N
            const a = .68 + width - (xx - u) ** 2 - (yy - v) ** 2
            if (a > 0) out[i] = max(out[i], clamp(a) * f)
          }
        }
      }
    }
  }
  return out
}

// Approximately 22 cm across. Dark inclusions, loose quartz and the lip
// around a hollow share a height field so the relief follows the grain.
// RG = reflected brightness and height. BA = signed slopes centred at 128.
function gritMap(pixels, N, fields) {
  const { cloud, dust, sand, fine, mid } = fields
  const pits = pores(N, 208912, fine, 187, 3120, 'grit')
  const scratches = abrasions(N), hairlines = fractures(N, 61341, 8)
  const random = rng(83561), start = gritLayer * N * N * 4
  for (let i = 0, p = start; i < N * N; i++, p += 4) {
    const speck = random(-1, 1), cavity = pits[i]
    const crystal = smooth(.43, .87, .451 * sand[i] + .38 * fine[i] + .293 * speck + .217 * dust[i])
    const polish = smooth(-.16, .57, .49 * mid[i] + .41 * cloud[i] + .21 * dust[i])
    const cut = scratches[i] * (.49 + .51 * polish) + .87 * hairlines[i]
    const fineGrain = (.045 * dust[i] + .074 * sand[i] + .092 * fine[i] + .082 * speck)
      * (1.08 - .4 * polish)
    const coarse = .041 * cloud[i] + .023 * mid[i]
    pixels[p] = byte(.531 + fineGrain + coarse + .219 * crystal + .294 * cavity - .227 * cut)
    pixels[p + 1] = byte(.521 + fineGrain * .72 + coarse + .134 * crystal + .287 * cavity - .205 * cut)
  }
  const gain = clamp(N / 256, .52, 1.8) * .596
  for (let y = 0; y < N; y++) {
    const row = start + y * N * 4
    const up = start + ((y + N - 1) % N) * N * 4
    const down = start + ((y + 1) % N) * N * 4
    for (let x = 0; x < N; x++) {
      const p = row + x * 4
      const dx = pixels[row + (x + N - 1) % N * 4 + 1] - pixels[row + (x + 1) % N * 4 + 1]
      const dy = pixels[up + x * 4 + 1] - pixels[down + x * 4 + 1]
      pixels[p + 2] = clamp(Math.round(128 + dx * gain), 0, 255)
      pixels[p + 3] = clamp(Math.round(128 + dy * gain), 0, 255)
    }
  }
}

// Mineral slice, in the local UVs of each flagstone or wall. R is the
// relative stone height, G is growth in damp recesses, B ranges from damp
// masonry through neutral (.5) to lime deposits, and A is wall growth.
// No permanent CPU height map or additional texture upload is required.
export function prepareMinerals(pixels, N, fields) {
  gritMap(pixels, N, fields)
  const { low, mid, cloud, dust, sand, fine, run, streak, fiber } = fields
  const stonePits = pores(N, 58131, dust, 55, 849, 'stone')
  const wallPits = pores(N, 78094, sand, 27, 1289)
  const frost = fractures(N, 79023, 8)
  const plaster = fractures(N, 48104, 6)
  const initial = 4 * N * N * mineralLayer
  for (let i = 0, p = initial; i < N * N; i++, p += 4) {
    const speckle = .131 * sand[i] + .096 * fine[i]
    const recess = max(0, -stonePits[i]) * .27 + frost[i] * .29
    const shelter = -.51 * mid[i] - .32 * low[i] + .235 * cloud[i] + .19 * dust[i]
    const moss = smooth(.327, .835, shelter + speckle + recess)
    const streaking = .28 * run[i] + .119 * streak[i] + .079 * dust[i]
    const seep = smooth(.26, .89, -.39 * mid[i] - .43 * cloud[i] - streaking + .073 * sand[i])
    const salt = smooth(.224, .736, .38 * mid[i] - .52 * cloud[i] + streaking + speckle)
    const algae = smooth(.36, .86, -.41 * low[i] - .37 * mid[i] - streaking + speckle + .32 * plaster[i])
    const drips = smooth(.1, .799, -.43 * run[i] - .24 * streak[i] - .137 * fiber[i] - .207 * dust[i])
    // A runnel stays wet but scours away growth in its centre. Most of the
    // deposit survives beside the flow, on the more sheltered rough edges.
    const washed = 1 - .54 * seep * seep
    pixels[p + 1] = byte(moss * (.88 + .12 * fine[i]))
    pixels[p + 2] = byte(.5 + .47 * salt - .49 * seep * (1 - .205 * seep))
    pixels[p + 3] = byte(algae * washed * (.45 + .349 * drips + .286 * seep + .24 * plaster[i] + .089 * sand[i]))
  }
  return { ...fields, stonePits, wallPits, frost, plaster, initial }
}

function flagstones(pixels, height, N, fields, rand) {
  const { q, low, mid, cloud, dust, sand, fine, fiber, horiz, vein, frost, stonePits, initial } = fields
  const base = M.stone * N * N * 4
  // Light-filled seams cross the bedding. An open crack can cut across an
  // older filled one, exposing a sliver of pale crystal on either shoulder.
  const filled = fractures(N, 710194, 7)
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const p = base + 4 * i, extra = initial + 4 * i
    const A = q[i], C = dust[i], F = sand[i], G = fine[i], grain = rand(-1, 1)
    // Veins curve gently within a piece of limestone. Fractures cross them
    // abruptly, while small flakes split off preferentially along the bed.
    const v = y + N * (.026 * low[i] + .013 * mid[i] + .004 * cloud[i] + .0017 * C)
    const top = floor(v), row = (top + N) % N, next = (row + 1) % N
    const seam = mix(vein[row * N + x], vein[next * N + x], v - top)
    const bed = .62 * seam + .38 * mix(horiz[row * N + x], horiz[next * N + x], v - top)
    const stria = mix(fiber[x * N + row], fiber[x * N + next], v - top)
    // Softer bands erode in strips. Iron-rich water stains the bed beneath
    // a split, while the harder parts polish smooth without any dark dots.
    const wear = smooth(-.08, .52, -.37 * mid[i] - .46 * cloud[i] - .29 * C - .324 * bed)
    const split = smooth(.293, .726, -.71 * bed - .29 * seam - .137 * F - .133 * stria)
    const iron = smooth(.236, .683, -.582 * seam + .355 * stria - .323 * cloud[i]
      + .293 * mid[i] - .117 * C) * (.49 + .51 * wear)
    const seams = smooth(.424, .836, .794 * bed + .166 * C + .285 * stria)
    const spall = smooth(.332, .727, -.334 * C - .401 * F - .389 * seam - .351 * stria) * wear
    const crack = frost[i], veinLight = filled[i] * (1 - .92 * crack)
    const surround = frost[x ? i - 1 : i + N - 1] + frost[x + 1 < N ? i + 1 : i + 1 - N]
      + frost[y ? i - N : i + N * (N - 1)] + frost[y + 1 < N ? i + N : x]
    const margin = clamp(.46 * surround - crack)
    const hard = smooth(-.19, .42, .51 * low[i] + .49 * mid[i] + .135 * C + .11 * seam)
    const polish = hard * (1 - .69 * wear) * (1 - .83 * crack)
    const cleft = max(0, -stonePits[i])
    const soot = smooth(.17, .71, .34 * wear + .54 * cleft + .32 * crack
      + .38 * split - .33 * cloud[i] + .1 * C - .43 * polish)
    const grit = (.074 * F + .061 * G + .047 * grain) * (1 - .37 * polish)
    const pore = stonePits[i] * (.405 + .595 * wear) * (1 - .28 * polish)
    const moss = pixels[extra + 1] / 255 * (.315 + .43 * split + .318 * wear - .123 * pore)
    const flint = smooth(.419, .751, .31 * A + .339 * C + .421 * F + .297 * grain + .284 * G)
    const cavity = smooth(.643, .968, -.29 * C - .29 * F - .464 * G - .357 * grain)
    const brightness = .956 + .116 * A + .074 * C + .084 * bed + .043 * stria + grit
      + .109 * seams + .124 * flint - .102 * split - .126 * cavity
      + .328 * pore - .407 * crack - .102 * moss - .124 * spall - .088 * iron
      + .047 * polish - .099 * soot + .294 * veinLight + .136 * margin
    const enamel = .104 * C + .131 * bed + .105 * stria + .122 * F + .086 * G + .062 * grain
      + .1 * seams + .096 * flint - .158 * split - .169 * cavity
    const relief = .224 * A + enamel * (1 - .59 * polish) + .418 * pore - .502 * crack - .197 * spall
      + .119 * veinLight + .086 * margin - .088 * soot
    height[i] = relief
    pixels[p] = byte(brightness * (191 / 255))
    const hue = .46 + .374 * A + .069 * C + .081 * bed + .092 * seam
      + .081 * pore - .12 * crack - .092 * moss + .54 * iron - .081 * soot
    pixels[p + 1] = byte(mix(hue, .547, veinLight))
    pixels[extra] = byte(.533 + .57 * relief)
    pixels[extra + 1] = byte(moss)
  }
}

function walls(pixels, height, N, mat, fields, rand) {
  const { q, low, mid, cloud, dust, sand, fine, run, streak, fiber, plaster, wallPits, initial, noise } = fields
  const block = mat === M.block, paint = mat === M.render || mat === M.peel
  const nx = block ? 6 : 10, ny = block ? 12 : 32
  const half = max(.5 * ny / N, block ? .021 : .036), shift = block ? .231 : .061
  const base = mat * N * N * 4
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const p = base + i * 4, extra = initial + 4 * i
    const A = q[i], B = cloud[i], C = dust[i], F = sand[i], G = fine[i], grain = rand(-1, 1)
    const chalk = max(0, (pixels[extra + 2] - 128) / 127)
    const wet = max(0, (128 - pixels[extra + 2]) / 128)
    const moss = pixels[extra + 3] / 255, pore = wallPits[i]
    let tone, h, stain
    if (paint) {
      const old = mat === M.peel
      const split = plaster[i]
      // Paint lifts first at the edge of a damp patch. A mineral tide mark
      // tends to form higher up the wall where the moisture dries out.
      const patch = .48 * B - .33 * mid[i] + .182 * C + .162 * streak[i]
        + .097 * F - .085 * G - .132 * low[i]
      const blister = smooth(.411, .602, patch), raised = 4 * blister * (1 - blister)
      const tide = smooth(.28, .463, wet) * (1 - smooth(.514, .744, wet))
      const plasterSkin = .53 * A + .237 * run[i] + .127 * streak[i] + .083 * C
        + .067 * F + .048 * G + .033 * grain + .088 * pore - .133 * split - .2 * blister
      // Keep a continuous field across the boundary. A hard decision here
      // would magnify single texels into square centimetres of exposed brick.
      const skin = plasterSkin + (old ? -.156 : .184)
      const cover = smooth(-.856, -.192, skin)
      const lip = 4 * cover * (1 - cover)
      const leak = max(0, -run[i] - .39 * streak[i] - .916 * A - .142)
      const mildew = smooth(.456, .784, -.426 * A - .274 * B + .174 * C + .134 * F + .137 * G + .131 * grain)
      const lime = (old ? .936 : .963) + .103 * A + .068 * C + .073 * F + .063 * G + .05 * grain
        - .33 * split - .077 * leak + .18 * pore - (old ? .132 : .084) * mildew + .081 * chalk - .056 * wet
        + .117 * raised - .121 * blister + .091 * tide
      const bed = .794 + .096 * A + .079 * C + .073 * F + .081 * grain
      tone = mix(bed, lime, cover) + .076 * lip - moss * (old ? .151 : .059)
      h = mix(-.42 + .116 * C + .082 * F + .127 * grain, .116 * A + .066 * C + .087 * F + .097 * G + .052 * grain
        + .164 * pore - .31 * split + .16 * chalk + .051 * tide
        + .134 * raised - .154 * blister, cover) + .117 * lip
      stain = mix(.967, .182 + .121 * leak + .098 * A + .101 * mildew + .077 * wet, cover)
    } else {
      // Both neighbours refer to the same head joint, including at the tile
      // boundary. Keep the running bond aligned with wallWeather.masonryWear.
      const rough = (block ? .037 : .043) * (C + F * .56 + G * .37) + B * .038
      const ry = (y + .5) * ny / N + rough + (block ? .052 : .038) * mid[i]
      const row = (floor(ry) + ny) % ny, vy = ry - floor(ry)
      const rx = (x + .5) * nx / N + row * .5 + noise(row, 12) * (block ? .48 : .23) + .34 * rough
      const col = (floor(rx) + nx) % nx, vx = rx - floor(rx)
      const left = (noise(col, row + 113) - .5) * shift
      const right = (noise((col + 1) % nx, row + 113) - .5) * shift
      const owner = (col + (vx < left ? -1 : vx > 1 + right ? 1 : 0) + nx) % nx
      const cell = noise(owner, row)
      const dx = min(abs(vx - left), abs(1 - vx + right)) * ny / nx
      const dy = min(vy, 1 - vy)
      // Worn corners recede faster than the long edge. A brick course is
      // only eight texels high at 256, so integrate the mortar over a pixel
      // instead of rounding a dark joint up or down to the nearest row.
      const damage = max(0, -pore) + .69 * smooth(.43, .746, -.45 * C - .19 * B + .37 * F + .215 * grain)
      const radius = (block ? .086 : .138) + damage * .15
      const corner = max(0, radius - abs(dx - dy))
      const edge = max(0, min(dx, dy) - .25 * corner * corner / radius)
      const bed = .43 * B + .34 * mid[i] + .23 * streak[i]
      const gap = (block ? .034 : .076) * (1 - .44 * bed) + damage * (block ? .039 : .083)
      const course = 1 - clamp(min(2 * gap, gap + half - edge) / (2 * half))
      const lip = course * (1 - smooth(gap, gap + (block ? .108 : .145), edge))
      // Mortar collects soot under the lip, except where it has been
      // repointed with pale lime. Salt bleeds from there into the clay.
      const lime = smooth(.092, .586, bed + .22 * C + .13 * grain + .42 * chalk)
      const soot = smooth(.053, .76, .48 * wet + .49 * moss - .48 * bed - .23 * run[i] + .22 * F)
      const split = plaster[i] * (.425 + .575 * cell)
      // Interrupted dressing marks change direction at every stone. The
      // surviving grooves hold a little more dirt on the sheltered face.
      let tool = 0
      if (block) {
        const u = x + (vy - .5) * (cell - .5) * 1.45 * N / ny
        const j = floor(u), k = (j + N) % N
        const groove = mix(fiber[y * N + k], fiber[y * N + (k + 1) % N], u - j)
        tool = groove * smooth(-.37, .43, -.39 * B + .33 * C + .34 * run[i] + .22 * F)
      }
      const pigment = .688 + .397 * cell + .124 * A + .104 * C + .096 * F + .067 * G
      const face = pigment + .056 * grain + .263 * pore - .085 * damage - .254 * split + .117 * tool
      const mortar = (block ? .413 : .47) + .302 * lime + .119 * G + .096 * grain - .123 * soot
      tone = mix(mortar, face, course) + lip * (.127 + .132 * lime - .085 * soot)
        + .128 * chalk - .129 * wet - .152 * moss - .07 * soot
      h = mix(-.562 + .17 * lime + .085 * G + .067 * grain - .082 * soot,
        .151 * cell + .081 * A + .114 * C + .069 * F + .052 * G + .038 * grain
          + .306 * pore - .126 * damage - .284 * split + .122 * tool, course) - .125 * lip
      stain = block ? .505 + .352 * A - .084 * moss + .048 * lip : .055
        + course * (.369 + .494 * cell + .145 * A) - .184 * chalk - .165 * lime * lip
    }
    pixels[p] = byte(tone * (191 / 255))
    pixels[p + 1] = byte(stain)
    height[i] = h
  }
}

function castStone(pixels, height, N, fields, rand) {
  const { q, cloud, dust, sand, fine, run, streak, plaster, wallPits, horiz, vein, initial } = fields
  const base = M.concrete * N * N * 4
  for (let i = 0; i < N * N; i++) {
    const p = base + 4 * i
    const A = q[i], C = dust[i], F = sand[i], G = fine[i], grain = rand(-1, 1)
    const rain = max(0, .81 * run[i] + .37 * streak[i] - .214)
    const voids = smooth(.647, 1.06, F * .4 + G * .68 + grain * .409)
    const pits = wallPits[i], wash = pixels[initial + 4 * i + 2] / 255 - .5
    const fracture = plaster[i]
    const paste = .19 * horiz[i] + .256 * vein[i] + .557 * cloud[i] - .136 * A - .186 * C
    const trowel = smooth(.214, .562, paste) * (1 - smooth(.576, .82, paste))
    const tone = .936 + .153 * A + .082 * C + .093 * F + .082 * G + .063 * grain
      + .102 * streak[i] - .172 * rain - .251 * voids + .338 * pits + .142 * wash - .252 * fracture
      + .078 * trowel + .022 * paste
    height[i] = .14 * A + .104 * C + .092 * F + .073 * G + .057 * grain
      + .074 * streak[i] - .234 * voids + .387 * pits - .288 * fracture + .099 * trowel
    pixels[p] = byte(tone * (191 / 255))
    pixels[p + 1] = byte(.541 + .277 * A + .297 * rain + .142 * pits)
  }
}

export function paintMineral(mat, pixels, height, N, fields, rand) {
  if (mat === M.stone) flagstones(pixels, height, N, fields, rand)
  else if (mat === M.concrete) castStone(pixels, height, N, fields, rand)
  else if (mat === M.brick || mat === M.block || mat === M.render || mat === M.peel)
    walls(pixels, height, N, mat, fields, rand)
  else return false
  return true
}
