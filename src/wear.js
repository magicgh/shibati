import { rng, floor, max, min, clamp, sin, cos, PI, TAU } from './math.js'

// Sparse capped fractures with tapered, branching tips. Subpixel coverage
// keeps a hairline across the grain without turning every split into a trench.
// Coordinates wrap even when a branch crosses two sides of a tile.
export function fractures(N, seed, traces) {
  const field = new Float32Array(N * N)
  const r = rng(seed), scale = N / 256
  function branch(x, y, direction, length, pressure, depth) {
    const n = Math.ceil(length * 256)
    let angle = direction, width = pressure
    for (let i = 0; i < n; i++) {
      const t = i / n
      angle += r(-.194, .194) + .137 * (direction - angle)
      if (r() < .121) angle += r(-.73, .737)
      const nextX = x + cos(angle) * scale, nextY = y + sin(angle) * scale
      const strength = (1 - t * t) * pressure
      width = width * .65 + .35 * strength * (r() < .055 ? 1.84 : r(.53, 1.25))
      const radius = (.148 + width * .506) * scale
      const span = Math.ceil(radius + .51)
      const samples = max(1, Math.ceil(scale * 1.39))
      for (let j = 0; j < samples; j++) {
        const px = x + (nextX - x) * j / samples
        const py = y + (nextY - y) * j / samples
        const cx = Math.round(px), cy = Math.round(py)
        for (let v = cy - span; v <= cy + span; v++) {
          const row = ((v % N + N) % N) * N
          for (let u = cx - span; u <= cx + span; u++) {
            const d = Math.sqrt((px - u) ** 2 + (py - v) ** 2)
            const k = row + (u % N + N) % N
            field[k] = max(field[k], min(1, strength) * clamp(radius + .65 - d))
          }
        }
      }
      if (depth > 0 && r() < .036) {
        branch(nextX, nextY, angle + (r() < .5 ? -1 : 1) * r(.52, 1.14),
          length * r(.12, .405), strength * .72, depth - 1)
      }
      x = nextX
      y = nextY
    }
  }
  for (let i = 0; i < traces; i++) {
    const x = r(0, N), y = r(0, N), a = r(0, TAU)
    branch(x, y, a, r(.092, .405), r(.63, 1.14), 2)
    branch(x, y, a + PI + r(-.57, .567), r(.06, .187), r(.47, .93), 1)
  }
  return field
}

// A broken grain has a recessed core and a raised, lighter fracture lip.
// Most are tiny. Larger spalls tend to follow the bedding of the stone.
// Elongation, shear and the local grit distort the outline independently.
export function pores(N, seed, grit, coarse, fine, kind = 'masonry') {
  const out = new Float32Array(N * N), r = rng(seed)
  const scale = N / 256, micro = kind === 'grit', bedded = kind === 'stone'
  const pit = (x, y, radius, ratio, angle, depth) => {
    const c = cos(angle), s = sin(angle)
    const extent = Math.ceil(radius * 1.47)
    const shear = r(-.38, .38), rim = r(.14, .36)
    const edge = r(0, .75), inv = 1 / radius
    for (let j = floor(y) - extent; j <= y + extent; j++) {
      const row = ((j % N + N) % N) * N
      for (let i = floor(x) - extent; i <= x + extent; i++) {
        const k = row + (i % N + N) % N
        const a = ((i - x) * c + (j - y) * s) * inv
        const b = ((j - y) * c - (i - x) * s) * inv / ratio + shear * a * a
        const d = (a * a + b * b + edge * Math.abs(a * b)) * (1 + .32 * grit[k])
        if (d > 1.65) continue
        if (d < .9) out[k] = min(out[k], -depth * min(1, (.9 - d) * 1.92))
        else if (out[k] >= 0) out[k] = max(out[k], rim * depth * max(0, 1 - Math.abs(d - 1.11) * 2.05))
      }
    }
  }
  for (let i = 0; i < coarse; i++) {
    const x = r(0, N), y = r(0, N)
    const a = micro ? r(0, TAU) : bedded && r() < .27 ? r(-1.317, 1.36) : r(-.45, .31)
    const radius = scale * (micro ? r(1.4, 3.8) : bedded ? r(2.52, 11.72) : r(2.37, 8.2))
    pit(x, y, radius, bedded ? r(.114, .39) : r(.24, .66), a, r(.41, .97))
    // Several narrow facets often remain together where a flake came
    // loose. Their common direction survives after the edges have worn.
    if (bedded) {
      const n = floor(r(1.5, 5.32)), c = cos(a), s = sin(a)
      for (let j = 0; j < n; j++) {
        const along = radius * r(-.847, .91)
        const across = (j - n * .5) * scale * r(1.43, 3.21)
        pit(x + along * c - across * s, y + along * s + across * c,
          radius * r(.31, .82), r(.149, .34), a + r(-.146, .15), r(.38, .863))
      }
    }
    // Chips break away from an already weak spot, leaving nearby satellites.
    const debris = floor(r(2, 7))
    for (let j = 0; j < debris; j++) {
      const dx = r(-1.51, 1.51) * radius, dy = r(-.82, .89) * radius
      pit(x + dx, y + dy, radius * r(.182, .48), r(.39, .91), a + r(-.84, .84), r(.23, .76))
    }
  }
  for (let j = 0; j < fine; j++) {
    const radius = (.63 + r() ** 2 * 1.23) * scale
    pit(r(0, N), r(0, N), radius, r(.39, .98), r(0, TAU), r(.35, 1))
  }
  return out
}
