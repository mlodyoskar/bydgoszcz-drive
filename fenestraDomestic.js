import { hash } from './util.js'
import { darken } from './fenestraForm.js'

// Keep the rest of the window fixed while the first sash tilts inwards.
// Split the original glass at the mullion and keep the room UVs continuous.
// The narrow top edge and the two dark returns close the sight line into the shell.
export function tiltSash(f, l, r, b, t, v, pivot, tint, u, y) {
  const w = pivot - l, h = t - b
  if (w < 0.39 || w > 1.16 || h < 0.66 || r - pivot < 0.34) return false
  const id = hash(f.b.index * 31 + f.x * 23 + l * 83, b * 97 + f.z * 47)
  if (id % 7 !== 1) return false
  const { g, s } = f
  const split = (w / (r - l)) * 0.996
  const end = v - Math.min(0.221, h * (0.117 + (id % 5) * 0.017))
  const top = t - 0.044
  const A = f.p(l, b, v), B = f.p(pivot, b, v)
  const C = f.p(pivot, top, end), D = f.p(l, top, end)
  const E = f.p(l, t, v), F = f.p(pivot, t, v)
  f.flat(pivot, r, b, t, v, tint, -21, 0.996 - split, 0.996, y, u + split)
  g.quad(A, B, C, D, -21, tint, split, 0.973, y, u)
  g.tri(A, D, E, 19, 0x221f1c)
  g.tri(B, C, F, 19, 0x251f1c)
  g.quad(D, C, F, E, 19, 0x171719)
  const frame = darken(s.frame, 0.91)
  const edge = end + 0.018
  for (const x of [l, pivot - 0.047]) {
    g.quad(f.p(x, b, v + 0.012), f.p(x + 0.047, b, v + 0.012),
      f.p(x + 0.047, top, edge), f.p(x, top, edge), 19, frame)
  }
  g.quad(f.p(l, top - 0.062, edge + 0.014), f.p(pivot, top - 0.062, edge + 0.014),
    f.p(pivot, top, edge + 0.008), f.p(l, top, edge + 0.008), 19, frame)
  return true
}

// Satellite dishes face the southern sky. The azimuth is independent of the
// balcony's heading. Skip façades looking inland through their own building.
function dish(f, x, y, d, seed) {
  const { g } = f
  const [a, , z] = f.p(x, y, d)
  const zinc = 0x696d70, ceramic = seed % 3 === 1 ? 0x868986 : 0xd5d4cb
  const yaw = -0.128 + (seed % 5) * 0.036
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const point = (u, h, out) => [a + c * u + s * out, y + h, z + c * out - s * u]
  const center = point(0, 0, 0)
  g.bar(f.p(x, y - 0.41, d - 0.22), point(0, -0.41, -0.054), 0.027, zinc, 4)
  g.bar(point(0, -0.41, -0.054), center, 0.024, zinc, 4)
  let prev = point(0.309, 0, 0.053)
  for (let j = 1; j <= 14; j++) {
    const t = (j * Math.PI) / 7
    const h = Math.sin(t) * 0.327
    const next = point(Math.cos(t) * 0.309, h, 0.053 - h * 0.28)
    g.tri(center, next, prev, 19, ceramic)
    prev = next
  }
  const end = point(0, -0.133, 0.432)
  g.bar(point(0, -0.316, 0.122), end, 0.016, zinc, 4)
  g.bar(end, point(0, -0.069, 0.387), 0.048, 0x393e41, 5)
}

const fabric = [0xe8e5d8, 0x647882, 0xa99982, 0xe7dcd1, 0x964748, 0x435467, 0x9ca994]
// Folded towels dry on a free-standing rail behind the balcony guard. Keep
// silhouettes and creases visible at an angle without transparent materials.
function dryingRail(f, x, y, d, seed) {
  const nickel = 0xa4a8a6
  const V = d - 0.43, top = y + 1.32
  f.course(x - 0.66, x + 0.66, top - 0.024, top, V - 0.03, V + 0.023, nickel)
  for (const u of [x - 0.594, x + 0.594]) {
    f.rail(u - 0.013, u + 0.013, y, top, V - 0.012, V + 0.012, nickel)
    f.side(u, y + 0.019, y + 0.042, V - 0.302, V + 0.283, nickel)
  }
  for (let j = 0; j < 3; j++) {
    const a = x - 0.54 + 0.365 * j
    const c = fabric[(seed + j * 2) % fabric.length]
    const b = top - 0.48 - ((seed + j * 11) % 4) * 0.079
    const edge = V + 0.039
    f.g.quad(f.p(a, b, edge + 0.009), f.p(a + 0.212, b - 0.016, edge + 0.033),
      f.p(a + 0.227, top + 0.008, edge), f.p(a, top + 0.008, edge), 19, c)
    f.g.quad(f.p(a + 0.212, b - 0.016, edge + 0.033), f.p(a + 0.318, b, edge - 0.015),
      f.p(a + 0.321, top + 0.008, edge), f.p(a + 0.227, top + 0.008, edge), 19, darken(c, 0.89))
    f.lip(a, a + 0.321, top + 0.008, V - 0.038, edge, c)
    f.flat(a, a + 0.321, top - 0.254, top + 0.008, V - 0.038, c)
  }
}

export function balconyLife(f, l, r, y, depth, seed) {
  if (r - l < 1.59 || depth < 0.616) return
  const id = hash(f.b.index * 3 + l * 227, seed * 101 + f.z)
  if (!f.s.modern && f.ux > 0.43 && id % 9 === 2) {
    const x = id % 2 ? r - 0.36 : l + 0.36
    dish(f, x, y + 1.276, depth + 0.22, id)
  } else if (depth > 0.946 && r - l > 1.889 && id % (f.s.modern ? 19 : 10) === 1) {
    dryingRail(f, r - 0.806, y, depth, id)
  }
}
