import { M, PI, TAU, abs, blend, cos, cross, dot, hypot, min, plus, sin, sub, times, unit } from './math.js'

const jacket = 0x272625
const iron = 0x625442

// Each site lists side, inset from the shop line, distance back from the next
// stair nosing and optional height adjustment to pass between tree branches.
// Alternate between the house and alley sides to clear the projecting bays,
// the two approach lanes and the parasols at both ends.
const setbacks = [
  [-1, 1.075, 5.06], [ 1, .89, 3.6, .125], [-1, 1.075, 3.075, .375], [ 1, 1.16, 2.7, .0625],
  [ 1, .705, 1.1], [-1, 1.19, 1.1, -.125], [-1, 1.63, 3.825], [ 1, 2.185, 1.1],
  [-1, 1.08, .83], [ 1, 3.86, .78],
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
  cable(f, path, r, jacket, sides)
}

export function connectPoles(f, a, b) {
  // Pins are world space attachment points taken from the actual insulators.
  const length = hypot(b.x - a.x, b.z - a.z)
  for (let n = 0; n < a.pins.length; n++) {
    const slack = [.033, .04, .036, .049, .044, .053][n]
    // The outside pair droops under the fig beside the grocer.
    const extra = a.i === 10 && b.i === 12 ? [0, 0, .23, .43, 0, 0][n] : 0
    const sag = min(1.23, length * (slack + .004 * sin(a.z + n * 2.24))) + extra
    span(f.w.root, a.pins[n], b.pins[n], sag, n === 3 ? .019 : n < 3 ? .009 : .012, 15)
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
  const start = insulators(a, wires.length, reach), end = insulators(b, wires.length, reach)
  wires.forEach(({drop, radius}, i) => span(a.w.root, start[i], end[i], drop, radius, 9))
}

// A house feed leaves a lug above the reserve loop. The far hook is bolted
// through the corner stile, inset from the downpipe and the next gable.
export function houseFeed(hub, landing, side, corner, height) {
  const w = hub.w
  const x = side > 0 ? landing.x1 : landing.x2
  const house = w.mapBlocks?.find(b => abs(b.door[2] - landing.z) < .025 && abs(b.door[0] - x) < .12)
  if (!house) return
  const offset = corner * ((house.z2 - house.z1) * .5 - .115)
  const wall = w.root.child(...house.door).child(offset, height, 0)
  const u = (wall.x - hub.x) * hub.c - (wall.z - hub.z) * hub.s > 0 ? .163 : -.163
  const start = hub.at(u, .126, -.178)
  hub.bar([u * .4, .042, -.173], [u, .126, -.178], .016, M.metal, iron, 5)
  hub.bar([u, .088, -.178], [u, .15, -.178], .028, M.metal, 0x645a4b, 6, .026, true)
  const [end] = insulators(wall, 1, .326)
  const sag = hypot(start[0] - end[0], start[2] - end[2]) * .061
  span(w.root, start, end, sag, .012, 10)
}

// The cross alley has open ends. Anchor to the exposed faces of the brick
// piers along the uphill edge, clear of both openings and the market below.
export function crossingService(f, landing, piers) {
  const { y, z1, i } = landing
  const underEave = [5, 6, 8, 10, 12].includes(i)
  const height = ({4:2.5, 5:2.663, 9:2.608})[i] ?? (underEave ? 2.527 : 2.663)
  const hook = x => f.child(x, y + height, z1 - .16, PI)
  const wires = [{ drop:.15, radius:.013 }]
  if (i % 3 !== 1) wires.push({ drop:.123, radius:.009 })
  serviceDrop(hook(piers[0] - .36), hook(piers.at(-1) + .22), wires, underEave ? .484 : .274)
}

// Clear the actual balconies, trees and washing lines. The signs choose the
// left and right house corners in their own respective façade frames.
const brackets = {
  1:[1,-1,4.39,.357], 2:[-1,1,4.39,.433], 3:[1,-1,4.39,.357], 4:[1,-1,4.92,.257],
  6:[1,-1,4.39,.357], 10:[-1,-1,4.05,.257], 12:[1,1,4.39,.357],
  15:[-1,1,4.39,.357], 16:[-1,1,4.39,.257],
}

// The actual front walls are set back from the drainage channels by varying
// amounts. A flight beside an open terrace may have no opposing building.
export function stairService(w, run, wires) {
  const z = (run.z1 + run.z2) * .5
  const [left, right, height, reach] = brackets[run.i] || [-1, -1, 4.39, .257]
  const fronts = w.mapBlocks.filter(b => abs(b.door[2] - z) < .02)
  const hook = side => {
    const x = side < 0 ? run.x1 : run.x2
    const b = fronts.find(b => abs(b.door[0] - x) < 2.5 && b.door[3] * side > 0)
    if (!b) return
    const wall = w.root.child(...b.door)
    return wall.child((side < 0 ? left : right) * ((b.z2 - b.z1) * .5 - .109), height, 0)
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

// Short leads below the first projecting bay. Keep the hook inside the
// exposed portion of the wall and clear of the downpipe on the right.
export function wallCable(f, width, left, right, drop, radius) {
  const alongFlight = abs(f.s) > .98
  if (alongFlight && cutByAlley(f)) return
  const inset = alongFlight ? .26 : min(1.39, width * .292)
  const corner = (s, y, distance) => {
    const x = s * (width * .5 - inset)
    f.bar([x, y + .046, .023], [x, y, -distance - .012], .014, M.metal, iron, 4)
    f.bar([x, y, .031 - distance], [x, y, -distance - .017], .026, M.metal, 0x4a3f33, 5, .019, 1)
    return [x, y, -distance]
  }
  const y = left > 3.59 ? 3.063 : 2.949
  const start = corner(-1, y + .049 * sin(left * 13), .39)
  const end = corner(1, y + .06 * sin(right * 9), .405)
  span(f, start, end, drop * .67, radius, 7, 3)
}
