import { railApproach } from './fordonRail.js'
import { approachRails } from './fordonAccess.js'
import { footA, footB, deep, shade, paint } from './fordonSteel.js'
import { lerp, rng } from './util.js'

const cement = 0xada99f,
  cap = 0xc6c2b9,
  steel = 0x555e61,
  ochre = 0x9c8b73
const C = (footA + footB) * 0.5
function body(M) {
  const { g, F, P, j, a: v, near } = M
  const channel = j >= 2 && j <= 4
  const length = j <= 5 ? 7.291 : 7.256
  const width = j <= 5 ? 2.847 : 2.106
  function rim(y, l, w) {
    const n = near ? 10 : 6
    const p = []
    for (let i = 0; i < 2; i++)
      for (let k = 0; k <= n; k++) {
        const t = Math.PI * ((i === 0 ? -0.5 : 0.5) + k / n)
        p.push(P(C + l * (i === 0 ? 1 : -1) + w * Math.cos(t), y, v + w * Math.sin(t)))
      }
    return p
  }
  function band(y, Y, w, W, c, top = false, k = 53) {
    const p = rim(y, length, w),
      q = rim(Y, length, W)
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      let L = Math.hypot(p[i][0] - p[j][0], p[i][2] - p[j][2])
      g.quad(p[j], p[i], q[i], q[j], k, c, L / 4.5, (Y - y) / 3.2)
      if (top) g.tri(P(C, Y, v), q[j], q[i], k, cap)
    }
  }
  const h = channel ? -14.361 : -11.832
  band(h, -5.941, width + 0.433, width + 0.229, 0x989587)
  band(-5.941, -5.914, width + 0.229, width + 0.218, 0x8e8b80)
  band(-5.914, -3.668, width + 0.218, width + 0.131, cement)
  band(-3.668, -3.611, width + 0.131, width + 0.23, 0x8e8a7d)
  band(-3.611, -3.16, width + 0.23, width + 0.223, cap)
  band(-3.16, -3.121, width + 0.224, width + 0.225, 0x95978f)
  band(-3.121, -2.931, width + 0.225, width + 0.22, 0xd2cfc0, true)
  if (channel) footing(M)
  if (!near) return
  const rand = rng(90 + j)
  for (let s of [-1, 1]) {
    const n = 18
    for (let k = 0; k <= n; k++) {
      let u = C + length * 2 * (k / n - 0.5),
        t = v + s * (width + 0.239)
      const w = rand() * 0.082 + 0.023
      const l = rand() * 0.74 + 0.208
      g.quad(
        P(u, -4.112 - l, t + s * 0.032),
        P(u + w, -4.112 - l, t + s * 0.032),
        P(u + w, -3.671, t),
        P(u, -3.671, t),
        53,
        0xa5a39a,
        0.06,
        0.346,
      )
      if (k % 2 === 0) F.box(u, -3.688, t, 0.111, 0.056, 0.073, steel)
    }
    const railZ = v + s * (width - 0.119)
    F.box(C, -1.981, railZ, 13.421, 0.042, 0.044, shade)
    F.box(C, -2.474, railZ, 13.421, 0.038, 0.03, shade)
    for (let i = 0; i <= 12; i++) {
      const x = C + 13.41 * (i / 12 - 0.5)
      F.box(x, -2.944, railZ, 0.041, 0.985, 0.038, shade)
    }
  }
  if (channel) {
    const l = C + length + width + 0.407
    for (let s of [-1, 1]) F.box(l, -10.397, v + s * 0.247, 0.055, 8.305, 0.053, steel)
    for (let k = 0; k < 27; k++) F.box(l, -10.188 + k * 0.305, v, 0.055, 0.048, 0.566, 0x94948c)
  }
}
function footing(M) {
  const { P, g, j, a: v, near } = M
  // The old cutwaters extend beyond the modern columns. Horizontal
  // courses and a dark water line follow their pointed upstream noses.
  const plan = [
    [-13.482, 0],
    [-10.014, -6.164],
    [9.935, -6.164],
    [13.491, 0],
    [9.962, 6.163],
    [-10.024, 6.163],
  ]
  const water = -13.051 - 0.001 * (j - 2)
  function wedge(y, Y, s, t, color, top) {
    const points = (l, q) => plan.map(([u, z]) => P(C + l * u, q, v + l * z))
    const A = points(s, y),
      B = points(t, Y)
    for (let i = 0, k = A.length - 1; i < A.length; k = i++) {
      const l = Math.hypot(A[i][0] - A[k][0], A[i][2] - A[k][2])
      g.quad(A[k], A[i], B[i], B[k], 53, color, l / 4.45, Math.max(0.085, (Y - y) / 2.706))
      if (top) g.tri(P(C, Y, v), B[i], B[k], 53, 0xa9a498, 2.77, 3.54)
    }
  }
  wedge(water - 0.536, water + 0.334, 1.008, 1, 0x64645b)
  wedge(water + 0.334, -10.984, 1, 0.952, 0x878278)
  wedge(-10.984, -10.926, 0.952, 0.955, 0x615e58)
  wedge(-10.925, -10.54, 0.955, 0.94, 0xada398)
  wedge(-10.54, -10.324, 0.94, 0.909, 0xbeb9ac, true)
  if (!near) return
  for (let k = 0; k < 3; k++) {
    let x = k * 0.31
    wedge(-12.304 + x, -12.28 + x, 0.997 - k * 0.009, 0.996 - k * 0.009, 0x6a6b60)
  }
}
function abutment(M, v, direction) {
  const { F, g, P } = M
  const x = -2.328
  F.box(x, -8.818, v + direction * 1.451, 16.584, 6.587, 3.822, 0xbab5a8, 53)
  F.box(x, -2.344, v + direction * 1.521, 16.788, 0.276, 3.927, 0xcdcaba, 53)
  F.box(x, -2.065, v + direction * 0.364, 16.578, 1.589, 1.281, cement, 53)
  for (let u of [-10.581, 5.93]) {
    const a = v - 7.651 * direction,
      b = v + 2.442 * direction
    const t = u < 0 ? -1 : 1
    const wing = (x) => [
      P(u + x, -0.327, b),
      P(u + x, -0.327, v),
      P(u + x, -2.267, a),
      P(u + x, -6.563, a),
      P(u + x, -7.601, b),
    ]
    const A = wing(-0.166),
      B = wing(0.166)
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5
      g.quad(A[i], A[j], B[j], B[i], 53, cap, 1, 0.68)
    }
    for (const Q of [A, B]) {
      g.tri(Q[0], Q[1], Q[4], 53, cement)
      g.quad(Q[1], Q[2], Q[3], Q[4], 53, cement, 2, 1.6)
    }
    F.box(u + t * 0.023, -2.186, v + direction * 1.216, 0.36, 1.922, 3.117, ochre, 53)
  }
}
function shoe(M, x, z) {
  const { F, near } = M
  F.box(x, -2.958, z, 1.841, 0.532, 1.597, cement, 53)
  F.box(x, -2.426, z, 1.816, 0.072, 1.554, cap, 53)
  F.box(x, -2.376, z, 1.548, 0.258, 1.245, 0xbab6aa, 53)
  F.box(x, -2.139, z, 1.374, 0.111, 1.07, 0x828684)
  F.box(x, -2.037, z, 0.985, 0.243, 0.847, deep)
  F.box(x, -1.831, z, 1.177, 0.131, 0.973, paint)
  F.box(x, -1.706, z, 1.261, 0.153, 1.184, shade)
  if (!near) return
  for (let u of [-0.57, 0.57])
    for (let w of [-0.38, 0.38]) F.pole(x + u, -2.031, z + w, 0.088, 0.055, 0.046, steel, 6)
  for (let sign of [-1, 1])
    F.tube([x - 0.476, -1.969, z + sign * 0.293], [x + 0.476, -1.969, z + sign * 0.293], 0.137, steel, 8)
}
function apron(M, dir) {
  const { g, P, d, j, s } = M
  const start = j === 0 ? 0 : s.len
  const dist = j === 0 ? 7.15 : 4.71
  const piece = (u, e, w, W, k, tint, up = 0, paint = false) => {
    const y = (x, r) => {
      let v = start + dir * dist * r
      const [q, , t] = P(x, 0, v)
      const gap = d.drawY(q, t) - d.deckY(s, q, t)
      return P(x, lerp(up, gap + 0.017, Math.min(1, r * 1.085)) + (paint ? 0.026 : 0), v)
    }
    for (let i = 0; i < 8; i++) {
      const l = i / 8,
        r = (i + 1) / 8
      const a = y(lerp(u, w, l), l),
        b = y(lerp(e, W, l), l),
        c = y(lerp(e, W, r), r),
        p = y(lerp(u, w, r), r)
      g.quad(a, b, c, p, k, tint, (e - u) / 4.013, dist / 8 / 4.3, (i * dist) / 8 / 4.3, u / 4.013)
      if (e - u > 2 || u < -8) {
        for (let [A, B] of [
          [a, p],
          [b, c],
        ]) {
          const offset = (pt) => [pt[0], pt[1] - 0.373, pt[2]]
          g.quad(A, B, offset(B), offset(A), 53, 0x9b9589, 0.361, 0.244)
        }
      }
    }
  }
  piece(-3.002, 3.002, -3.535, 3.535, 48, 0xd3d5d6, 0.007)
  for (let t of [-1, 1]) {
    const u = t * 0.128
    const offset = j === 0 ? 0.092 : 0.011
    piece(u - 0.052, u + 0.052, u - 0.052 + offset, u + 0.052 + offset, 19, 0xe9e5d7, 0.008, true)
  }
  piece(-3.763, -3.006, -4.199, -3.539, 53, 0xdacec2, 0.159)
  piece(3.008, 5.96, 3.541, j === 0 ? 6.243 : 6.483, 53, 0xbcd9ce, 0.208)
  piece(-10.606, -7.827, -10.441, -7.834, 48, 0xd9d3c7, 0.196)
  railApproach(M, dir)
  approachRails(M, dir)
}
export function foundations(M) {
  const { j, a, b } = M
  if (j === 0) {
    abutment(M, a, 1)
    apron(M, -1)
  } else body(M)
  if (j === 13) {
    abutment(M, b, -1)
    apron(M, 1)
  }
  for (let x of [footA, footB]) {
    const off = j < 5 ? 1.017 : 0.709
    shoe(M, x, a + off)
    shoe(M, x, (j === 13 ? 1005.05 : b) - off)
  }
}
