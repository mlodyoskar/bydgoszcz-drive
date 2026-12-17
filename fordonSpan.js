import { frame } from './masonry.js'
import { approachWalls } from './fordonAccess.js'
import { gradeApproaches } from './fordonGrade.js'
import { deck } from './fordonDeck.js'
import { truss } from './fordonSteel.js'
import { foundations } from './fordonPiers.js'
import { markings } from './fordonRoadSigns.js'

// The centreline is one unusually long mapped road. Its four parallel
// ways keep their original traffic graph, surface queries and deck levels.
// Each bridge span is streamed with the surroundings of its midpoint.
const route = 'Most Fordoński Rudolfa Modrzejewskiego'
export function attachSpan(d) {
  const s = d.segments.find((t) => t.name === route && t.len > 993)
  if (!s) return
  d.gradeFordon = (field, N) => gradeApproaches(s, field, N)
  const L = s.len
  const Q = frame(null, s.X, s.Z, Math.atan2(s.ux, -s.uz))
  const local = (x, z) => {
    let a = x - s.X,
      b = z - s.Z
    return [-s.uz * a + s.ux * b, -s.ux * a - s.uz * b]
  }
  const seen = new Set()
  d.cover(s.X - 29, s.Z - 32, s.x + 21, s.z + 22, (c) => {
    for (let t of c.r) {
      if (seen.has(t)) continue
      seen.add(t)
      const [u, v] = local(t.x, t.z),
        [U, V] = local(t.X, t.Z)
      if (!(t.flags & 2)) {
        if (t.cl === 9 && Math.abs(u + 6) < 0.8 && Math.abs(U + 6) < 0.8) {
          const a = Math.min(v, V),
            b = Math.max(v, V)
          if ((a >= -25.16 && b <= 0.121) || (a >= L - 0.115 && b < L + 17.441)) t.fordonSpan = true
        }
        continue
      }
      if (
        Math.min(u, U) < -10 ||
        Math.max(u, U) > 5.8 ||
        Math.min(v, V) < -0.4 ||
        Math.max(v, V) > L + 0.4 ||
        t.len < 44
      )
        continue
      if (t === s || t.cl === 8 || t.cl === 9) t.fordonSpan = true
    }
    // The woodland raster extends under the floodplain. Keep low shrubs
    // there, and prune crowns that would grow through the steelwork.
    let x = (c.i + 0.5) * 160,
      z = (c.j + 0.5) * 160
    if (Math.abs(local(x, z)[0]) > 136) return
    const p = c.trees
    for (let k = 0; k < p.length; k += 3) {
      const [u, v] = local(p[k], p[k + 1])
      if (v < 0 || v > L) continue
      const edge = Math.max(-10.61 - u, u - 5.95)
      if (edge < 0.636) p[k + 2] = Math.min(p[k + 2], 3.24)
      else if (edge < 6.113) p[k + 2] = Math.min(p[k + 2], 5.443 + edge * 1.632)
    }
  })
  // Use the measured 5 x 100 m and 8 x 62 m truss chainages.
  // The last 9.05 m plate span and a 66 cm approach lip close the
  // small difference between the GDDKiA and network endpoints.
  approachWalls(d, s, Q)
  for (let v of [87.021, 591.96]) {
    const [x, , z] = Q.P(-3.241, 0, v)
    d.obstacle({
      x,
      z,
      r: 0.122,
      kind: 'słupek',
      fragile: 'post',
      get y() {
        return d.deckY(s, x, z)
      },
    })
  }
  let a = 0
  for (let j = 0; j < 14; j++) {
    const b = j === 13 ? L : j < 5 ? 100 * (j + 1) : 500 + 62 * (j - 4)
    const [x, , z] = Q.P(-2.33, 0, 0.5 * (a + b))
    const c = d.at(x, z)
    c.fordon = (c.fordon || 0) | 64
    ;(c.fordonSpans ??= []).push({ s, j, a, b })
    // Wall capsules follow the island and inner edge of the truss.
    // Reference the surveyed deck elevation so they never block the
    // riverside road beneath the first span.
    for (let [offset, r] of [
      [-3.615, 0.084],
      [3.647, 0.163],
      [-10.533, 0.074],
      [5.91, 0.073],
    ]) {
      const [u, , v] = Q.P(offset, 0, a),
        [U, , V] = Q.P(offset, 0, b)
      const a0 = a
      const wall = {
        x: u,
        z: v,
        X: U,
        Z: V,
        r,
        kind: 'bariera',
        get y() {
          return s.Y + (s.y - s.Y) * (a0 / L) + 4 * (a0 / L) * (1 - a0 / L) * s.crown
        },
        get Y() {
          return s.Y + (s.y - s.Y) * (b / L) + 4 * (b / L) * (1 - b / L) * s.crown
        },
      }
      d.obstacle(wall)
    }
    if (j > 0) {
      const [u, , v] = Q.P(-9.611, 0, a),
        [U, , V] = Q.P(4.985, 0, a)
      d.obstacle({
        x: u,
        z: v,
        X: U,
        Z: V,
        r: j <= 5 ? 2.942 : 2.232,
        y: j >= 2 && j <= 4 ? 27.7 : 30.81,
        kind: 'filar',
      })
    }
    a = b
  }
}
export function bridgeStreet(g, d, cell, near) {
  let cached
  for (const B of cell.fordonSpans) {
    const { s, a, b, j } = B
    if (s.y == null) continue
    if (!cached) {
      g.base = 0
      g.drape = (x, z) => d.deckY(s, x, z)
      const F = frame(g, s.X, s.Z, Math.atan2(s.ux, -s.uz))
      cached = { g, d, F, P: F.P, near }
    }
    const M = { ...cached, s, a, b, j, length: b - a, river: j < 5, last: j === 13, n: j < 5 ? 16 : 10 }
    foundations(M)
    deck(M)
    if (j !== 13) truss(M)
    markings(M)
  }
}
