import { retailBay } from './gorzFlatsGround.js'
import { face } from './shell.js'
import { Front, theme } from './fenestraForm.js'
import { glass } from './fenestraWindows.js'
import { inscription, code } from './gorzFlatsType.js'
import { clamp } from './util.js'

// Orla 47, Perłowa Dolina. Change of plan at the three successively
// recessed roof terraces, fitted to the 0.5 m surface model. Decimetres
// relative to the bend between the north and south courtyard.
const plans = [
  [
    -87, -824, -302, -712, -302, -558, -270, -552, -132, -619, -119, -609, -84, -536, -84, -472, 2, -283, 63, -158,
    76, -145, 102, -145, 159, -292, 162, -360, 28, -651, -7, -676, -1, -712, -42, -801, -65, -824,
  ],
  [
    -74, -251, -116, -219, -158, -91, -158, -33, -110, 66, -110, 108, -241, 485, -225, 549, -190, 616, -145, 632,
    -129, 655, -103, 716, -113, 757, -106, 799, -84, 824, -30, 831, 434, 610, 466, 581, 521, 421, 514, 386, 370, 76,
    348, 56, 329, 56, 239, 136, 220, 172, 335, 415, 342, 472, 66, 604, 31, 604, 2, 623, -23, 607, -71, 492, 70, 104,
    73, 47, -39, -203,
  ],
  [
    -30, -670, -46, -654, -36, -641, -84, -523, -84, -475, 60, -164, 92, -145, 111, -164, 159, -292, 162, -360, 28,
    -651, 9, -670,
  ],
  [
    -74, -251, -116, -219, -158, -91, -158, -43, -110, 63, -110, 108, -183, 303, -183, 335, -106, 488, -81, 488, -55,
    453, 73, 85, 73, 47, 28, -59, -20, -142, -55, -235,
  ],
  [
    377, 149, 287, 214, 264, 237, 271, 287, 342, 431, 342, 472, 66, 604, 31, 604, -52, 642, -94, 693, -113, 764,
    -106, 799, -84, 824, -17, 828, 82, 770, 434, 610, 466, 581, 521, 424, 514, 389, 415, 172,
  ],
  [
    271, 508, 66, 604, 12, 610, -58, 648, -84, 674, -106, 738, -113, 767, -100, 808, -65, 831, -26, 828, 294, 677,
    306, 658, 297, 524,
  ],
].map((p) => p.map((v, k) => (k % 2 ? 1130 : -1080) + 0.1 * v))

const doors = [
  [-1088.3, 1058.5, '47A'],
  [-1073.0, 1089.7, '47B'],
  [-1090.9, 1115.1, '47C'],
  [-1078.9, 1142, '47D'],
  [-1090.1, 1159.4, '47E'],
  [-1095.5, 1180, '47F'],
  [-1082.9, 1203.2, '47G'],
  [-1054.5, 1191.2, '47H'],
  [-1032.6, 1179.1, '47I'],
  [-1046.8, 1146.7, '47J'],
]
function length(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}
function points(p) {
  const a = []
  let area = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    a.push([p[i], p[i + 1]])
    area += p[j] * p[i + 1] - p[i] * p[j + 1]
  }
  return area > 0 ? a.reverse() : a
}
const at = (r, i) => r[(i + r.length) % r.length]
function along(a, b, t) {
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
}
function curve(p, r, n) {
  const a = points(p)
  const q = []
  for (let i = 0; i < a.length; i++) {
    const m = a[i],
      l = at(a, i - 1),
      e = at(a, i + 1)
    const L = length(m, l),
      R = length(m, e)
    const t = Math.min(r, L * 0.43, R * 0.43)
    const start = along(m, l, t / L),
      stop = along(m, e, t / R)
    if (length(start, stop) > t * 1.98) {
      q.push(m)
      continue
    }
    for (let j = 0; j <= n; j++) {
      const u = j / n
      q.push(along(along(start, m, u), along(m, stop, u), u))
    }
  }
  if (n < 3) return q
  const smooth = []
  for (let i = 0; i < q.length; i++) {
    const a = q[i],
      b = at(q, i + 1)
    const k = Math.max(1, Math.ceil(length(a, b) / 5.8))
    for (let j = 0; j < k; j++) smooth.push(along(a, b, j / k))
  }
  return smooth
}
function frame(q) {
  return q.map((a, i) => {
    const l = at(q, i - 1),
      e = at(q, i + 1)
    const L = length(l, a),
      R = length(a, e)
    const u = (a[0] - l[0]) / L + (e[0] - a[0]) / R
    const w = (a[1] - l[1]) / L + (e[1] - a[1]) / R
    const h = 1 / Math.max(1.46, Math.hypot(u, w))
    const wave = 0.42 * Math.sin(a[0] * 0.145 + a[1] * 0.09) + 0.3 * Math.cos(a[1] * 0.221 - a[0] * 0.012)
    return { x: a[0], z: a[1], wave, p: (y, v = 0) => [a[0] - v * w * h, y, a[1] + v * u * h] }
  })
}
function deck(g, P, y, col = 0x5d5c59, k = 53) {
  face(g, [P.map((q) => q.p(y))], k, col, 3.8)
}
// A wraparound slab has a horizontal walking surface. Only the laminated
// glass and fascia follow the shallow rise and fall of the white ribbon.
function course(g, P, y, Y, level, detail) {
  const graphite = level >= 5
  const grey = 0x35383e,
    lip = graphite ? 0x171b22 : 0xd9d8d1,
    snow = graphite ? 0x50545c : 0xfefefa
  const cap = level === 0
  const panes = detail && g.panes,
    previous = panes?.base
  if (panes) panes.base = g.base
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = at(P, i + 1),
      len = Math.hypot(b.x - a.x, b.z - a.z)
    const band = (l, t, v, L, T, V, m, k = 19) => g.quad(a.p(l, v), b.p(L, V), b.p(T, V), a.p(t, v), k, m)
    const bridge = (l, L, v, w, m, delta = 0) =>
      g.quad(a.p(l, v), b.p(L, v), b.p(L + delta, w), a.p(l + delta, w), 19, m)
    const A = a.wave * (graphite ? 0.38 : 0.73),
      B = b.wave * (graphite ? 0.38 : 0.73)
    let t = cap ? y + 0.23 : y + 1.23 + A,
      T = cap ? y + 0.23 : y + 1.23 + B
    let m = cap ? y - 0.06 : y - 0.408 + 0.38 * A,
      M = cap ? y - 0.06 : y - 0.408 + 0.38 * B
    if (level >= 4) {
      m = y + 0.017
      M = y + 0.017
    }
    const u = cap ? -0.056 : 0.136
    const col = cap ? grey : snow
    if (!cap) {
      if (level <= 3) bridge(y - 0.19, y - 0.19, -1.62, 0.028, 0xa3a199)
      bridge(y + 0.014, y + 0.014, -1.62, 0.041, 0xe5e2dc)
      if (level <= 3) band(y - 0.19, y + 0.014, 0.032, y - 0.19, y + 0.014, 0.032, 0x979490)
      if (level >= 3) {
        band(Y - 0.177, Y + 0.045, 0.009, Y - 0.177, Y + 0.045, 0.009, graphite ? 0x393d43 : 0xd9d8d1)
        bridge(Y + 0.045, Y + 0.045, -0.094, 0.009, 0x605e5c)
      }
    }
    const faceX = (a.x + b.x) * 0.5,
      faceZ = (a.z + b.z) * 0.5
    const onCorner =
      (faceZ > 1195 && faceX < -1081) || (faceX > -1032 && faceZ > 1177) || (faceZ < 1063 && faceX > -1082)
    // Occasional dark-glass joints and the glazed upper terrace show
    // individual balconies behind the curved white fibre-cement fascia.
    const gap =
      panes &&
      !cap &&
      (graphite || (len > 2 && (onCorner || Math.abs(Math.sin(0.214 * faceX - 0.119 * faceZ)) < 0.142)))
    if (gap) {
      const tone = graphite ? 0x293342 : 0x51616d
      panes.quad(a.p(m, u), b.p(M, u), b.p(T, u), a.p(t, u), 19, tone)
      band(m, m + 0.082, u + 0.003, M, M + 0.082, u + 0.003, graphite ? 0x262730 : 0xf5f2eb)
      band(t - 0.039, t + 0.009, u + 0.016, T - 0.039, T + 0.009, u + 0.016, 0x35383c)
      band(m + 0.031, t - 0.028, -0.072, M + 0.031, T - 0.028, -0.072, graphite ? 0x2a2d34 : 0x4c5158)
    } else band(m, t, u, M, T, u, col)
    if (detail) {
      bridge(m, M, -0.049, u, graphite ? 0x131519 : 0x9b9ba0)
      bridge(t, T, -0.054, u, lip)
      if (!gap)
        band(t - 0.039, t + 0.009, u + 0.012, T - 0.039, T + 0.009, u + 0.012, graphite ? 0x14191c : 0xedeee9)
      if (!cap) {
        const panels = Math.max(1, Math.round(len / (gap ? 1.388 : 2.5)))
        for (let j = 1; j <= panels; j++) {
          const s = j / panels,
            d = 0.012 / len
          const p = (x, z) => {
            let l = a.p(z, u + 0.008),
              r = b.p(z, u + 0.008)
            return [l[0] + x * (r[0] - l[0]), z, l[2] + x * (r[2] - l[2])]
          }
          const low = m + (M - m) * s,
            high = t + (T - t) * s
          g.quad(p(s - d, low), p(s, low), p(s, high), p(s - d, high), 19, gap ? 0x292c33 : 0xc2c4c5)
          if (gap)
            g.quad(
              p(s - 2 * d, low + 0.031),
              p(s - d, low + 0.031),
              p(s - d, high - 0.026),
              p(s - 2 * d, high - 0.026),
              19,
              0x66696d,
            )
        }
      }
    }
    if (cap) continue
    let inset = level >= 5 ? 1.31 : 1.55
    const rooms = Math.max(1, Math.round(len / (detail ? 3.04 : 5.4)))
    for (let j = 0; j < rooms; j++) {
      const start = j / rooms,
        end = (j + 1) / rooms
      const px = (s, y, v) => {
        const p = a.p(y, v),
          q = b.p(y, v)
        return [p[0] + (q[0] - p[0]) * s, y, p[2] + (q[2] - p[2]) * s]
      }
      const plot = (s, e, l, h, v, m, k = 19, u = 0) =>
        g.quad(px(s, l, v), px(e, l, v), px(e, h, v), px(s, h, v), k, m, 0.996, 0.996, 0.002, u + 0.002)
      const solid = (j + level * 3 + i * 8) % 5 === 0 || len < 0.96
      const seed = 256 + ((i * 3 + j * 13 + level * 17) & 127)
      if (solid) {
        plot(start, end, y, Y, -inset, 0x343338, -37)
        continue
      }
      const edge = detail ? 0.083 / rooms : 0.012 / rooms
      plot(start, end, y, Y, -inset, 0x1f2226)
      plot(start + edge, end - edge, y + 0.118, Y - 0.183, -inset + 0.038, 0x374756, -21, seed)
      if (detail) {
        const x = (start + end) * 0.5
        plot(x - 0.033 / len, x + 0.033 / len, y + 0.103, Y - 0.148, -inset + 0.065, 0x191c1e)
        if (j % 2 === 0 && len > 3.1)
          g.quad(
            px(start, y, -inset),
            px(start, y, -0.265),
            px(start, Y, -0.265),
            px(start, Y, -inset),
            19,
            0x3c3937,
          )
      }
    }
  }
  if (!cap) deck(g, P, Y - 0.009)
  if (panes) panes.base = previous
}
function frontage(g, d, b, detail) {
  const s = theme(b),
    h = 3.22,
    p = points(b.supports?.[0]?.[0] || b[3])
  const edges = []
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      e = at(p, i + 1),
      l = length(a, e)
    if (l > 0.03) edges.push(new Front(g, d, b, s, a[0], a[1], e[0], e[1], l, h, detail))
  }
  for (let [x, z, id] of doors) {
    let best = null,
      score = 1e6
    for (let f of edges) {
      if (f.l < 3.12) continue
      let u = (x - f.x) * f.ux + (z - f.z) * f.uz
      const t = clamp(u, 1.52, f.l - 1.52)
      let [a, , c] = f.p(t, 0)
      const q = Math.hypot(x - a, z - c)
      if (q < score) {
        score = q
        best = { f, t, id }
      }
    }
    if (best) best.f.entry.push(best)
  }
  for (let f of edges) {
    f.base = 0
    const n = Math.max(1, Math.round(f.l / 2.55)),
      w = f.l / n
    const y = Math.min(-1.68, f.ground(0) - 0.7, f.ground(f.l) - 0.7)
    const shops = (f.ux > 0.75 && f.center > 1180) || (f.uz < -0.65 && f.mid > -1041 && f.center > 1147)
    const bore = f.mid > -1048 && f.mid < -1041 && f.center > 1189 && f.center < 1196
    const dark = 0x292b2e,
      band = 0x474b4c
    const retail = shops && w > 2 && detail
    if (!retail) f.fill(0, f.l, y, h, dark, -37)
    if (bore) {
      if (f.l > 2) {
        f.fill(0.03, f.l - 0.03, 0.01, h - 0.17, 0x747679, -32, 0.017)
        if (detail)
          for (let t = 0.28; t < h - 0.25; t += 0.167) f.flat(0.03, f.l - 0.03, t, t + 0.018, 0.025, 0x333333)
      }
      continue
    }
    f.fill(0, f.l, y, 0.276, 0x3e3d3b, 53, 0.006)
    if (w > 1.17)
      for (let j = 0; j < n; j++) {
        const a = j * w,
          e = a + w
        const entry = f.entry.find((o) => o.t >= a && o.t < e + 0.002)
        const M = (a + e) * 0.5
        const bottom = clamp(f.ground(M) + 0.055, -0.29, 0.34)
        if (!entry && !shops && j % 3 === 0) {
          continue
        }
        const l = a + (entry ? 0.34 : 0.123),
          r = e - 0.122
        if (retail) {
          f.bay(a, e, y, h, l, r, bottom + 0.085, h - 0.357, dark, -37)
          retailBay(f, l, r, bottom + 0.085, h - 0.357, dark, f.ux > 0.79 ? 114 : 116)
          f.rail(a + 0.017, a + 0.111, bottom, h, 0, 0.174, band)
          continue
        }
        f.flat(l, r, bottom + 0.01, h - 0.335, 0.033, 0x161b1f)
        glass(
          f,
          l + 0.09,
          r - 0.09,
          bottom + 0.113,
          h - 0.454,
          0.061,
          entry || shops ? 2 : 1,
          entry ? 0x47616d : 0x49565b,
        )
        if (!detail) continue
        f.rail(M - 0.038, M + 0.038, bottom + 0.064, h - 0.385, 0, 0.099, 0x32383b)
        f.flat(l, r, h - 0.88, h - 0.824, 0.109, 0x212327)
        f.rail(a + 0.017, a + 0.111, bottom, h, 0, 0.174, band)
        if (shops) f.flat(l + 0.12, r - 0.12, bottom + 0.883, bottom + 1, 0.117, 0xc0c1ba)
        if (entry) {
          f.block(l - 0.23, r + 0.01, h - 0.447, h - 0.305, 0, 0.881, 0x43484b)
          f.flat(l - 0.156, l + 0.252, 1.22, 1.294, 0.096, 0xc4c7c7)
          f.g.bar(f.p(M - 0.109, 0.74, 0.152), f.p(M - 0.109, 1.387, 0.152), 0.022, 0xd1d2cc, 5)
          code(f, entry.id, M, 2.489, 0.154, 0.205, 0xf5f2e8)
          f.flat(l - 0.27, l - 0.068, 0.95, 1.27, 0.086, 0x737676)
          f.flat(l - 0.244, l - 0.098, 1.1, 1.213, 0.094, 0x1c2829)
          f.g.quad(
            f.p(l + 0.327, h - 0.457, 0.427),
            f.p(r - 0.315, h - 0.457, 0.427),
            f.p(r - 0.315, h - 0.457, 0.613),
            f.p(l + 0.327, h - 0.457, 0.613),
            -19,
            0xffdb9c,
          )
          for (let u of [l - 0.067, r + 0.023])
            f.block(u - 0.055, u + 0.055, bottom, h - 0.308, -0.03, 0.168, 0xa7a29b)
          f.block(l - 0.133, r + 0.132, bottom - 0.212, bottom + 0.027, -0.03, 0.483, 0x787874, 0xaaa99f)
          f.flat(l + 0.032, r - 0.036, bottom + 1.071, bottom + 1.109, 0.115, 0xe9e9d8)
        }
      }
    f.course(0, f.l, h - 0.213, h - 0.147, 0, 0.089, 0x171b21)
    if (detail && shops && f.l > 17) {
      for (let [u, title, col] of f.uz < -0.65 ? [[8.92, 'STS', 0x24447c]] : [[f.l - 7.5, 'ŻABKA', 0x087544]]) {
        if (u + 1.66 >= f.l) continue
        f.block(u - 1.61, u + 1.61, 2.107, 2.91, 0.121, 0.24, col)
        inscription(f, title, u, 2.261, 0.254, 0.413, 0xf7f7f2, 0.032)
      }
    }
    if (detail && f.ux > 0.79 && f.center > 1190 && f.l > 16) {
      let u = f.l * 0.5
      f.block(u - 3.49, u + 3.49, 2.137, 2.865, 0.1, 0.272, dark)
      inscription(f, 'PERŁOWA DOLINA', u, 2.32, 0.293, 0.311, 0xe1e0cf, 0.037, 5.48)
    }
  }
}
export function pearl(g, d, b, detail) {
  const P = frame(curve(b[3], 1.29, detail ? 3 : 2)),
    h = 3.22,
    step = 3.142
  frontage(g, d, b, detail)
  deck(g, P, h, 0xa3a29b)
  for (let level = 1; level <= 3; level++) {
    const y = h + (level - 1) * step
    course(g, P, y, y + step, level, detail)
  }

  for (let i = 0; i < plans.length; i++) {
    const T = frame(curve(plans[i], 1.52, detail ? 3 : 2))
    const level = i < 2 ? 4 : i < 5 ? 5 : 6
    const y = h + (level - 1) * step
    course(g, T, y, y + step, level, detail)
    if (i === 5 || i === 2 || i === 3) course(g, T, y + step, y + step, 0, detail)
  }
}
