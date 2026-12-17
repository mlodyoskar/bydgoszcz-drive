import { iron, pale, zinc } from './gorzShopsFrame.js'
import { face } from './shell.js'

const concrete = 0x938e85,
  shadow = 0x494945

// Sandwich panels and aluminium joints. The shadow seams are visible
// from the roadway while the smaller folds only stream on approach.
export function panels(f, a, e, y, Y, v, m, pitch = 0.942, span = 6.01) {
  f.fill(a, e, y, Y, m, -37, v)
  if (!f.detail) return
  const n = Math.max(1, Math.round((e - a) / span))
  for (let i = 1; i < n; i++) {
    const x = a + ((e - a) * i) / n
    f.flat(x - 0.011, x + 0.011, y, Y, v + 0.007, shadow)
    if (pitch > 0.5) f.flat(x + 0.011, x + 0.037, y, Y, v + 0.009, 0x737371)
  }
  const k = Math.max(1, Math.round((Y - y) / pitch))
  for (let j = 1; j < k; j++) {
    const t = y + ((Y - y) * j) / k
    if (pitch < 0.47) f.course(a, e, t - 0.041, t + 0.009, v + 0.011, v + 0.062, m, 0x232423)
    f.flat(a, e, t - 0.033, t + 0.006, v + 0.069, pitch < 0.47 ? 0x272b2c : 0x444849)
    if (pitch > 0.5) f.flat(a, e, t - 0.049, t - 0.033, v + 0.011, 0x898c8b)
  }
}
export function coping(f, a, e, Y, v, m) {
  f.course(a, e, Y - 0.041, Y + 0.061, v - 0.241, v + 0.104, m)
  if (f.detail) {
    f.flat(a, e, Y - 0.108, Y - 0.051, v + 0.013, 0x3c413f)
    for (let u = a + 2.656; u < e - 0.1; u += 2.656)
      f.flat(u - 0.018, u + 0.021, Y - 0.047, Y + 0.059, v + 0.11, zinc)
  }
}
export function apron(f, a, e, h = 0.394, v = 0, m = concrete) {
  f.fill(a, e, -1.69, h, m, 53, v)
  if (!f.detail) return
  f.course(a, e, h - 0.08, h - 0.039, v, v + 0.057, 0x868783)
  f.flat(a, e, h - 0.032, h - 0.011, v + 0.066, 0x575958)
  for (let x = a + 3.028; x < e; x += 3.028) f.flat(x - 0.009, x + 0.009, -0.379, h - 0.091, v + 0.013, 0x746e64)
}
export function wall(f, a, e, h, m, metal = false, base = 0.396) {
  apron(f, a, e, base)
  if (metal) panels(f, a, e, base, h, 0, m)
  else f.fill(a, e, base, h, m, -37)
  coping(f, a, e, h, 0, metal ? iron : zinc)
}
export function pipe(f, x, y, h, v = 0, m = zinc) {
  if (!f.detail) return
  f.pole(x, y - 0.15, v + 0.157, h - 0.24, 0.082, m, 6)
  f.pole(x, y - 0.194, v + 0.162, y + 0.62, 0.122, 0x414340, 6)
  for (let b = y + 0.835; b < h - 0.25; b += 2.161) {
    f.pole(x, b, v + 0.157, b + 0.051, 0.105, 0x686b68, 6)
    f.block(x - 0.043, x + 0.043, b, b + 0.035, v, v + 0.122, iron)
  }
  f.bar(x, h - 0.272, v + 0.157, x, h - 0.035, v - 0.123, 0.081, m, 6)
}
export function louvre(f, x, y, w, h, v = 0) {
  f.block(x - w * 0.5, x + w * 0.5, y, y + h, v, v + 0.08, zinc)
  f.flat(x - w * 0.5 + 0.039, x + w * 0.5 - 0.039, y + 0.039, y + h - 0.039, v + 0.092, 0x272828)
  for (let k = y + 0.071; k < y + h - 0.048; k += 0.074)
    f.course(x - w * 0.5 + 0.034, x + w * 0.5 - 0.034, k, k + 0.041, v + 0.087, v + 0.149, 0x7f827f)
}
export function exit(f, x, v = 0, h = 2.241) {
  if (!f.detail) return
  const y = f.ground(x, v + 0.342) + 0.079
  f.block(x - 0.642, x + 0.642, y - 0.081, y + h, v + 0.005, v + 0.081, iron)
  f.flat(x - 0.553, x + 0.553, y + 0.067, y + h - 0.074, v + 0.092, 0x626664)
  f.flat(x - 0.543, x + 0.542, y + 0.061, y + 0.317, v + 0.101, 0x878a85)
  f.block(x - 0.489, x - 0.449, y + 0.971, y + 1.158, v + 0.095, v + 0.124, iron)
  f.block(x - 0.49, x - 0.28, y + 1.071, y + 1.116, v + 0.127, v + 0.156, pale)
  f.block(x - 0.224, x + 0.224, y + h + 0.141, y + h + 0.236, v, v + 0.168, 0xa1a3a0)
  f.flat(x - 0.192, x + 0.192, y + h + 0.156, y + h + 0.221, v + 0.176, 0xdedbc8, -19)
  f.box(x - 0.793, x + 0.793, y - 0.356, y, v - 0.017, v + 0.457, 0x77756f, 0x938f86)
}
export function shutter(f, x, w, h, v = 0) {
  const a = x - w * 0.5,
    e = x + w * 0.5,
    y = f.ground(x, v + 0.72) + 0.045
  f.block(a - 0.135, e + 0.135, y - 0.176, y + h + 0.136, v + 0.003, v + 0.141, iron)
  f.flat(a, e, y, y + h, v + 0.154, 0x909491)
  if (!f.detail) return
  for (let b = 0.062; b < h - 0.033; b += 0.231) {
    f.course(a, e, y + b, y + b + 0.038, v + 0.155, v + 0.181, 0x777973)
  }
  for (let u of [a - 0.062, e + 0.062]) {
    f.box(u - 0.069, u + 0.069, y - 0.123, y + h + 0.178, v + 0.113, v + 0.413, 0x282c2e)
    f.block(u - 0.117, u + 0.123, y + 0.118, y + 0.768, v + 0.412, v + 0.531, 0x20201f)
    for (let t of [0.235, 0.539]) f.flat(u - 0.08, u + 0.08, y + t, y + t + 0.076, v + 0.541, 0xd1ad4a)
  }
  f.block(a - 0.22, e + 0.22, y + h - 0.012, y + h + 0.291, v + 0.057, v + 0.591, 0x232729, zinc)
  f.lip(a - 0.16, e + 0.141, y + h + 0.316, v + 0.013, v + 0.693, zinc, y + h + 0.264)
  f.block(a + 0.872, e - 0.872, y + h + 0.039, y + h + 0.133, v + 0.595, v + 0.651, 0xded4b9)
  for (let k = 0; k < 4; k++) {
    let c = a + w * (k + 0.5) * 0.25
    f.block(c - 0.281, c + 0.281, y + 1.788, y + 2.117, v + 0.164, v + 0.218, iron)
    f.flat(c - 0.247, c + 0.246, y + 1.832, y + 2.075, v + 0.229, 0x33404a, -22)
  }
  f.block(a - 0.034, e + 0.034, y - 0.197, y + 0.033, v + 0.091, v + 0.721, shadow, 0x747470)
}
export function canopy(f, a, e, t, v, V, depth = 0.194, m = iron, n = 4) {
  f.box(a, e, t, t + depth, v, V, m, 0x777977, 0x868684)
  if (!f.detail) return
  f.course(a, e, t + depth - 0.054, t + depth + 0.017, V, V + 0.061, zinc)
  for (let j = 0; j < n; j++) {
    const x = a + ((e - a) * (j + 0.5)) / n
    f.block(x - 0.148, x + 0.148, t - 0.064, t - 0.007, V - 0.719, V - 0.462, 0x767a7b)
    f.g.quad(
      f.p(x - 0.132, t - 0.066, V - 0.703),
      f.p(x + 0.132, t - 0.066, V - 0.703),
      f.p(x + 0.132, t - 0.066, V - 0.475),
      f.p(x - 0.132, t - 0.066, V - 0.475),
      -19,
      0xf1dfbb,
    )
  }
  const width = Math.max(2, Math.floor((e - a) / 1.524))
  for (let i = 1; i < width; i++) {
    const u = a + ((e - a) * i) / width
    f.lip(u - 0.012, u + 0.012, t - 0.006, v, V, 0x5b5e5e)
  }
}
export function column(f, u, v, t, setup, w = 0.162, c = zinc) {
  if (setup) {
    f.barrier(u, v, u, v, w, 'filar', t)
    return
  }
  const y = f.ground(u, v)
  f.pole(u, y - 0.194, v, t, w, c, 8)
  if (f.detail) {
    f.pole(u, y - 0.043, v, y + 0.471, w + 0.031, 0x81827f, 8)
    f.pole(u, t - 0.196, v, t, w + 0.036, iron, 8)
  }
}
// Roof assemblies are separate from the floor plate. f(v) can vary along
// either axis, including the two roof slopes above Kossaka 17.
export function photovoltaic(f, u, v, cols, rows, roof, w = 1.078, d = 1.884, pitch = 0.129) {
  const point = (x, z, offset) => f.p(x, roof(x, z) + offset, z)
  if (!f.detail) {
    f.g.quad(
      point(u, v, 0.07),
      point(u + cols * w, v, 0.07),
      point(u + cols * w, v + rows * d, 0.07),
      point(u, v + rows * d, 0.07),
      -22,
      0x243b51,
    )
    return
  }
  const e = u + cols * w,
    V = v + rows * d
  for (let j = 0; j < rows; j++) {
    const z = v + j * d,
      b = z + d - 0.089
    f.g.quad(
      point(u, z, 0.046),
      point(e, z, 0.046),
      point(e, b, 0.046 + pitch),
      point(u, b, 0.046 + pitch),
      19,
      0x828684,
    )
    f.g.quad(
      point(u, b, 0.031),
      point(e, b, 0.031),
      point(e, b, 0.046 + pitch),
      point(u, b, 0.046 + pitch),
      19,
      0x373a3d,
    )
    for (let i = 0; i < cols; i++) {
      let p = u + i * w + 0.023,
        q = p + w - 0.046
      f.g.quad(
        point(p, z + 0.031, 0.069),
        point(q, z + 0.031, 0.069),
        point(q, b - 0.031, 0.069 + pitch),
        point(p, b - 0.031, 0.069 + pitch),
        -22,
        0x263e57,
        0.98,
        0.98,
        0.01,
        0.01,
      )
    }
  }
  for (let x of [u, e])
    for (let z of [v, V - 0.133]) f.pole(x, roof(x, z) - 0.023, z, roof(x, z) + 0.122, 0.034, zinc, 4)
}
export function condenser(f, x, v, y, w = 1.12, h = 0.874, d = 0.869) {
  f.box(x - w * 0.5, x + w * 0.5, y - 0.018, y + h, v - d * 0.5, v + d * 0.5, 0xa0a19d, pale)
  if (!f.detail) return
  f.flat(x - w * 0.45, x + w * 0.45, y + 0.073, y + h - 0.081, v + d * 0.5 + 0.012, 0x535550)
  for (let b = y + 0.09; b < y + h - 0.076; b += 0.121)
    f.flat(x - w * 0.443, x + w * 0.443, b, b + 0.054, v + d * 0.5 + 0.016, 0x878884)
  const n = Math.max(1, Math.round(w / d))
  for (let i = 0; i < n; i++) {
    let p = x + ((i + 0.5 - n * 0.5) * w) / n,
      t = y + h,
      r = Math.min(d * 0.387, (w * 0.398) / n)
    f.pole(p, t, v, t + 0.096, r, 0x5c605c, 9)
    f.pole(p, t + 0.098, v, t + 0.104, r, 0x393f3e, 9, 19, 0.003)
    for (let a of [-0.54, -0.22, 0.13, 0.47])
      f.bar(p + a * r, t + 0.113, v - r * 0.839, p + a * r, t + 0.113, v + r * 0.839, 0.013, zinc, 4)
  }
}
export function flatRoof(f, a, e, v, V, y, m = 0x858381) {
  const h = typeof y === 'function' ? y : () => y
  const p = (u, v) => f.p(u, h(u, v), v)
  f.g.quad(p(a, v), p(e, v), p(e, V), p(a, V), 53, m, (e - a) / 4.2, (V - v) / 4.2)
}
export function parapet(f, a, e, v, V, y, Y, m = 0x747774) {
  const h = typeof y === 'function' ? y : () => y
  for (let [x, z, X, Z] of [
    [a, v],
    [e, v, e, V],
    [e, V, a, V],
    [a, V, a, v],
  ]) {
    X ??= e
    Z ??= v
    const c = [f.p(x, h(x, z) - 0.064, z), f.p(X, h(X, Z) - 0.064, Z), f.p(X, Y, Z), f.p(x, Y, z)]
    face(f.g, [c], 19, m)
  }
}
