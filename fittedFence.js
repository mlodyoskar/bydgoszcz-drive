import { recordPart } from './fittings.js'
import { clamp } from './util.js'

// A surveyed gate or hand-built fence has its own post spacing. Run the
// same layout once for physics, then for each mesh level. The key is based
// on the two world endpoints, including for mirrored gates and sloping lots.
// Leave masonry, fixed piers and approach paving outside the callback.
export function fittedFence(g, d, frame, u, v, U, V, n, height, draw, options = {}) {
  const { kind = 'ogrodzenie', radius = 0.073, strength = 1 } = options
  const P = frame.P ?? frame.p.bind(frame)
  const [x, , z] = P(u, 0, v), [X, , Z] = P(U, 0, V)
  const dx = (X - x) / n, dz = (Z - z) / n
  const width = Math.hypot(dx, dz)
  if (width < 0.064) return
  const resistance = strength * clamp(Math.sqrt(width / 2.64), 0.62, 1.15)
  const panels = g ? null : []
  for (let i = 0; i < n; i++) {
    const a = x + dx * i, b = z + dz * i, A = x + dx * (i + 1), B = z + dz * (i + 1)
    if (!g) {
      panels.push({ x: a, z: b, X: A, Z: B, r: radius, kind, height, resistance, fragile: 'fence' })
      continue
    }
    const first = g.count
    draw(i, i / n, (i + 1) / n)
    const cx = (a + A) * 0.5, cz = (b + B) * 0.5
    recordPart(g, first, cx, cz, 'fence', null, d.ground(cx, cz))
  }
  if (!g) d.obstacle({ x, z, X, Z, r: radius, kind, height, panels })
}
