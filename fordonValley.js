import { attachParking, parking } from './fordonValleyLot.js'
import { attachTrail, trail } from './fordonValleyTrail.js'
import { gate, gateway, walls } from './fordonValleyGate.js'
import { spire, memorial } from './fordonValleySpire.js'
import { golgotha, bend, gatewayOfHeaven } from './fordonValleyWall.js'

function barrier(d, F, u, v, U, V, r, kind) {
  const [x, , z] = F.P(u, 0, v),
    [X, , Z] = F.P(U, 0, V)
  d.obstacle({ x, z, X, Z, r, kind })
}
function mark(d, F, flag) {
  const [x, , z] = F.P(0, 0)
  const c = d.at(x, z)
  c.fordon = (c.fordon || 0) | 32
  c.valley = (c.valley || 0) | flag
}
export function attachValley(d, cover) {
  attachParking(d, cover)
  const G = gate(null),
    S = spire(null),
    M = golgotha(null)
  attachTrail(d)
  mark(d, G, 1)
  mark(d, S, 2)
  mark(d, M, 4)
  for (let [x, X] of walls) barrier(d, G, x + 0.139, 0, X - 0.139, 0, 0.423, 'brama')
  d.obstacle({ x: 9247.367, z: -3681.653, r: 2.536, kind: 'pomnik' })
  // The survey retaining wall follows the right-hand stair stringer.
  // The replacement also steps down with the individual treads.
  const sides = new Set()
  d.cover(9243, -3695, 9279, -3626, (c) => {
    if (!c.edges) return
    c.edges = c.edges.filter((edge) => {
      if (edge.kind !== 'mur' || edge.x < 9253 || edge.x > 9271.5 || edge.z < -3687.5 || edge.z > -3636.2)
        return true
      sides.add(edge)
      return false
    })
  })
  d.cover(9243, -3695, 9279, -3626, (c) => {
    c.solid = c.solid.filter((p) => !sides.has(p))
  })
  for (let s of [-1, 1]) {
    barrier(d, S, s * 3.23, 10.031, s * 3.23, 50.48, 0.142, 'mur')
    barrier(d, S, s * 8.116, -3.04, s * 8.116, 10.16, 0.176, 'mur')
    barrier(d, S, s * 3.272, 10.02, s * 8.21, 10.02, 0.198, 'mur')
    for (let i = 0; i < 6; i++)
      barrier(d, M, s * i * 2, bend(s * i * 2), s * (i + 1) * 2, bend(s * (i + 1) * 2), 0.409, 'pomnik')
  }
}
export function valley(g, shade, d, cell, near, f) {
  if (cell.valley & 8) parking(g, shade, d, cell, near, f)
  trail(g, d, cell, near, f)
  if (cell.valley & 1) gateway(g, d, near, f)
  if (cell.valley & 2) memorial(g, d, near, f)
  if (cell.valley & 4) gatewayOfHeaven(g, d, near, f)
}
