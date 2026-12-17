import { frame } from './masonry.js'
import { lettering } from './villaText.js'
import { lerp } from './util.js'

// Common axes follow the academic wings, rotated away from the city grid.
// x points towards Kaliskiego, z towards Auditorium Novum.
export const U = 8755,
  V = -2024,
  bearing = -0.431
const c = Math.cos(bearing),
  s = Math.sin(bearing)
export const campus = (g) => frame(g, U, V, bearing)
export const world = (x, z) => [U + c * x - s * z, V + s * x + c * z]
export const local = (x, z) => [(x - U) * c + (z - V) * s, (z - V) * c - (x - U) * s]
export const chalk = 0xfffdf4,
  warm = 0xfff6df,
  stone = 0xbebdb7,
  light = 0xe6e5df,
  aluminium = 0x9ca6a8
export const anthracite = 0x32383b,
  dark = 0x1d2429,
  maroon = 0x982e3c,
  scarlet = 0xb61d34,
  white = 0xf5f5f0
const daylight = [0x476475, 0x546c7b, 0x4c626b, 0x4b6065, 0x40525e, 0x4a5766, 0x466176]
const smoke = [0x394550, 0x374349, 0x2d3e48, 0x344552, 0x2e414a, 0x2a3642]
export function piece(g, F, near) {
  const p = F.P(0, 0)
  return { g, F, near, phase: Math.round(p[0] * 137 + p[2] * 91) & 127 }
}
export function side(q, s, r, w = 0) {
  return piece(q.g, q.F.compose(s * r, w, -s * Math.PI * 0.5), q.near)
}
export function panel(q, l, r, y, Y, z = 0, m = chalk, k = -37) {
  if (r < l + 0.0003 || Y < y + 0.0003) return
  const { g, F } = q
  const u = k === 53 ? 3.5 : 4.65,
    v = k === 53 ? 3.32 : 3.895
  g.quad(F.P(l, y, z), F.P(r, y, z), F.P(r, Y, z), F.P(l, Y, z), k, m, (r - l) / u, (Y - y) / v, y / v, l / u)
}
export function pane(q, l, r, y, Y, z = 0, mode = 1, tint = 0) {
  const { g, F } = q
  const seed = q.phase++,
    palette = mode === 4 ? smoke : daylight
  const m = tint || palette[seed % palette.length]
  g.quad(
    F.P(l, y, z),
    F.P(r, y, z),
    F.P(r, Y, z),
    F.P(l, Y, z),
    mode === 4 ? -22 : -21,
    m,
    0.996,
    0.996,
    (seed >> 1) + 0.002,
    256 + 128 * Math.min(3, mode) + (seed & 127) + 0.002,
  )
}
export function coping(q, w, y, z = 0.026, m = aluminium) {
  q.F.box(0, y - 0.089, z, w + 0.096, 0.122, 0.177, m)
  if (q.near) q.F.box(0, y - 0.176, z - 0.013, w + 0.063, 0.047, 0.142, anthracite)
}
export function joints(q, l, r, y, Y, spacing = 2.807, v = 0.016, tint = 0xd1cdc1) {
  if (!q.near) return
  let n = Math.max(1, Math.round((r - l) / spacing))
  for (let i = 1; i < n; i++) q.F.panel(lerp(l, r, i / n), y, v, 0.017, Y - y, tint)
}
export function trim(q, x, y, z, w, h, m = stone) {
  const { F } = q
  F.box(x, y - 0.054, z, w + 0.14, 0.077, 0.235, m)
  F.box(x, y + h + 0.037, z - 0.033, w + 0.114, 0.065, 0.174, m)
  for (const s of [-1, 1]) F.box(x + s * w * 0.5, y, z - 0.048, 0.074, h, 0.151, m)
}
export function roofPlate(F, x, z, w, d, y, m = 0x8c8f91) {
  F.poly(
    [
      [x - w * 0.5, y, z - d * 0.5],
      [x + w * 0.5, y, z - d * 0.5],
      [x + w * 0.5, y, z + d * 0.5],
      [x - w * 0.5, y, z + d * 0.5],
    ],
    m,
    53,
    4.76,
  )
}
function recess(q, l, r, y, Y, depth, m, trim = 0x737779) {
  const { g, F } = q
  const a = F.P(l, y),
    b = F.P(r, y),
    c = F.P(r, Y),
    d = F.P(l, Y)
  const A = F.P(l, y, depth),
    B = F.P(r, y, depth),
    C = F.P(r, Y, depth),
    D = F.P(l, Y, depth)
  g.quad(a, b, B, A, 19, m)
  g.quad(b, c, C, B, 19, 0xb7b5af)
  g.quad(c, d, D, C, 19, trim)
  g.quad(d, a, A, D, 19, 0xcac8c2)
}
// Real openings with a deep render return and slim, independent glazing.
export function row(q, l, r, y, Y, count, settings = {}) {
  const { F, near } = q
  const {
    wall = chalk,
    frame = white,
    step = (r - l) / count,
    width = step * 0.683,
    sill = 1.054,
    head = 0.747,
    transom = 0.414,
    parts = 2,
    shade = false,
    base = 0,
    door = -1,
    projection = 0.0,
  } = settings
  const b = y + sill,
    t = Y - head
  if (door < 0) {
    panel(q, l, r, y, b, projection, wall)
    if (base > y) panel(q, l, r, y, base, projection + 0.022, stone, 53)
  }
  panel(q, l, r, t, Y, projection, wall)
  let previous = l
  for (let j = 0; j < count; j++) {
    const x = l + step * (j + 0.5)
    const L = x - width * 0.5,
      R = x + width * 0.5
    panel(q, previous, L, b, t, projection, wall)
    const v = projection + (near ? -0.167 : 0.015)
    if (door >= 0) {
      if (door === j) {
        panel(q, l, L, y, b, projection, wall)
        panel(q, R, r, y, b, projection, wall)
        recess(q, L, R, y, t, v, light)
        curtain(q, L, R, y, t, { z: v, entry: 0, count: 2, m: aluminium, depth: 1.324 })
        previous = R
        continue
      }
    }
    pane(q, L, R, b, t, v, shade ? 4 : 1)
    if (near) {
      recess(q, L, R, b, t, v, 0xe3e1d8)
      F.panel(x, b, v + 0.021, width, 0.07, frame)
      F.panel(x, t - 0.072, v + 0.027, width, 0.075, frame)
      for (const u of [L + 0.037, R - 0.037]) F.panel(u, b, v + 0.022, 0.073, t - b, frame)
      F.box(x, b - 0.054, 0.018, width + 0.122, 0.063, 0.193, 0xbdbfbc)
    }
    if (transom > 0) {
      const u = t - (t - b) * transom
      F.panel(x, u - 0.042, v + 0.049, width, 0.083, frame)
      if (near && t - b > 1.5) F.panel(x, u - 0.066, v + 0.027, width, 0.027, 0x72787a)
    }
    for (let i = 1; i < parts; i++) {
      const X = lerp(L, R, i / parts)
      F.panel(X, b, v + 0.04, 0.068, t - b, frame)
    }
    previous = R
  }
  panel(q, previous, r, b, t, projection, wall)
}
function interior(q, l, r, y, Y, z, depth, trim, chairs) {
  const { g, F } = q,
    w = r - l,
    x = (l + r) * 0.5
  const v = z - depth,
    h = Y - y
  F.panel(x, y, v, w, h, 0x917d63, -19)
  F.panel(x, y + 0.168, v + 0.021, w, h - 0.79, 0x726856, -19)
  F.box(x, y - 0.055, v + depth * 0.5, w, 0.089, depth, 0xaaa79c)
  F.box(x, Y - 0.05, v + depth * 0.5, w, 0.063, depth, 0xe3ddcf)
  for (let p of [l, r]) F.box(p, y, v + depth * 0.5, 0.087, h, depth, stone)
  const n = Math.max(1, Math.round(w / 3.846))
  for (let i = 0; i < n; i++) {
    const u = l + (w * (i + 0.5)) / n
    F.box(u, Y - 0.127, z - depth * 0.56, 1.296, 0.063, 0.157, 0xffe6be, -19)
    if (i === Math.floor(n / 2)) {
      F.box(u, y, v + 0.033, 1.896, 2.351, 0.072, 0x473d35)
      F.panel(u, y + 0.393, v + 0.079, 1.767, 1.836, 0x425057, -22)
      F.panel(u, y, v + 0.091, 0.055, 2.31, aluminium)
    } else if (chairs) {
      F.box(u, y + 0.388, v + 0.726, 1.491, 0.131, 0.59, 0x8c6441)
      F.box(u, y + 0.462, v + 0.43, 1.549, 0.386, 0.092, 0x977154)
      for (let s of [-1, 1]) F.box(u + s * 0.668, y, v + 0.726, 0.092, 0.393, 0.507, anthracite)
      F.panel(u, y + 1.414, v + 0.032, 0.834, 1.221, trim)
    }
  }
  const G = g.panes,
    base = G.base
  G.base = g.base
  G.quad(F.P(l, y, z), F.P(r, y, z), F.P(r, Y, z), F.P(l, Y, z), 19, 0x75919c)
  G.base = base
}
export function curtain(q, l, r, y, Y, o = {}) {
  const { g, F, near } = q
  const {
    z = 0,
    m = white,
    count = Math.max(2, Math.round((r - l) / 1.455)),
    entry = -1,
    depth = 0,
    line = Math.min(Y - 0.321, y + 2.446),
    tint = 0x394950,
    accent = maroon,
    live = false,
  } = o
  const width = r - l,
    h = Y - y,
    c = (l + r) * 0.5
  const clear = depth > 0.1 && near && g.panes
  if (clear) interior(q, l, r, y, Y, z, depth, accent, true)
  else
    for (let j = 0; j < count; j++)
      pane(q, lerp(l, r, j / count), lerp(l, r, (j + 1) / count), y, Y, z, live ? 1 : 4, tint)
  if (near) {
    F.box(c, y, z + 0.016, width, 0.07, 0.131, m)
    F.box(c, Y - 0.08, z + 0.023, width, 0.091, 0.132, m)
    F.box(c, line - 0.039, z + 0.036, width, 0.078, 0.115, m)
  } else F.panel(c, line, z + 0.03, width, 0.092, m)
  for (let j = 0; j <= count; j++) {
    const x = lerp(l, r, j / count)
    if (near) F.box(x, y, z + 0.024, 0.081, h, 0.12, m)
    else F.panel(x, y, z + 0.045, 0.091, h, m)
  }
  if (entry < 0) return
  const u = lerp(l, r, (entry + 1) / count)
  for (const s of [-1, 1]) {
    const a = u + (s * width * 0.5) / count
    F.box(a, y, z + 0.083, width / count - 0.064, 0.174, 0.064, m)
    if (near) {
      F.box(a, y + 0.907, z + 0.092, width / count - 0.063, 0.043, 0.063, m)
      F.tube([u + s * 0.127, y + 0.628, z + 0.171], [u + s * 0.127, y + 1.596, z + 0.171], 0.028, anthracite)
      for (const p of [0.684, 1.521])
        F.tube([u + s * 0.127, y + p, z + 0.171], [u + s * 0.127, y + p, z + 0.085], 0.026, anthracite)
      F.panel(a, y + 1.474, z + 0.131, 0.26, 0.379, 0xeaece7)
      F.panel(a, y + 1.774, z + 0.136, 0.234, 0.046, accent)
    }
  }
}
export function ramp(F, x, y, z, w, d, drop = 0.433) {
  const e = x + w * 0.5,
    l = x - w * 0.5
  F.poly(
    [
      [l, y, z],
      [e, y, z],
      [e, y - drop, z + d],
      [l, y - drop, z + d],
    ],
    0xdbd6c9,
    53,
    2.41,
  )
  for (const p of [l, e]) {
    F.poly(
      [
        [p, y, z],
        [p, y - drop, z + d],
        [p, y - drop - 0.218, z + d],
        [p, y - drop - 0.218, z],
      ],
      0x97928a,
    )
    F.tube([p, y + 0.914, z], [p, y + 0.914 - drop, z + d], 0.034, aluminium)
    F.tube([p, y + 0.538, z], [p, y + 0.538 - drop, z + d], 0.025, aluminium)
    for (let i = 0; i <= 3; i++) F.pole(p, y - (drop * i) / 3, z + (d * i) / 3, 0.937, 0.032, 0.032, aluminium, 6)
  }
}
export function badge(q, x, y, z, w = 1.232, mark = '') {
  const { g, F } = q,
    h = 0.294 * w
  F.box(x, y - 0.023, z, w + 0.057, h + 0.057, 0.132, light)
  F.panel(x, y, z + 0.073, w, h, maroon)
  if (mark) lettering(g, F, mark, x, y + h * 0.223, z + 0.075, h * 0.569, white, 0.01, light, 19, w * 0.867)
}
export function emblem(F, x, y, z, s = 1, m = maroon) {
  const ring = [
    [0, -0.965],
    [-0.81, -0.494],
    [-0.81, 0.475],
    [0, 0.965],
    [0.842, 0.479],
    [0.842, -0.482],
    [0, -0.965],
  ]
  const line = (u, v) => F.tube([x + u[0] * s, y + u[1] * s, z], [x + v[0] * s, y + v[1] * s, z], s * 0.095, m, 4)
  for (let i = 1; i < ring.length; i++) line(ring[i - 1], ring[i])
  line([0, -0.961], [0, 0.025])
  line([0, 0.025], [0.842, 0.479])
  line([0, -0.43], [0.842, 0.026])
}
export function lights(q, x, y, z, r = 5.1, strength = 0.19) {
  const { g, F } = q
  const [u, h, v] = F.P(x, y, z)
  ;(g.bulbs ??= []).push({ x: u, y: h + g.base, z: v, radius: r, strength, old: false })
}
export function solar(F, x, y, z, w, d, n = 10) {
  const W = w / n
  for (let i = 0; i < n; i++) {
    const u = x - w * 0.5 + W * (i + 0.5),
      a = u - W * 0.484,
      e = u + W * 0.484
    F.poly(
      [
        [a, y + 0.469, z - d * 0.5],
        [e, y + 0.469, z - d * 0.5],
        [e, y + 0.119, z + d * 0.5],
        [a, y + 0.119, z + d * 0.5],
      ],
      0x435673,
      -22,
    )
    F.tube([a, y + 0.47, z - d * 0.5], [e, y + 0.47, z - d * 0.5], 0.021, light, 4)
    F.tube([a, y + 0.47, z - d * 0.5], [a, y + 0.122, z + d * 0.5], 0.019, light, 4)
  }
}
export function condenser(F, x, y, z, w = 1.554, near = true) {
  F.box(x, y, z, w, 0.898, 1.159, light, -37)
  F.box(x, y + 0.848, z, w + 0.094, 0.09, 1.217, 0x959b98)
  F.panel(x, y + 0.147, z + 0.591, w - 0.167, 0.631, anthracite)
  if (near) for (let j = 0; j < 5; j++) F.panel(x, y + 0.17 + j * 0.124, z + 0.606, w - 0.122, 0.052, aluminium)
  F.pole(x, y + 0.923, z, 0.137, 0.425, 0.416, anthracite, 10)
  if (near) {
    F.pole(x, y + 1.057, z, 0.043, 0.122, 0.121, aluminium, 8)
    for (let j = 0; j < 4; j++) F.box(x, y + 1.047, z, 0.781, 0.019, 0.032, aluminium, 19, j * Math.PI * 0.25)
  }
}
export function pipe(F, x, h, start = 0.24, v = 0.113) {
  F.pole(x, start, v, h - start - 0.054, 0.061, 0.071, aluminium, 6)
  for (let i = start + 0.517; i < h; i += 3.428) F.pole(x, i, v, 0.044, 0.086, 0.084, anthracite, 6)
}
export function flatBlock(q, x, z, w, d, y, h, m = chalk, k = -37) {
  const { F } = q
  for (let s of [-1, 1]) {
    F.panel(x, y, z + s * d * 0.5, w, h, m, k, w / 4.61, h / 3.7)
    const A = F.compose(x + s * w * 0.5, z, -s * Math.PI * 0.5)
    A.panel(0, y, 0, d, h, m, k, d / 4.61, h / 3.7)
  }
  roofPlate(F, x, z, w, d, y + h)
  F.box(x, y + h - 0.117, z, w + 0.075, 0.107, d + 0.057, aluminium)
}
