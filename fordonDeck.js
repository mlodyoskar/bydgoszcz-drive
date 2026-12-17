import { track } from './fordonRail.js'
import { lerp, rng } from './util.js'
import { footA, footB, deep, shade, paint, highlight, edge } from './fordonSteel.js'
const white = 0xeee9db,
  stone = 0xbbb5ab,
  zinc = 0x8c9794

// The positive side of a cross-section is the public footway.
// Widths follow the 6 m road, 0.73 m median and 4.1 m railway.
function surface(M) {
  const { g, F, P, a, b, s, near, n, j } = M
  const L = s.len
  function panel(l, r, v, V, y, k, m, size = 2.957) {
    if (V - v < 0.0005) return
    g.quad(P(l, y, v), P(l, y, V), P(r, y, V), P(r, y, v), k, m, (V - v) / size, (r - l) / size, l / size, v / size)
  }
  const step = near ? 3.9 : 8.3
  const count = Math.ceil((b - a) / step)
  const joint = j === 13
  for (let k = 0; k < count; k++) {
    const v = lerp(a, b, k / count),
      V = lerp(a, b, (k + 1) / count)
    const fade = joint ? 0.038 : 0
    const y = 0.011 + fade
    if (near && !joint) {
      // Continuous UVs across narrow bands keep the aggregate aligned.
      // Polished wheel paths and the drier shoulders differ in brightness.
      for (let s of [-1, 1]) {
        let l = 0
        const bands = [
          [0.496, 0xe2e1df],
          [0.675, 0xe5e5e3],
          [0.987, 0xecebe8],
          [1.177, 0xe8e8e5],
          [1.91, 0xe5e4e3],
          [2.109, 0xe9e9e6],
          [2.412, 0xecebe8],
          [2.624, 0xe3e4e2],
          [2.854, 0xdcdcdb],
          [3, 0xc3c3c0],
        ]
        for (let [r, ink] of bands) {
          panel(s < 0 ? -r : l, s < 0 ? -l : r, v, V, y, 48, ink)
          l = r
        }
      }
    } else panel(-3, 3, v, V, y, 48, joint ? 0xd4d5d8 : 0xe6e5e3)
    panel(-3.728, -2.995, v, V, 0.155, 53, 0xe1d6cb, 2.964)
    panel(3, 5.959, v, V, 0.209, 53, 0xbdd9d0, 2.489)
    panel(-10.616, -7.826, v, V, 0.2, 48, 0xdfd5c7, 2.647)
    panel(3.005, 3.224, v, V, 0.221, 53, 0xdd8f85, 2.816)
    panel(-3.224, -3.015, v, V, 0.161, 53, 0xcd8573, 2.816)
    if (near) {
      panel(-2.984, -2.945, v, V, 0.016 + fade, 48, 0x96948e)
      panel(2.943, 2.988, v, V, 0.016 + fade, 48, 0x96948e)
      panel(-10.579, -8.657, v, v + 0.021, 0.211, 19, 0x605d58)
      panel(3.659, 5.948, v, v + 0.015, 0.219, 19, 0x787c73)
    }
  }
  if (joint) {
    // The short plate span finishes on top of a sloping abutment.
    // Just over a metre of the skirt meets the surveyed ground grid.
    const grid = (x, v) => {
      const [u, , z] = P(x, 0, v)
      return Math.max(0.048, diff(u, z) + 0.023)
    }
    function diff(x, z) {
      return M.d.drawY(x, z) - M.d.deckY(s, x, z)
    }
    for (let i = 0; i < 8; i++) {
      const u = lerp(-3, 3, i / 8),
        U = u + 0.75
      for (let k = 0; k < 8; k++) {
        const t = lerp(a, b, k / 8),
          T = lerp(a, b, (k + 1) / 8)
        const p = (x, z) => P(x, grid(x, z) + 0.005, z)
        g.quad(p(u, t), p(U, t), p(U, T), p(u, T), 48, 0xd0cece, (U - u) / 4.72, (T - t) / 4.72, t / 4.72, u / 4.72)
      }
    }
  }
  if (near && b - a > 16) {
    const R = rng(2781 + j * 913)
    // Short cut-and-fill repairs in the wearing course and filled seams
    // flush with the carriageway, isolated from the lane paint.
    for (let t = a + R() * 14 + 1.6; t < b - 6; t += 8.7 + R() * 27.8) {
      let u = (R() > 0.5 ? -1 : 1) * (0.684 + R() * 1.895)
      const w = 0.128 + R() * 0.308,
        h = 0.526 + R() * 2.303
      panel(u - w, u + w, t, t + h, 0.016, 48, 0xd2d3d4)
      for (let side of [-1, 1])
        panel(
          u - w - 0.019,
          u + w + 0.019,
          t + (side > 0 ? h : 0),
          t + (side > 0 ? h : 0) + 0.022,
          0.017,
          48,
          0x92908c,
        )
    }
    for (let z = a + 12; z < b - 2; z += 26.659) {
      const u = j % 2 === 0 ? 2.871 : -2.871
      panel(u - 0.101, u + 0.103, z, z + 0.364, 0.017, 19, 0x555351)
      for (let k = 0; k < 8; k++)
        panel(u - 0.093, u + 0.094, z + 0.021 + k * 0.041, z + 0.039 + k * 0.041, 0.021, 19, 0x85827b)
    }
  }
  const voids = joint ? 0.074 : 0.031
  for (let k = Math.floor(a / 8) * 8 + 0.261; k < b; k += 8) {
    if (k < 12 || k > L - 13) continue
    panel(-0.063, 0.063, Math.max(a, k), Math.min(k + 3.26, b), voids, 19, white)
  }
  if (j === 0 || joint) {
    for (let side of [-1, 1]) {
      let u = side * 0.128
      panel(u - 0.052, u + 0.052, j === 0 ? 0 : a, j === 0 ? 12.014 : b, voids, 19, white)
    }
  }
  // Continuous dark underside and edge girders, with separate walkway
  // brackets and expansion joints.
  const strip = (x, y, w, h, c, k = 19) => F.box(x, y, (a + b) * 0.5, w, h, b - a, c, k)
  strip(-0.361, -0.439, 6.724, 0.434, 0x969388, 53)
  strip(4.477, -0.211, 2.957, 0.415, 0x979e98, 53)
  strip(-9.223, -0.222, 2.783, 0.418, 0x8d948f, 53)
  for (const x of [-3, 3]) strip(x, 0.004, 0.021, x < 0 ? 0.153 : 0.204, stone, 53)
  for (const x of [-10.586, 5.937]) strip(x, -0.271, 0.105, 0.521, 0xb6b7b1, 53)
  for (const x of [footA, footB]) {
    strip(x, -1.611, 0.501, 1.658, shade)
    strip(x, -1.639, 0.686, 0.108, paint)
    strip(x, -0.151, 0.786, 0.161, paint)
    strip(x, 0.028, 0.637, 0.193, highlight)
  }
  const crossLength = footB - footA
  const half = 0.5 * (footA + footB)
  for (let k = 0, m = near ? n : 5; k < m; k++) {
    const v = lerp(a, b, (k + 0.525) / m)
    F.box(half, -1.255, v, crossLength, 0.736, 0.189, deep)
    if (!near) continue
    F.box(half, -1.267, v, crossLength, 0.107, 0.416, paint)
    for (const x of [-10.53, 5.927]) {
      const anchor = x < 0 ? footA : footB
      const l = anchor + (x < 0 ? -0.44 : 0.44)
      g.quad(P(l, -0.227, v), P(x, -0.227, v), P(x, -0.352, v), P(l, -1.108, v), 19, shade)
      g.quad(
        P(l, -1.108, v - 0.066),
        P(x, -0.352, v - 0.066),
        P(x, -0.352, v + 0.066),
        P(l, -1.108, v + 0.066),
        19,
        paint,
      )
      F.box((x + l) * 0.5, -0.294, v, Math.abs(x - l), 0.107, 0.215, zinc)
    }
  }
  if (near) {
    for (let x of [-2.939, -1.071, 0.976, 2.834]) {
      strip(x, -0.826, 0.109, 0.415, deep)
      strip(x, -0.852, 0.306, 0.073, shade)
    }
    for (let x of [-3.61, -2.961, 3.592, 5.761, -10.492]) strip(x, -0.301, 0.102, 0.117, edge)
    for (let x of [-10.163, 5.508]) {
      strip(x, -0.395, 0.118, 0.185, 0x646a67)
      for (let k = 0; k < 8; k++) {
        const v = lerp(a, b, (k + 0.51) / 8)
        F.box(x, -0.417, v, 0.172, 0.221, 0.106, 0x878e88)
      }
    }
  }
  if (joint) {
    for (let v of [1004.98, 1005.11]) panel(-3, 3, v, v + 0.057, 0.082, 19, 0x67696a)
  }
  if (j < 13) {
    panel(-3, 3, b - 0.119, b, 0.033, 19, 0x55514b)
    panel(-3, 3, b - 0.11, b - 0.093, 0.037, 19, 0x858781)
    panel(-3, 3, b - 0.019, b - 0.003, 0.035, 19, 0x7d8582)
  }
}
function rail(M, x, y, inside, service) {
  const { F, g, P, a, b, near, j } = M
  const length = b - a,
    mid = (b + a) / 2
  const old = j < 4 || j === 7
  const color = inside ? (old ? 0xae8d4a : 0xaa8441) : old ? 0xdca237 : 0xe5b442
  const lower = inside ? 0x9e7746 : 0xb38536
  const height = inside ? 1.189 : 1.254
  const top = inside ? 0x5e715e : 0x487a70
  const count = Math.max(2, Math.round(length / (near ? 2.36 : 4.71)))
  F.box(x, y + height - 0.021, mid, 0.117, 0.079, length, top)
  F.box(x, y + 0.119, mid, 0.046, 0.048, length, lower)
  if (inside) F.box(x, y + 0.316, mid, 0.044, 0.036, length, 0x9f7e49)
  const stride = length / count
  const tint = [color, color, lower, inside ? 0x8f754c : 0xbd8b33]
  for (let k = 0; k < count; k++) {
    const t = a + stride * k
    if (near) F.box(x, y, t, 0.063, height, 0.068, color)
    else g.quad(P(x, y, t), P(x, y, t + 0.098), P(x, y + height, t + 0.098), P(x, y + height, t), 19, color)
    const teeth = near ? Math.round(stride / (inside ? 0.153 : 0.149)) : 8
    const width = near ? 0.0117 : 0.047
    for (let i = near ? 1 : 0; i < teeth; i++) {
      const v = t + (i * stride) / teeth
      const c = tint[(i + k + j) % 4]
      const h = y + height + 0.021
      g.quad(
        P(x - width, y + 0.067, v - width),
        P(x + width, y + 0.067, v + width),
        P(x + width, h, v + width),
        P(x - width, h, v - width),
        19,
        c,
      )
      if (near && !service)
        g.quad(
          P(x - width, y + 0.067, v + width),
          P(x + width, y + 0.067, v - width),
          P(x + width, h, v - width),
          P(x - width, h, v + width),
          19,
          c,
        )
    }
  }
}
export function deck(M) {
  surface(M)
  track(M)
  rail(M, -3.615, 0.158, true, false)
  rail(M, 5.906, 0.218, false, false)
  rail(M, -10.536, 0.202, false, true)
  rail(M, -9.207, 0.202, false, true)
}
