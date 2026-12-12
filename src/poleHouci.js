// Thick feeder at the foot of the stairs. The axes are those of the street
// frame at its centre line. Keep the previous pole footprints clear of the
// tricycle and the openings at each end. Heights refer to the top channel.
import { oldPole } from './poles.js'
import { connectPoles } from './poleNetwork.js'

const ties = [
  [-23, 5.50, -2.16], [-14.9, 5.87, -2.22], [-6.69, 6.70, -2.07],
  [7.01, 5.96, -2.06], [17.82, 5.53, -2.18], [23.7, 6.26, -1.96],
]

export function houciService(f) {
  let previous
  for (let i = 0; i < ties.length; i++) {
    const [x, y, z] = ties[i]
    const a = ties[i - 1] || ties[i], b = ties[i + 1] || ties[i]
    const yaw = Math.atan2(b[0] - a[0], b[2] - a[2])
    const foot = f.child(x, 0, z)
    foot.barrier(0, 0, .269, .269)
    // The half-pitch of the middle pair must be on the shop side of
    // the concrete. Otherwise the cable would emerge from inside the shaft.
    const site = oldPole(foot.child(0, 0, 0, yaw), y + .314, 20 + 2 * i, 1)
    if (previous) connectPoles(f, previous, site)
    previous = site
  }
  return f.w.marketPoles
}
