import { M, PI, TAU, abs, blend, clamp, cos, cross, dot, hypot, max, min, plus, sin, sub, times, unit } from './math.js'

const jacket = 0x272625
const iron = 0x625442
// Weather jackets in descending order on the two channels. At a glancing
// angle the lighter upper conductors still need a continuous silhouette.
const gauges = [.0114,.0125,.0106,.019,.0142,.013]

// Each site lists side, inset from the shop line, distance back from the next
// stair nosing and optional height adjustment to pass between tree branches.
// Alternate between the house and alley sides to clear the projecting bays,
// the two approach lanes and the parasols at both ends.
const setbacks = [
  [-1, 1.075, 5.06], [ 1, 1.04, 3.6, .125], [-1, .925, 3.075, .375], [ 1, 1.16, 2.7, .0625],
  [ 1, 1.93, 1.36], [-1, 1.86, 3.28, -.125], [-1, 1.86, 4.343], [ 1, 1.32, 2],
  [-1, 1.25, .809], [ 1, 3.86, .78],
]

export function poleSites(landings, offsets = setbacks) {
  const sites = []
  for (let i = 0; i < landings.length; i += 2) {
    const a = landings[i]
    const [side, dx, dz, rise = 0] = offsets[i / 2] || [1, 1.55, .73]
    const x = (side < 0 ? a.x1 : a.x2) - side * min(dx, (a.x2 - a.x1) * .44)
    sites[i] = { x, y:a.y, z:a.z2 - min(dz, (a.z2 - a.z1) * .75), side, rise }
  }
  // The crossarm bisects the change of direction. Terminal locations rotate
  // with this frame, even at a bend or on an oblique side street.
  for (let i = 0; i < sites.length; i += 2) {
    const a = sites[i - 2] || sites[i], b = sites[i + 2] || sites[i]
    sites[i].angle = Math.atan2(b.x - a.x, b.z - a.z)
  }
  return sites
}

// Neighbouring tube segments use the same ring and normals. Independent bars
// leave little wedge-shaped gaps, especially on the tight return coils.
export function cable(f, path, radius, colour = jacket, sides = 4, material = M.plain) {
  const w = f.w
  // The phone build culls each short quad on its own, which breaks leads
  // and coils into dashes. Keep the whole run with half the joints.
  if (w.compact && !w.keepFaces) {
    if (w.lod > 1 && radius < .006) return
    const fewer = path.filter((_, j) => j % 2 === 0 || j === path.length - 1)
    return w.intact(() => cable(f, fewer, radius, colour, sides, material))
  }
  let last, normals, B
  for (let j = 0; j < path.length; j++) {
    const axis = unit(sub(path[j + 1] || path[j], path[j - 1] || path[j]))
    const V = B && abs(dot(B, axis)) < .997 ? B : abs(axis[2]) < .89 ? [0, 0, 1] : [1, 0, 0]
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
      f.w.emit(last[i], last[k], points[k], points[i], material, colour, 1,
        [0, 0, 1, 1], [normals[i], normals[k], dirs[k], dirs[i]])
    }
    last = points
    normals = dirs
  }
}

function span(f, a, b, drop, r, count, sides = 4) {
  const path = [a]
  for (let i = 1; i < count; i++) {
    const t = i / count, v = blend(a, b, t)
    v[1] -= 4 * t * (1 - t) * drop
    path.push(v)
  }
  path.push(b)
  // Phones draw at 720p without antialiasing. A true 2 cm conductor falls
  // under a pixel at mid-span and breaks into dashes.
  cable(f, path, f.w.compact ? r * 1.4 : r, jacket, sides)
}

// Telephone and cable-TV lines lashed round a steel messenger a metre
// under the low-voltage arm. They sag deeper than the conductors and
// converge into the hook on each pole.
const lines = [[.0105, 0x232120, 0], [.0084, 0x2b2927, 2.1], [.0068, 0x1d1c1b, 4.2], [.0092, 0x302d2a, 3.3]]

export function telecom(f, a, b) {
  const A = a.bundle, B = b.bundle
  if (!A || !B) return
  const root = f.w.root, length = hypot(B[0] - A[0], B[2] - A[2])
  if (length > 45) return
  const sag = min(1.1, length * (.052 + .006 * sin(A[2] * 1.7)))
  const along = unit(sub(B, A)), side = unit(cross(along, [0, 1, 0])), up = cross(side, along)
  const n = max(10, Math.round(length / 1.1)), turns = Math.round(length / 5.5) + .5
  const at = t => {
    const v = blend(A, B, t)
    v[1] -= 4 * t * (1 - t) * sag
    return v
  }
  const messenger = []
  for (let i = 0; i <= n; i++) messenger.push(at(i / n))
  cable(root, messenger, .0038, 0x5d5850, 4, M.metal)
  for (const [radius, colour, phase] of lines) {
    const path = []
    for (let i = 0; i <= n; i++) {
      const t = i / n, turn = phase + TAU * turns * t
      const rho = .021 * min(1, t * 9, (1 - t) * 9)
      path.push(plus(at(t), plus(times(side, cos(turn) * rho), times(up, sin(turn) * rho - rho * .9))))
    }
    cable(root, path, radius, colour)
  }
  if ((a.i >> 1) % 3 !== 1) return
  // A splice closure hangs from the messenger near one pole.
  f.w.detail(1, () => {
    const t = 1.1 / length, u = t + .46 / length
    const c0 = plus(at(t), times(up, -.052)), c1 = plus(at(u), times(up, -.052))
    root.bar(c0, c1, .057, M.plain, 0x6e6d66, 10, .057, true)
    for (const s of [t + .05 / length, u - .05 / length]) {
      const q = plus(at(s), times(up, -.052))
      root.bar(plus(q, times(along, -.012)), plus(q, times(along, .012)), .061, M.metal, 0x4b4740, 10)
    }
  })
}

export function connectPoles(f, a, b) {
  // Pins are world space attachment points taken from the actual insulators.
  const length = hypot(b.x - a.x, b.z - a.z)
  for (let n = 0; n < a.pins.length; n++) {
    const slack = [.033, .04, .036, .049, .044, .053][n]
    const sag = min(1.23, length * (slack + .004 * sin(a.z + n * 2.24)))
    span(f.w.root, a.pins[n], b.pins[n], sag, gauges[n], 15)
  }
}

// wall frames look out along local -z. Keep both feet of the angle bracket
// buried in masonry, with a short porcelain spool at each cable termination.
function insulators(f, count, reach) {
  const height = (count - 1) * .114
  f.box(0, height * .5, -.008, .07, height + .162, .036, M.metal, iron)
  f.bar([0, -.064, .012], [0, .004, -reach], .014, M.metal, iron, 4)
  const points = []
  for (let i = 0; i < count; i++) {
    const y = i * .114
    f.bar([0, y, .016], [0, y, -reach], .016, M.metal, iron, 5)
    f.bar([0, y, .046 - reach], [0, y, -reach - .021], .031,
      M.metal, i % 2 ? 0x53382c : 0xa59e81, 6, .026, 1)
    points.push(f.at(0, y, -reach))
  }
  return points
}

export function serviceDrop(a, b, wires, reach = .19) {
  if (!wires.length) return
  const start = insulators(a, wires.length, reach), end = insulators(b, wires.length, reach)
  // Keep the small differences in tension within the pitch of the spools.
  // Otherwise a loose upper wire can pass through a tighter lower strand.
  const sag = wires.reduce((sum, wire) => sum + wire.drop, 0) / wires.length
  wires.forEach(({drop, radius}, i) => {
    const slack = sag + clamp(drop - sag, -.026, .026)
    span(a.w.root, start[i], end[i], slack, radius, 9)
  })
}

// A house feed leaves a lug above the reserve loop. The far hook is bolted
// through the corner stile, inset from the downpipe and the next gable.
export function houseFeed(hub, landing, side, corner, height, inset = .267, reach = .326) {
  const w = hub.w
  const x = side > 0 ? landing.x1 : landing.x2
  // A wide landing has several independent addresses. Use the closest
  // upper-storey wall on the opposite frontage, away from the open stalls.
  const house = w.mapBlocks?.filter(b => b.levels >= 2 && abs(b.door[0] - x) < .12 &&
    b.door[2] > landing.z1 && b.door[2] < landing.z2 && b.door[3] * side < 0)
    .sort((a, b) => abs(hub.z - a.door[2]) - abs(hub.z - b.door[2]))[0]
  if (!house) return
  const offset = corner * ((house.z2 - house.z1) * .5 - inset)
  const wall = w.root.child(...house.door).child(offset, height, 0)
  const u = (wall.x - hub.x) * hub.c - (wall.z - hub.z) * hub.s > 0 ? .163 : -.163
  const start = hub.at(u, .126, -.178)
  hub.bar([u * .4, .042, -.173], [u, .126, -.178], .016, M.metal, iron, 5)
  hub.bar([u, .088, -.178], [u, .15, -.178], .028, M.metal, 0x645a4b, 6, .026, true)
  const [end] = insulators(wall, 1, reach)
  const sag = hypot(start[0] - end[0], start[2] - end[2]) * .061
  span(w.root, start, end, sag, .012, 10)
}

// The cross alley has open ends. Anchor to the exposed faces of the brick
// piers along the uphill edge, clear of both openings and the market below.
export function crossingService(f, landing, piers) {
  const { y, z1, i } = landing
  // The two lanes at the river end share a landing but have opposite
  // frontages. The lower return of 下回水沟 runs outside the projecting bay.
  const lowerReturn = i === 18 && landing.x2 < 0
  const reach = i === 8 || lowerReturn ? .274 : .484
  const height = i === 2 ? 2.382 : lowerReturn ? 2.571 : 2.531
  const offset = i === 7 || lowerReturn ? .614 : .322
  const hook = x => f.child(x, y + height, z1 - .16, PI)
  const wires = [{ drop:.15, radius:.013 }]
  if (i % 3 !== 1) wires.push({ drop:.123, radius:.009 })
  serviceDrop(hook(piers[0] - .692), hook(piers.at(-1) + offset), wires, reach)
}

// Signed offsets from the two house corners in each local façade frame,
// followed by attachment height and the reach needed to clear the eaves.
const brackets = {
  1:[.109,.267,4.39,.257], 2:[-.109,.267,3.46,.257],
  3:[-.109,-.267,4.68,.257], 4:[-.109,-.109,4.39,.357], 6:[-.109,-.109,4.51,.257],
  7:[.529,-.109,3.72,.433], 8:[.267,-.267,4.39,.257],
  10:[-.267,.267,3.72,.257], 11:[.267,-.206,4.39,.257], 12:[-.109,-.109,4.39,.257],
  15:[.267,-.267,4.39,.257], 16:[-.206,-.206,3.72,.257],
}

// The actual front walls are set back from the drainage channels by varying
// amounts. A flight beside an open terrace may have no opposing building.
export function stairService(w, run, wires) {
  const z = (run.z1 + run.z2) * .5
  const [left, right, height, reach] = brackets[run.i] || [-.267, -.267, 4.05, .257]
  const fronts = w.mapBlocks.filter(b => abs(b.door[2] - z) < .02)
  const hook = side => {
    const x = side < 0 ? run.x1 : run.x2
    const b = fronts.find(b => abs(b.door[0] - x) < 2.5 && b.door[3] * side > 0)
    if (!b) return
    const wall = w.root.child(...b.door)
    const inset = side < 0 ? left : right
    return wall.child(Math.sign(inset) * ((b.z2 - b.z1) * .5 - abs(inset)), height, 0)
  }
  const a = hook(-1), b = hook(1)
  if (a && b) serviceDrop(a, b, wires, reach)
}

// A cross street cuts back into both neighbouring houses on the slope.
// Their short service wires would run through that perpendicular gable.
function cutByAlley(f) {
  const side = f.s < 0 ? -1 : 1
  const cut = (runs, flats) => runs.some((m, i) => {
    if (abs((m.z1 + m.z2) * .5 - f.z) > .03) return false
    const d = side * (f.x - (side < 0 ? m.x1 : m.x2))
    return d > 0 && d < 2.5 && (flats[i].links[side] || flats[i + 1].links[side])
  })
  return cut(f.w.runs, f.w.landings) || f.w.loops?.some(l => cut(l.stairs, l.flats))
}

// The projecting ends of a transverse alley leave only a narrow strip of
// exposed wall. Use deeper setbacks there and a short arm above shop signs.
// Each entry gives top wire height, jamb inset and bracket reach in metres.
function wallRack(alongFlight, front) {
  const shop = front.shop >= 0
  if (alongFlight) {
    // The three wires for the noodle counter tuck under its cloth awning.
    if (front.room === 'noodles') return [2.458, .26, .216]
    // The bakery and haberdashery need a longer offset to pass outside
    // the concrete sill. Keep the service line above the painted fascia.
    if (front.shop === 11 && !front.room) return [3.784, .073, .455]
    if (front.shop === 10) return [3.332, .073, .455]
    if (front.shop === 12) return [3.475, .26, .216]
    return [shop ? 3.075 : 2.85, .26, .356]
  }
  if (front.drop) return shop ? [3.268, 1.149, .198] : [2.918, 1.49, .356]
  return shop ? [3.104, .445, .356] : [2.918, .525, .356]
}

export function wallCable(f, width, left, right, drop, radius, slot = 0, total = 1, front = {}) {
  const alongFlight = abs(f.s) > .98
  if (alongFlight && cutByAlley(f)) return
  const [top, margin, arm] = wallRack(alongFlight, front)
  // Stop the long transverse runs short of perpendicular corner racks.
  const inset = min(alongFlight ? margin : max(margin, width * .078), width * .42)
  const pitch = .077
  const corner = (s, y, distance) => {
    const x = s * (width * .5 - inset)
    if (slot === 0) {
      const span = (total - 1) * pitch
      f.box(x, top + .03 - span * .5, -.008, .068, .114 + span, .032, M.metal, iron)
    }
    f.bar([x, y + .046, .023], [x, y, -distance - .012], .014, M.metal, iron, 4)
    f.bar([x, y, .031 - distance], [x, y, -distance - .017], .026, M.metal, 0x4a3f33, 5, .019, 1)
    return [x, y, -distance]
  }
  const y = top - pitch * slot, reach = arm + .038 * slot
  const start = corner(-1, y + .009 * sin(left * 13), reach)
  const end = corner(1, y + .009 * sin(right * 9), reach + .017)
  span(f, start, end, .063 + .097 * drop + .018 * slot, radius, 7, 3)
}
