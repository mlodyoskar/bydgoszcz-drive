import {markPart} from "./fittings.js"
import { frame, along, lay } from './masonry.js'
import { vehicle } from './motors.js'
import { bush } from './wood.js'
import { hash, rng } from './util.js'
import { lettering } from './villaText.js'

// Street-side parking by Bołtucia. The brown visitor direction sign
// is an in-game cue towards the gate, west of the overlook.
const rows = [
  [9080.811, -3337.756, 9126.146, -3346.405, 17, 0.4],
  [9134.92, -3348.247, 9181.295, -3357.127, 18, 0.636],
  [9232.032, -3327.204, 9243.118, -3306.265, 9, 0.79],
]
const guide = (g) => frame(g, 9197.271, -3358.718, -0.605)
export function attachParking(d, cover) {
  const stop = guide(null)
  const [x, , z] = stop.P(-1.217, 0)
  const [X, , Z] = stop.P(1.217, 0)
  d.obstacle({ x, z, X, Z, r: 0.106, kind: 'znak' })
  const c = d.at(9186, -3356)
  c.fordon = (c.fordon || 0) | 32
  c.valley = (c.valley || 0) | 8
  // The trail junction is grass, with two narrow gravel walks.
  if (cover?.length === 5881 * 4801) {
    for (let z = -3408; z <= -3344; z += 4)
      for (let x = 9080; x <= 9256; x += 4) {
        const t = x < 9180 ? -3350 - (x - 9135) * 0.198 : -3359 + 0.015 * (x - 9180) ** 1.85
        if (z > t) continue
        cover[(x + 9120) / 4 + 5881 * ((z + 10080) / 4)] = 8
      }
  }
}
function sign(g, d, near) {
  const F = guide(g),
    white = 0xf5f2e7,
    brown = 0x6a3925,
    steel = 0x939b95
  g.base = d.drawY(9197.271, -3358.718)
  for (let k of [-1, 1]) {
    F.pole(k * 1.217, -0.267, 0, 0.411, 0.152, 0.134, 0xaba99e, 8)
    F.pole(k * 1.217, 0.127, 0, 2.911, 0.061, 0.061, steel, 8)
  }
  F.box(0, 2.173, 0.072, 3.456, 0.816, 0.108, 0x979e99)
  F.panel(0, 2.188, 0.13, 3.429, 0.791, white)
  F.panel(0, 2.215, 0.137, 3.369, 0.728, brown)
  if (!near) return
  const arrow = [
    [-1.556, 2.569],
    [-1.323, 2.366],
    [-1.298, 2.454],
    [-1.383, 2.53],
    [-1.049, 2.53],
    [-1.049, 2.608],
    [-1.383, 2.608],
    [-1.298, 2.699],
    [-1.324, 2.773],
  ]
  F.relief(arrow, 0.139, 0.148, white)
  lettering(g, F, 'DOLINA ŚMIERCI', 0.294, 2.452, 0.144, 0.212, white, 0.011, white, 19, 2.469)
  for (let y of [2.302, 2.861]) {
    F.box(0, y, -0.021, 3.237, 0.054, 0.072, 0xadb3ae)
    for (let k of [-1, 1]) F.box(k * 1.217, y, -0.066, 0.136, 0.083, 0.061, steel)
  }
}
export function parking(g, shade, d, cell, near, f) {
  const first=g.count
  sign(g, d, near)
  markPart(g,first,guide(g),0,0,"sign")
  g.base = 0
  for (let [x, z, X, Z, n, rate] of rows) {
    const H = along(g, x, z, X, Z),
      len = Math.hypot(X - x, Z - z),
      dx = len / n
    const rand = rng(hash(x * 10, z * 10))
    lay(g, d, x, z, X, Z, 4.954, 0.075, 50, 0xe3e0d8, 3.06, 1.34)
    g.drape = d.drawY
    const uv = (a, b) => {
      const [u, , v] = H.P(a, 0, b)
      return [u, v]
    }
    for (let i = 0; i < n; i++) {
      const u = -len * 0.5 + dx * i
      g.path(...uv(u, -2.36), ...uv(u, 2.378), 0.097, 0.081, 19, 0xece7d7)
      g.path(...uv(u, -2.462), ...uv(u + dx - 0.031, -2.462), 0.119, 0.177, 53, 0xcdc7b9, 1.86)
      if (rand() > rate) continue
      const ctr = u + dx * (0.398 + 0.211 * rand())
      const [a, b] = uv(ctr, 0.367 * rand() - 0.287)
      const t = H.a + (rand() > 0.42 ? 1 : -1) * Math.PI * 0.5 + (rand() - 0.5) * 0.079
      const ux = Math.cos(t),
        uz = Math.sin(t)
      const { halfLength, halfWidth } = vehicle(g, a, b, ux, uz, hash(a, b))
      if (!cell.valleyCars) {
        const y = d.ground(a, b)
        d.cover(a - 3, b - 3, a + 3, b + 3, (c) => c.cars.push({ x: a, z: b, y, ux, uz, halfLength, halfWidth }))
      }
      if (near)
        shade.quad(
          H.P(ctr - 1.39, 0.126, -2.76),
          H.P(ctr + 1.39, 0.126, -2.76),
          H.P(ctr + 1.39, 0.126, 2.76),
          H.P(ctr - 1.39, 0.126, 2.76),
        )
    }
    g.drape = null
    if (near)
      for (let i = 0; i < len * 0.97; i++) {
        const u = i - len * 0.5
        const [a, b] = uv(u, -2.832 - 0.861 * rand())
        bush(
          f,
          a,
          d.drawY(a, b) - 0.071,
          b,
          2.068 + rand(),
          0.703 + rand() * 0.617,
          4,
          i % 4 ? 0xbbc088 : 0x9ca46a,
          i,
        )
      }
  }
  cell.valleyCars = true
  if (!near) return
  const rand = rng(3114)
  for (let j = 0; j < 32; j++) {
    const x = j < 14 ? 9181.866 + rand() * 9.78 : 9197.26 + rand() * 15.336
    const z = j < 14 ? -3358.17 - rand() * 3.341 : -3357.23 + 0.151 * (x - 9197) - rand() * 3.281
    bush(f, x, d.drawY(x, z) - 0.07, z, 1.942 + rand(), 0.467 + rand() * 0.672, j % 5 === 1 ? 6 : 4, 0xc0c793, j)
  }
}
