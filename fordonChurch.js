import { frame, flag } from './masonry.js'
import { crown, arched, casing, pediment, hip } from './classic.js'
import { TAU, lerp } from './util.js'

// St Nicholas. All dimensions in metres from the south portal. The two
// nave eaves, offsets of the east chapel and tower, ridge and lantern heights
// follow the municipal survey; individual profiles were modelled from views.
const ivory = 0xfff8de,
  cream = 0xfff1cc,
  shade = 0xd6c6a9,
  trim = 0xfff9ec
const granite = 0xa79d89,
  iron = 0x323535,
  tile = 0xedbfb0,
  copper = 0x62766f,
  edge = 0x435b58
const wood = 0x723f29
function strip(F, x, y, z, w, h, m = cream) {
  if (w > 0.001 && h > 0.001) F.panel(x, y, z, w, h, m, -37, w / 3.87, h / 3.68)
}
function belt(F, x, y, z, w, depth = 0.436) {
  F.box(x, y - 0.182, z + 0.065, w, 0.194, depth, ivory)
  F.box(x, y - 0.059, z + 0.145, w + 0.158, 0.114, depth + 0.167, trim)
  F.box(x, y + 0.046, z + 0.162, w + 0.197, 0.063, depth + 0.237, shade)
  F.box(x, y + 0.093, z + 0.186, w + 0.273, 0.122, depth + 0.261, trim)
}
function cross(F, x, y, z, h, m = iron) {
  F.pole(x, y, z, h, 0.046 * h, 0.029 * h, m, 7)
  F.box(x, y + h * 0.608, z, h * 0.67, h * 0.064, h * 0.091, m)
  if (h >= 1.14) F.pole(x, y - 0.15, z, 0.243, 0.141, 0.174, 0xb5a168, 8)
}
function pilaster(F, x, y, z, w, h, near, m = ivory) {
  const Y = y + h
  F.box(x, y, z + 0.055, w, h, 0.326, m, -37)
  F.box(x, y, z + 0.122, w + 0.213, 0.303, 0.392, shade)
  F.box(x, y + 0.283, z + 0.177, w + 0.16, 0.094, 0.387, trim)
  F.box(x, Y - 0.381, z + 0.16, w + 0.141, 0.229, 0.366, trim)
  F.box(x, Y - 0.162, z + 0.173, w + 0.331, 0.174, 0.431, trim)
  if (near) {
    F.box(x, Y - 0.458, z + 0.159, w + 0.088, 0.079, 0.32, shade)
    for (const d of [-1, 1]) {
      F.panel(x + d * w * 0.421, y + 0.384, z + 0.223, 0.045, h - 0.866, shade)
      F.disk(x + d * w * 0.405, Y - 0.256, z + 0.357, w * 0.105, shade, 9)
      F.disk(x + d * w * 0.405, Y - 0.253, z + 0.371, w * 0.059, trim, 8)
    }
  }
}
function column(F, x, y, z, w, h, near) {
  const r = w * 0.5,
    Y = y + h
  F.box(x, y, z, w * 1.22, 0.354, w * 1.194, shade)
  F.pole(x, y + 0.342, z, 0.187, r * 1.18, r * 1.093, trim, 12)
  F.pole(x, y + 0.515, z, 0.169, r * 1.094, r, ivory, 12)
  F.pole(x, y + 0.67, z, h - 1.312, r, r * 0.846, ivory, near ? 18 : 10)
  F.pole(x, Y - 0.671, z, 0.198, r * 0.925, r * 0.94, shade, 12)
  F.pole(x, Y - 0.489, z, 0.263, r * 0.997, r * 1.166, ivory, 12)
  F.box(x, Y - 0.233, z, w * 1.263, 0.239, w * 1.255, trim)
  if (near) {
    F.pole(x, y + 0.541, z, 0.084, r * 1.134, r * 1.071, trim, 16)
    F.pole(x, Y - 0.452, z, 0.087, r * 1.179, r * 1.167, trim, 16)
    F.pole(x, Y - 0.723, z, 0.067, r * 0.93, r * 0.961, trim, 16)
  }
}

// A wall bay surrounding a recessed arched opening. The intrados is
// tessellated independently of the visible frame and the glass behind it.
function opening(F, x, z, w, base, top, y, spring, r, depth, detail, kind = 0) {
  const left = x - r,
    right = x + r,
    side = (w - 2 * r) / 2,
    m = kind === 2 ? ivory : cream
  strip(F, left - side * 0.5, base, z, side, top - base, m)
  strip(F, right + side * 0.5, base, z, side, top - base, m)
  strip(F, x, base, z, 2 * r, y - base, m)
  const n = detail ? 12 : 6
  const arch = crown(x, spring, 2 * r, r, n)
  const back = z - depth
  for (let j = 1; j <= n; j++) {
    const [a, b] = arch[j - 1],
      [u, v] = arch[j]
    F.poly(
      [
        [a, b, z],
        [u, v, z],
        [u, top, z],
        [a, top, z],
      ],
      m,
      -37,
    )
    F.poly(
      [
        [a, b, z],
        [u, v, z],
        [u, v, back],
        [a, b, back],
      ],
      shade,
    )
  }
  for (const u of [left, right])
    F.poly(
      [
        [u, y, back],
        [u, y, z],
        [u, spring, z],
        [u, spring, back],
      ],
      shade,
    )
  F.poly(
    [
      [left, y, z],
      [right, y, z],
      [right, y, back],
      [left, y, back],
    ],
    shade,
  )
  const t = z + 0.052
  arched(F, x, y, back, 2 * r, spring - y, r, kind === 1 ? 0x282625 : 0x435861, kind === 1 ? 19 : -22, n)
  casing(F, x, y - 0.016, t, 2 * r + 0.038, spring - y + 0.019, r + 0.019, 0.157, trim, n)
  F.box(x, y - 0.136, z + 0.039, 2 * r + 0.446, 0.142, 0.433, trim)
  if (!detail) return
  casing(F, x, y, back + 0.023, 2 * r - 0.036, spring - y, r - 0.016, 0.064, iron, n)
  if (kind === 1) {
    for (let i = 0; i < 20; i++) {
      const h = y + 0.099 + ((spring + r - y - 0.241) * i) / 19
      const half = h > spring ? Math.sqrt(Math.max(0, r * r - (h - spring) ** 2)) : r
      F.box(x, h, back + 0.055, half * 1.914, 0.051, 0.157, i % 3 ? 0x424440 : 0x545754)
    }
    F.box(x, y, back + 0.106, 0.079, spring + r - y, 0.129, iron)
  } else {
    F.box(x, y, back + 0.087, 0.059, spring + r - y, 0.082, iron)
    const bars = Math.max(2, Math.round((spring - y) / 0.641))
    for (let i = 1; i <= bars; i++) F.box(x, lerp(y, spring, i / bars), back + 0.064, 2 * r, 0.052, 0.082, iron)
    for (const u of [left + r * 0.492, right - r * 0.492])
      F.panel(u, y, back + 0.116, 0.037, spring - y + r * 0.816, 0x554937)
  }
  F.box(x, spring + r - 0.039, t + 0.043, 0.238, 0.243, 0.161, ivory)
  for (const u of [left - 0.087, right + 0.087]) F.box(u, spring - 0.068, t, 0.333, 0.109, 0.195, trim)
}
function door(F, x, z, w, h, y, near) {
  const r = w * 0.5
  F.panel(x, y, z, w, h, 0x4d3023)
  F.panel(x, y + 0.045, z + 0.021, w - 0.092, h - 0.131, 0xe9c5ac, -33, w / 2.8, h / 3.35)
  F.box(x, y, z + 0.086, 0.083, h, 0.109, wood)
  F.box(x, y + h - 0.109, z + 0.077, w + 0.16, 0.153, 0.151, wood)
  for (const u of [x - r - 0.113, x + r + 0.113]) F.box(u, y - 0.124, z + 0.055, 0.224, h + 0.38, 0.344, trim)
  if (near)
    for (const d of [-1, 1]) {
      const u = x + d * w * 0.238
      for (const [b, t] of [
        [0.078, 0.294],
        [0.34, 0.791],
        [0.832, 0.922],
      ]) {
        const H = h * (t - b),
          v = y + b * h
        F.box(u, v, z + 0.052, w * 0.356, H, 0.067, 0x805136, -33)
        F.panel(u, v + 0.077, z + 0.094, w * 0.298, H - 0.156, 0x89553a)
      }
      F.box(x + d * 0.132, y + 0.841, z + 0.13, 0.054, 0.507, 0.107, 0xb69765)
    }
  F.box(x, y + h + 0.063, z + 0.062, w + 0.63, 0.169, 0.373, ivory)
  F.box(x, y + h + 0.212, z + 0.121, w + 0.748, 0.088, 0.484, trim)
  F.box(x, y - 0.117, z + 0.279, w + 0.617, 0.123, 0.731, 0xb3ada2)
  F.box(x, y - 0.259, z + 0.471, w + 0.859, 0.154, 1.083, granite)
}
function front(F, near) {
  // Paired order at the central entrance, flanked by narrower niches.
  const z = -1.426
  opening(F, 0, z, 4.88, 0.0, 9.473, 4.727, 5.878, 0.814, 0.339, near, 2)
  strip(F, -5.195, -0.669, z, 5.515, 10.117)
  strip(F, 5.195, -0.669, z, 5.515, 10.117)
  F.box(0, -0.726, z - 0.063, 15.913, 0.921, 0.236, granite, -34)
  door(F, 0, z + 0.087, 2.184, 3.396, 0.285, near)
  for (const s of [-1, 1]) {
    const u = s * 2.836
    F.box(u, -0.319, -0.825, 2.116, 9.131, 1.338, ivory, -37)
    column(F, u, 0.052, -0.462, 1.34, 8.94, near)
    pilaster(F, s * 7.167, 0.07, z, 1.252, 8.925, near)
    pilaster(F, s * 4.326, 0.149, z, 0.488, 8.824, near)
    F.panel(s * 5.55, 1.019, z + 0.024, 1.571, 6.759, ivory, -37)
    F.panel(s * 5.55, 1.214, z + 0.061, 1.311, 6.321, cream, -37)
    if (near) {
      F.box(s * 5.525, 0.807, z + 0.097, 1.718, 0.124, 0.314, trim)
      F.box(s * 5.525, 7.833, z + 0.099, 1.718, 0.154, 0.288, trim)
    }
  }
  F.box(0, 8.948, -1.152, 16.181, 1.023, 0.768, shade)
  strip(F, 0, 9.095, -0.737, 16.305, 0.896, ivory)
  F.box(0, 9.131, -0.816, 8.04, 0.839, 1.963, ivory)
  for (const x of [-2.848, 2.848]) F.box(x, 8.925, -0.798, 1.831, 0.923, 2.002, trim)
  belt(F, 0, 9.063, -0.918, 16.244, 0.534)
  belt(F, 0, 10.009, -1.043, 16.562, 0.87)
  belt(F, 0, 10.011, -0.132, 8.228, 0.707)
  F.box(0, 10.187, -0.796, 8.193, 0.438, 1.621, ivory)
  F.box(0, 10.594, -0.691, 8.327, 0.103, 1.689, trim)
  // Curved masonry shoulders step up to a second, narrower order.
  for (const d of [-1, 1]) {
    const wing = [
      [d * 3.808, 10.128],
      [d * 7.986, 10.128],
      [d * 7.986, 11.027],
    ]
    let last = [d * 7.986, 11.027, -0.868]
    for (let j = 1; j <= 9; j++) {
      const t = j / 9,
        u = d * (7.986 - 4.178 * t),
        y = 11.027 + 4.684 * (1 - Math.sqrt(Math.max(0, 1 - t * t)))
      wing.push([u, y])
      F.tube(last, [u, y, -0.868], 0.128, trim, 5)
      last = [u, y, -0.868]
    }
    F.relief(wing, -0.977, -1.614, cream, -37)
    F.box(d * 7.747, 10.223, -1.083, 0.371, 1.159, 0.545, ivory)
    F.pole(d * 7.747, 11.362, -1.081, 1.273, 0.229, 0.037, trim, 7)
    F.pole(d * 7.747, 12.631, -1.081, 0.169, 0.099, 0.011, shade, 8)
  }
  const depth = -0.767
  opening(F, 0, depth, 7.844, 10.479, 17.428, 12.701, 14.303, 0.636, 0.351, near, 2)
  for (let s of [-1, 1]) {
    F.box(s * 2.912, 10.601, -0.562, 1.673, 6.764, 1.126, ivory, -37)
    pilaster(F, s * 2.869, 10.684, -0.085, 0.915, 6.593, near)
    pilaster(F, s * 3.663, 10.683, -0.613, 0.491, 6.53, near)
  }
  F.box(0, 17.203, -0.511, 7.967, 0.606, 1.349, ivory)
  belt(F, 0, 17.266, -0.417, 7.994, 0.642)
  pediment(F, 0, 17.758, 0.186, 9.044, 2.413, trim, cream)
  pediment(F, 0, 17.892, 0.237, 6.477, 1.678, ivory, shade)
  F.disk(0, 18.483, 0.291, 0.354, ivory, 18)
  F.disk(0, 18.485, 0.313, 0.245, shade, 16)
  cross(F, 0, 20.238, -0.224, 1.742)
  for (const x of [-3.491, 3.491]) {
    F.box(x, 18.176, -0.399, 0.448, 0.401, 0.457, ivory)
    F.pole(x, 18.528, -0.399, 0.604, 0.176, 0.153, ivory, 8)
    F.pole(x, 19.112, -0.399, 0.271, 0.211, 0.048, shade, 8)
  }
  if (near) {
    F.panel(0, 4.041, -1.238, 1.817, 0.261, 0x675a4b)
    F.panel(0, 4.154, -1.211, 1.613, 0.024, 0xf5dfb8)
    for (const x of [-1.427, 1.427]) F.box(x, 1.158, -1.056, 0.257, 0.368, 0.087, 0x806848)
  }
}

function nave(g, F, d, b, near) {
  const z = -20.417
  for (let side of [-1, 1]) {
    const Q = F.compose(side * 7.932, z, (-side * Math.PI) / 2)
    const count = 4,
      w = 9.441
    for (let j = 0; j < count; j++) {
      let x = (j - 1.5) * w
      if (side > 0 && x > -4.313) strip(Q, x, -0.672, 0, w, 11.491)
      else opening(Q, x, 0, w, -0.672, 10.819, 3.392, 7.264, 1.34, 0.392, near)
      pilaster(Q, x - w * 0.5, 0.192, 0.036, 0.908, 9.822, near)
    }
    pilaster(Q, w * 2 - 0.452, 0.192, 0.036, 0.871, 9.822, near)
    Q.box(0, -0.582, 0.016, w * 4, 0.94, 0.18, granite, -34)
    belt(Q, 0, 10.334, 0.022, 37.967, 0.581)
    Q.box(0, 10.614, -0.083, 38.047, 0.182, 0.237, copper)
    if (near) for (const x of [-17.232, -0.884, 17.03]) Q.pole(x, 0.026, 0.153, 10.286, 0.073, 0.067, edge, 6)
  }
  const rear = F.compose(0, -39.435, Math.PI)
  strip(rear, 0, -0.466, 0, 15.974, 11.354)
  rear.poly(
    [
      [-7.974, 10.616, 0],
      [7.974, 10.616, 0],
      [0, 19.818, 0],
    ],
    cream,
    -37,
  )
  F.pitch(0, -39.682, -1.252, 8.147, 10.739, 9.071, tile, 54, 3.84, 0x684337)
  const apse = F.compose(0, -45.181, Math.PI)
  opening(apse, 0, 0, 8.393, -0.512, 10.287, 3.171, 7.022, 1.034, 0.292, near)
  for (let s of [-1, 1]) {
    const P = F.compose(s * 4.173, -42.329, (-s * Math.PI) / 2)
    opening(P, 0, 0, 5.828, -0.512, 10.227, 3.178, 6.938, 0.962, 0.271, near)
    pilaster(apse, s * 3.534, 0.184, 0.076, 0.731, 9.677, near)
  }
  hip(F, 0, -42.245, 8.954, 6.631, 10.2, 5.869, tile, 54, 3.75, [0.8, 0.8])
  belt(apse, 0, 10.031, 0, 8.629, 0.573)
  // Preserve the surveyed polygonal profile of the earlier side chapel.
  const shape = d.shape(b)
  for (let index of [4, 5, 7, 8, 17, 19, 20]) {
    const ring = shape.roof[index]?.[0]
    if (!ring) continue
    const p = ring.map(([x, y, z]) => [x - 11624.21, y, z + 2740.043])
    F.poly(p, tile, 54, 3.65, 3.73)
  }
  const east = [
    [7.85, -25.34, 10.41],
    [8.73, -25.34, 4.2],
    [15.63, -24.86, 4.16],
    [15.42, -20.82, 6.66],
    [16.881, -20.773, 6.68],
    [19.81, -17.671, 7.222],
    [19.65, -14.056, 7.242],
    [16.648, -11.351, 7.4],
    [14.5, -11.22, 7.278],
  ]
  for (let j = 1; j < east.length; j++) {
    const [x, t, h] = east[j - 1],
      [X, T, H] = east[j],
      L = Math.hypot(X - x, T - t)
    const Q = F.compose((x + X) * 0.5, (t + T) * 0.5, Math.atan2(t - T, x - X))
    const top = Math.max(h, H)
    if (j >= 5 && j <= 7) opening(Q, 0, 0, L, -0.593, top, 2.53, 4.981, 0.755, 0.236, near)
    else strip(Q, 0, -0.592, 0, L, top + 0.592)
    Q.box(0, -0.452, 0, L, 0.769, 0.184, granite, -34)
    Q.box(0, Math.min(h, H) - 0.201, 0.018, L + 0.097, 0.204, 0.279, ivory)
  }
  F.poly(
    [
      [8.76, 4.14, -25.32],
      [15.617, 4.146, -24.873],
      [11.944, 7.421, -25.14],
    ],
    cream,
    -37,
  )
}

// Square-to-octagonal copper ogees. The ribs follow the meridians of the
// actual profile instead of being vertical stripes on a cone.
function helmet(g, F, profile, near, segments, ribs) {
  const section = ([y, r, q = 1], n) => {
    const t = (n * TAU) / segments,
      x = Math.cos(t),
      z = Math.sin(t)
    const u = Math.sign(x) * Math.abs(x) ** q,
      v = Math.sign(z) * Math.abs(z) ** q
    return [u * r, y, v * r]
  }
  for (let i = 1; i < profile.length; i++) {
    const prev = profile[i - 1],
      next = profile[i],
      h = next[0] - prev[0]
    for (let n = 0; n < segments; n++) {
      const a = section(prev, n),
        b = section(prev, n + 1),
        c = section(next, n + 1),
        d = section(next, n)
      const m = [0x5b7772, 0x59716c, 0x58716e, 0x688078][n % 4]
      g.quad(F.P(...a), F.P(...b), F.P(...c), F.P(...d), 19, m)
      if (near && h > 0.064 && (n % ribs === 0 || next[1] > 2.77)) F.tube(a, d, 0.025, edge, 4)
    }
  }
}
function tower(g, F, near) {
  const C = F.compose(10.849, -8.892, -0.031)
  const side = 7.197,
    eave = 25.718
  for (let j = 0; j < 4; j++) {
    const A = C.compose(0, 0, j * Math.PI * 0.5).compose(0, side * 0.5)
    strip(A, 0, -0.816, 0, side, 15.947)
    A.box(0, -0.623, 0.027, side + 0.044, 1.052, 0.238, granite, -34)
    A.box(0, 10.122, 0.017, side + 0.12, 0.209, 0.414, ivory)
    A.box(0, 10.331, 0.026, side + 0.179, 0.042, 0.417, copper)
    A.box(0, 14.078, 0.011, side + 0.164, 0.168, 0.298, trim)
    A.box(0, 14.317, 0.026, side + 0.112, 0.707, 0.236, ivory)
    belt(A, 0, 15.004, 0.012, side + 0.167, 0.517)
    for (const s of [-1, 1]) {
      A.box(s * 3.012, 0.203, 0.035, 0.823, 9.801, 0.238, ivory)
      A.box(s * 3.073, 10.375, 0.034, 0.616, 3.664, 0.179, ivory)
    }
    if (j === 0) {
      door(A, -0.191, 0.046, 1.543, 2.526, 0.265, near)
      arched(A, -0.191, 3.489, 0.098, 1.447, 1.117, 0.648, 0x4b514c, -21)
      casing(A, -0.191, 3.489, 0.139, 1.447, 1.117, 0.648, 0.142, ivory)
      A.box(-0.19, 3.392, 0.163, 2.031, 0.126, 0.31, trim)
      A.box(-0.19, 3.506, 0.131, 0.066, 1.622, 0.089, iron)
      flag(A, 1.791, 0.151, 0.621, 5.056, 1.47)
    }
    A.panel(0, 11.419, 0.035, 0.248, 1.172, 0x46443d)
    A.box(0, 11.307, 0.073, 0.504, 0.081, 0.172, ivory)
    // Recessed, louvred bell openings on each face.
    opening(A, 0, 0, side, 15.107, eave, 17.221, 21.474, 1.031, 0.506, near, 1)
    for (const s of [-1, 1]) {
      pilaster(A, s * 2.824, 15.174, 0.038, 0.972, 9.595, near, trim)
      pilaster(A, s * 1.991, 15.208, 0.012, 0.416, 9.489, near, ivory)
    }
    A.box(0, 24.621, 0.042, side + 0.163, 0.186, 0.387, trim)
    A.box(0, 25.325, 0.061, side + 0.271, 0.247, 0.421, trim)
    A.box(0, 25.591, 0.026, side + 0.386, 0.211, 0.488, copper)
    A.disk(0, 25.117, 0.389, 1.733, ivory, 26)
    A.disk(0, 25.117, 0.396, 1.467, shade, 26)
    if (near) {
      A.watch(0, 25.177, 0.465, 1.077, 0xe5e5d7, 0x43504f)
      A.disk(0, 25.182, 0.488, 0.944, 0xa7bab2, 36, -19)
    } else A.disk(0, 25.179, 0.461, 1.071, 0xafa989, 16, -19)
    let last = [1.747, 25.117, 0.419]
    for (let n = 1; n <= 16; n++) {
      const t = (Math.PI * n) / 16,
        q = [1.747 * Math.cos(t), 25.117 + 1.747 * Math.sin(t), 0.419]
      A.tube(last, q, 0.119, trim, 5)
      last = q
    }
    for (const s of [-1, 1]) A.box(s * 2.751, 25.487, 0.342, 2.085, 0.283, 0.652, ivory)
  }
  const n = near ? 40 : 20
  helmet(
    g,
    C,
    [
      [25.654, 3.691, 0.39],
      [26.119, 3.747, 0.419],
      [26.91, 3.59, 0.523],
      [27.781, 3.226, 0.651],
      [28.57, 2.777, 0.838],
      [29.282, 2.569, 0.897],
      [29.713, 2.651, 0.92],
      [29.874, 2.869, 0.931],
      [30.145, 2.878, 0.92],
      [30.302, 2.552, 0.918],
      [30.681, 2.358, 0.903],
      [31.139, 2.201, 0.904],
    ],
    near,
    n,
    1,
  )
  C.pole(0, 30.897, 0, 0.382, 2.286, 2.317, copper, 8)
  for (let j = 0; j < 8; j++) {
    const Q = C.compose(0, 0, ((j + 0.5) * TAU) / 8).compose(0, 2.077)
    const w = 2 * Math.tan(Math.PI / 8) * 2.077
    Q.panel(0, 31.042, -0.104, w, 4.118, edge)
    arched(Q, 0, 31.469, 0.011, 0.833, 2.558, 0.416, 0x1e2926)
    casing(Q, 0, 31.47, 0.057, 0.873, 2.575, 0.436, 0.084, copper)
    Q.box(-w * 0.5, 31.164, 0.036, 0.219, 3.546, 0.197, copper)
    Q.box(-w * 0.5, 34.614, 0.046, 0.314, 0.239, 0.303, edge)
    Q.box(-w * 0.5, 31.207, 0.046, 0.328, 0.24, 0.307, edge)
    if (near) for (let k = 0; k < 10; k++) Q.panel(0, 31.618 + k * 0.241, 0.038, 0.793, 0.045, 0x3e5552)
    Q.box(0, 34.932, 0, w + 0.037, 0.18, 0.253, copper)
  }
  helmet(
    g,
    C,
    [
      [34.927, 2.278, 0.88],
      [35.381, 2.403, 0.89],
      [35.787, 2.303, 0.93],
      [36.404, 2.119, 0.96],
      [36.927, 1.754, 0.97],
      [37.493, 1.271, 1],
      [37.922, 0.784, 1],
      [38.253, 0.552, 1],
      [38.479, 0.59, 1],
      [38.646, 0.389, 1],
      [39.057, 0.267, 1],
    ],
    near,
    near ? 24 : 16,
    2,
  )
  C.pole(0, 39.041, 0, 0.314, 0.29, 0.238, edge, 12)
  C.pole(0, 39.291, 0, 0.224, 0.24, 0.394, 0xb29a64, 12)
  C.pole(0, 39.51, 0, 0.293, 0.393, 0.151, 0xc3a563, 12)
  cross(C, 0, 39.769, 0, 2.519)
}
export function mikolaj(g, d, b, near) {
  const prev = g.base
  g.base = 38.735
  const F = frame(g, 11624.21, -2740.042, -0.0098)
  nave(g, F, d, b, near)
  front(F, near)
  tower(g, F, near)
  // Warm uplights focused on the masonry between the pilasters. Register
  // with the shared light map so they follow the city's day/night cycle.
  for (const [u, z, y, r, strength] of [
    [-6.75, -0.995, 9.3, 4.1, 0.948],
    [-2.841, 0.29, 15.46, 4.565, 1.076],
    [2.841, 0.296, 15.46, 4.565, 1.076],
    [6.774, -0.92, 9.513, 4.05, 0.835],
    [8.181, -5.1, 19.254, 4.704, 1.137],
    [13.495, -5.13, 22.404, 4.162, 1.256],
    [14.68, -10.65, 22.442, 5.183, 1.039],
    [10.616, -12.68, 22.239, 6.58, 0.961],
  ]) {
    const [x, h, v] = F.P(u, y, z)
    ;(g.bulbs ??= []).push({ x, z: v, y: g.base + h, old: true, radius: r, strength: strength * 0.671 })
    if (near) {
      F.box(u, 0.0, z, 0.35, 0.08, 0.23, iron)
      F.box(u, 0.078, z, 0.28, 0.015, 0.16, 0xffdfa6, -19)
    }
  }
  g.base = prev
}
