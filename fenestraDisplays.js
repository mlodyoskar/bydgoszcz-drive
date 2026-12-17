import { clamp, lerp } from './util.js'
import { ink, darken } from './fenestraForm.js'
import { glass } from './fenestraWindows.js'
import { planter } from './fenestraRelief.js'

const packs = [0xb96b49, 0xcca875, 0xe3b983, 0xb8584a, 0x95764c, 0xa58475]
const books = [0x47677b, 0xa94e32, 0xc0ad8e, 0xdd9759, 0xa68263, 0x6a483d, 0xe8cda7, 0x456255]
const clothes = [
  0xc9a579, 0xae7858, 0xe7d4be, 0x887465, 0xe1b671, 0x9b443a, 0x466678, 0x4b4341, 0xd1bb93, 0xe9e5e0, 0x545e65,
]
const colours = [0x928170, 0x796456, 0x695a4b, 0x8e7962, 0xa9977e, 0x60534c]
const pick = (f, a) => a[Math.floor(f.R() * a.length)]
function pendant(f, u, y, v) {
  f.flat(u - 0.009, u + 0.009, y - 0.346, y, v, 0x222020)
  const p = f.p(u, 0, v)
  f.g.pole(p[0], p[2], y - 0.493, y - 0.325, 0.151, 0.061, 0xb88a59, 6)
  f.g.pole(p[0], p[2], y - 0.561, y - 0.478, 0.066, 0.089, 0xffddb7, 5, -24)
}

function dummy(f, x, y, v, h) {
  // Faceted shop forms on plinths, with separate garments and stands.
  const factor = clamp(h / 1.82, 0.74, 0.995)
  const skin = 0xe8dfce,
    trousers = pick(f, [0x474742, 0x404550, 0x373433]),
    jacket = pick(f, clothes)
  const xy = (u, k, z) => f.p(x + factor * u, y + k * factor, v + z * factor)
  const hull = (a, b, c, d, top, bottom, m) => {
    const n = 6
    for (let i = 0; i < n; i++) {
      const t = (i * Math.PI) / 3,
        q = t + Math.PI / 3
      f.g.quad(
        xy(a * Math.cos(t), bottom, b * Math.sin(t)),
        xy(a * Math.cos(q), bottom, b * Math.sin(q)),
        xy(c * Math.cos(q), top, d * Math.sin(q)),
        xy(c * Math.cos(t), top, d * Math.sin(t)),
        19,
        m,
      )
    }
  }
  for (const d of [-1, 1]) {
    f.g.bar(xy(0.098 * d, 0.025, 0.023), xy(0.073 * d, 0.872, 0.0), 0.067 * factor, trousers, 4)
    f.g.bar(xy(0.167 * d, 1.323, 0.0), xy(0.242 * d, 0.894, 0.071), 0.051 * factor, jacket, 4)
    f.g.bar(xy(0.242 * d, 0.891, 0.067), xy(0.227 * d, 0.748, 0.073), 0.033 * factor, skin, 4)
  }
  hull(0.191, 0.126, 0.162, 0.098, 1.032, 0.762, jacket)
  hull(0.162, 0.098, 0.211, 0.126, 1.344, 1.032, jacket)
  hull(0.211, 0.126, 0.084, 0.085, 1.421, 1.344, jacket)
  f.g.tri(xy(-0.095, 1.403, 0.106), xy(0.095, 1.403, 0.106), xy(0.0, 1.038, 0.141), 19, 0xf6e9d8)
  hull(0.055, 0.058, 0.063, 0.071, 1.513, 1.411, skin)
  hull(0.066, 0.081, 0.099, 0.107, 1.633, 1.496, skin)
  hull(0.099, 0.107, 0.008, 0.011, 1.721, 1.633, skin)
}
function showroom(f, a, e, y, Y, v, V) {
  const w = e - a,
    x = (a + e) * 0.5
  const t = y + Math.min(1.58, (Y - y) * 0.723)
  const rail = V + (v - V) * 0.227
  f.course(a + 0.107, e - 0.107, t, t + 0.044, rail - 0.087, rail, ink, ink)
  for (const u of [a + 0.118, e - 0.118]) f.flat(u - 0.018, u + 0.018, y, t, rail + 0.012, ink)
  const n = clamp(Math.round(w / 0.367), 3, 9)
  for (let i = 0; i < n; i++) {
    const u = lerp(a + 0.279, e - 0.279, i / (n - 1)),
      base = t - 0.76 - f.R() * 0.401,
      b = rail + 0.157 * f.R() + 0.081
    const c = pick(f, clothes),
      shadow = darken(c, 0.77)
    const l = u - 0.137,
      r = u + 0.137
    f.g.quad(
      f.p(l, base, b),
      f.p(r, base - 0.034, b + 0.042),
      f.p(u + 0.124, t - 0.092, b + 0.007),
      f.p(u - 0.118, t - 0.068, b),
      19,
      c,
    )
    f.g.tri(f.p(l, t - 0.086, b), f.p(r, t - 0.102, b + 0.019), f.p(u, t, b), 19, c)
    for (const d of [-1, 1]) {
      const q = u + d * 0.126
      f.g.quad(
        f.p(q, t - 0.076, b),
        f.p(q + d * 0.075, t - 0.178, b - 0.016),
        f.p(q + d * 0.117, base + 0.146, b + 0.041),
        f.p(q, base + 0.134, b + 0.041),
        19,
        shadow,
      )
    }
    f.flat(u - 0.013, u + 0.013, base, t - 0.178, b + 0.048, shadow)
    f.g.tri(
      f.p(u - 0.061, t - 0.064, b + 0.026),
      f.p(u + 0.061, t - 0.064, b + 0.026),
      f.p(u, t - 0.281, b + 0.036),
      19,
      darken(c, 0.546),
    )
  }
  const vp = lerp(V, v, 0.71),
    basis = y + 0.097
  if (w > 1.732 && f.R() > 0.255) {
    const u = x + w * (f.R() - 0.5) * 0.49
    f.block(u - 0.362, u + 0.362, y, basis, vp - 0.231, Math.min(v - 0.018, vp + 0.234), 0xa69174)
    dummy(f, u, basis, vp, Y - basis - 0.102)
    if (w > 2.91) {
      const sign = u < x ? e - 0.373 : a + 0.373
      f.block(sign - 0.186, sign + 0.186, y, y + 0.413, vp - 0.104, vp + 0.155, 0x956f4e)
      f.flat(sign - 0.134, sign + 0.134, y + 0.192, y + 0.303, vp + 0.161, 0xe3cc9c, -19)
    }
  }
  f.lip(a + 0.243, e - 0.243, Y - 0.038, V + 0.162, V + 0.241, 0xffe6d5)
  for (const u of [a + w * 0.244, e - w * 0.252]) {
    f.lip(u - 0.121, u + 0.121, Y - 0.037, v - 0.348, v - 0.178, 0xe2be91)
    f.flat(u - 0.086, u + 0.086, Y - 0.083, Y - 0.036, v - 0.224, 0xffe9cf, -24)
    f.flat(u - 0.16, u + 0.16, Y - 0.104, Y - 0.072, v - 0.217, 0xceaf89, -19)
  }
}
function chair(f, x, y, v, reverse) {
  const c = pick(f, [0x8a5239, 0x673c2e, 0x7d6853]),
    d = reverse ? -1 : 1
  f.block(x - 0.176, x + 0.176, y + 0.274, y + 0.353, v - 0.202, v + 0.139, c, c, ink)
  f.g.quad(
    f.p(x - 0.172, y + 0.348, v - 0.159 * d),
    f.p(x + 0.172, y + 0.348, v - 0.159 * d),
    f.p(x + 0.211, y + 0.696, v - 0.195 * d),
    f.p(x - 0.211, y + 0.696, v - 0.195 * d),
    19,
    c,
  )
  for (let j of [-1, 1])
    f.rail(x + j * 0.142 - 0.021, x + j * 0.142 + 0.021, y, y + 0.284, v - 0.119, v + 0.082, ink)
}
function cafe(f, a, e, y, Y, v, V) {
  const w = e - a,
    depth = v - V
  const wood = 0x9b6849,
    table = V + depth * 0.59
  const count = w > 3.013 ? 2 : 1
  f.fill(a + 0.04, e - 0.04, y, y + 0.612, 0xe5d1b3, -33, V + 0.052)
  for (let i = 0; i < count; i++) {
    const c = lerp(a, e, (i + 0.5) / count)
    const h = Math.min(0.718, (w / count) * 0.39)
    for (let d of [-1, 1]) chair(f, c + d * h * 0.64, y, table - 0.106, d === 1)
    f.block(
      c - h * 0.49,
      c + h * 0.49,
      y + 0.529,
      y + 0.597,
      table - 0.264,
      Math.min(v - 0.083, table + 0.217),
      wood,
      0xc49365,
    )
    const p = f.p(c, 0, table)
    f.g.pole(p[0], p[2], y, y + 0.538, 0.052, 0.045, ink, 5)
    f.block(c - 0.029, c + 0.103, y + 0.597, y + 0.788, table - 0.045, table - 0.021, 0xd5c3a6)
    f.block(c - 0.214, c - 0.104, y + 0.597, y + 0.716, table + 0.017, table + 0.131, 0xe5ded6)
    f.ring(c - 0.352, c + 0.352, y + 0.814, y + 1.431, V + 0.045, V + 0.064, 0.052, 0xb69673)
    f.flat(c - 0.301, c + 0.301, y + 0.865, y + 1.381, V + 0.061, 0x2f3736)
    for (let j = 0; j < 4; j++)
      f.flat(c - 0.193, c + 0.195 - f.R() * 0.119, y + 1.049 + j * 0.078, y + 1.069 + j * 0.078, V + 0.084, 0xdac6a0)
    pendant(f, c, Y - 0.017, table)
  }
}
function salon(f, a, e, y, Y, v, V) {
  const w = e - a
  const n = w > 2.66 ? 2 : 1
  for (let j = 0; j < n; j++) {
    const u = lerp(a, e, (j + 0.5) / n),
      b = lerp(V, v, 0.544)
    const top = Math.min(y + 1.712, Y - 0.123)
    f.ring(u - 0.396, u + 0.396, y + 0.374, top, V + 0.031, V + 0.112, 0.075, 0xb69b77)
    glass(f, u - 0.328, u + 0.328, y + 0.44, top - 0.073, V + 0.071, 1, 0x8f9da4)
    f.course(u - 0.502, u + 0.502, y + 0.547, y + 0.601, V + 0.049, V + 0.239, 0x5d4838, ink)
    f.block(u - 0.233, u + 0.233, y + 0.267, y + 0.429, b - 0.157, b + 0.161, 0x363738)
    f.block(u - 0.223, u + 0.223, y + 0.354, y + 0.789, b + 0.097, b + 0.218, 0x454544)
    f.block(u - 0.116, u + 0.116, y + 0.782, y + 0.892, b + 0.149, b + 0.215, 0x393936)
    const p = f.p(u, 0, b)
    f.g.pole(p[0], p[2], y, y + 0.274, 0.084, 0.048, 0x999693, 6)
    f.flat(u - 0.311, u + 0.311, top - 0.048, top - 0.024, V + 0.159, 0xffe9cd, -24)
  }
}
function counter(f, a, e, y, Y, v, V, code) {
  const w = e - a,
    x = (a + e) * 0.5
  const front = lerp(V, v, 0.63)
  const clinic = code === 76 || code === 129 || code === 85
  const baked = code === 79 || code === 82 || code === 74
  const reception = [116, 121, 135].includes(code)
  f.fill(a + 0.051, e - 0.051, y, y + 0.561, 0xf1dfc7, clinic ? -37 : -33, front)
  f.course(a + 0.047, e - 0.047, y + 0.521, y + 0.583, V + 0.239, front + 0.031, clinic ? 0x879a97 : 0xc2a17b, ink)
  if (clinic) {
    for (const u of [a + 0.318, e - 0.318]) {
      f.flat(u - 0.166, u + 0.166, y + 0.159, y + 0.307, front + 0.026, 0x266b51)
      f.flat(u - 0.071, u + 0.071, y + 0.074, y + 0.388, front + 0.026, 0x266b51)
    }
  }
  if (reception) {
    f.block(x - 0.417, x + 0.417, y + 0.582, y + 0.623, front - 0.263, front - 0.038, ink)
    f.block(x - 0.317, x + 0.317, y + 0.633, y + 0.988, front - 0.209, front - 0.101, 0x30373a)
    f.flat(x - 0.724, x + 0.724, y + 0.819, y + 1.16, V + 0.032, 0xffffff, 121)
    pendant(f, x, Y - 0.029, front)
    return
  }
  const n = clamp(Math.round(w / 0.287), 4, 12)
  for (let i = 0; i < n; i++) {
    const u = lerp(a + 0.171, e - 0.18, i / (n - 1)),
      depth = front - 0.11
    if (baked) {
      const h = 0.098 + 0.044 * f.R(),
        m = pick(f, [0xe6b36d, 0xb97635, 0xd59551, 0xe1a759])
      f.g.quad(
        f.p(u - 0.099, y + 0.591, depth),
        f.p(u + 0.108, y + 0.591, depth),
        f.p(u + 0.073, y + 0.581 + h, depth - 0.089),
        f.p(u - 0.072, y + 0.581 + h, depth - 0.089),
        19,
        m,
      )
      f.g.tri(
        f.p(u + 0.106, y + 0.591, depth),
        f.p(u + 0.12, y + 0.592, depth - 0.17),
        f.p(u + 0.07, y + 0.584 + h, depth - 0.086),
        19,
        0xa76431,
      )
    } else if (clinic) {
      const h = 0.073 + 0.143 * f.R()
      f.rail(u - 0.071, u + 0.074, y + 0.591, y + 0.591 + h, depth - 0.126, depth, 0xe8dfcc)
      f.flat(u - 0.059, u + 0.06, y + 0.612, y + 0.637, depth + 0.011, pick(f, books))
    }
  }
  for (let j = 0; j < 2; j++) {
    const t = y + 0.782 + j * 0.367,
      c = V + 0.214
    f.course(a + 0.115, e - 0.115, t - 0.087, t - 0.038, V + 0.031, c, 0x725743, ink)
    for (let i = 0; i < n; i++) {
      const u = lerp(a + 0.194, e - 0.194, i / (n - 1)),
        h = 0.112 + f.R() * 0.123
      f.rail(u - 0.077, u + 0.078, t - 0.039, t + h, V + 0.036, c - 0.038, pick(f, clinic ? books : packs))
    }
  }
  f.flat(x - w * 0.316, x + w * 0.316, Y - 0.212, Y - 0.178, V + 0.263, 0xffddaa, -24)
  if (baked && w > 2.011) for (const u of [x - w * 0.25, x + w * 0.25]) pendant(f, u, Y - 0.024, front + 0.11)
}

function florist(f, a, e, y, Y, v, V) {
  const n = clamp(Math.round((e - a) / 0.86), 2, 4)
  for (let row = 0; row < 2; row++) {
    const t = y + 0.133 + 0.574 * row
    const depth = lerp(V, v, row === 0 ? 0.801 : 0.456)
    f.course(a + 0.08, e - 0.08, t - 0.116, t, V + 0.073, depth, 0x8c6b4c)
    for (let i = 0; i < n; i++) {
      const u = lerp(a + 0.312, e - 0.312, i / (n - 1))
      planter(f, u, t, depth - 0.039, 0.431, pick(f, [0xda4767, 0xf2dfa7, 0xf4af4a, 0x963c79]))
    }
  }
}
function shelves(f, a, e, y, Y, v, V, code) {
  const w = e - a,
    x = (a + e) * 0.5
  const front = lerp(V, v, 0.436),
    retail = code === 114
  const n = clamp(Math.floor(w / (retail ? 0.319 : 0.183)), 4, 12)
  const rows = clamp(Math.floor((Y - y - 0.27) / 0.361), 2, 4)
  for (let j = 0; j < rows; j++) {
    const t = y + 0.146 + ((Y - y - 0.472) * j) / rows
    const C = retail && j % 2 === 0 ? packs : books
    f.course(a + 0.089, e - 0.089, t - 0.05, t + 0.02, V + 0.03, front + 0.025, 0xad8a68, ink)
    const width = Math.min(0.217, (w - 0.39) / n)
    for (let i = 0; i < n; i++) {
      const u = lerp(a + 0.241, e - 0.241, i / (n - 1)),
        h = 0.134 + f.R() * 0.181
      const c = pick(f, C),
        depth = front - 0.112 * f.R()
      if (i % 4 || !retail) f.flat(u - width * 0.47, u + width * 0.47, t + 0.016, t + h, depth, c)
      else f.rail(u - 0.098, u + 0.098, t + 0.021, t + h, V + 0.048, depth, c, darken(c, 0.62))
      if (i % 2 === 0) f.flat(u - width * 0.417, u + width * 0.417, t + 0.058, t + 0.083, depth + 0.011, 0xd7c6ab)
    }
  }
  for (let i = 0; i < 2; i++) {
    const u = x + (i - 0.5) * w * 0.411
    f.flat(u - 0.232, u + 0.232, Y - 0.094, Y - 0.061, front, 0xffe6ce, -24)
  }
  if (code === 81 || f.R() < 0.273) planter(f, x + w * 0.153, y + 0.013, v - 0.096, 0.641, 0xd94462)
}

// Every front recess is a closed display volume with a floor, ceiling,
// two side returns and its own furnishings. No image is used for a shop.
export function display(f, a, e, y, Y, v, V, code) {
  const eat = [75, 80, 83, 84, 117, 132, 133].includes(code)
  const merch = code === 119 || (code === 1 && f.R() < 0.253)
  const colour = merch ? 0xc2b7a3 : code === 76 ? 0xb7c7bc : pick(f, colours)
  // Warm pools cast by case lights, baked into the rear wall vertices.
  const pieces = clamp(Math.round((e - a) / 1.31), 1, 5),
    warm = code === 76 ? 0xaccec8 : 0xd9b580
  for (let j = 0; j < pieces; j++) {
    const l = lerp(a, e, j / pieces),
      r = lerp(a, e, (j + 1) / pieces)
    const c = f.p((l + r) * 0.5, Y - 0.317, V),
      p = [f.p(l, y, V), f.p(r, y, V), f.p(r, Y, V), f.p(l, Y, V)]
    for (let n = 0; n < 4; n++) {
      f.g.v(p[n], 0, 0, n < 2 ? darken(colour, 0.63) : colour, -19)
      f.g.v(p[(n + 1) % 4], 1, 0, (n + 1) % 4 < 2 ? darken(colour, 0.63) : colour, -19)
      f.g.v(c, 0.5, 1, warm, -19)
    }
    const u = (l + r) * 0.5
    f.lip(u - 0.097, u + 0.097, Y - 0.052, V + 0.254, V + 0.413, 0xf5ebdf)
    f.flat(u - 0.092, u + 0.092, Y - 0.079, Y - 0.041, V + 0.418, 0xffdbac, -24)
  }
  f.lip(a, e, y, V, v, 0x9a8b7b)
  f.lip(a, e, Y, V, v, 0xbeb39f)
  for (const u of [a, e]) f.side(u, y, Y, V, v, colour)
  if (merch) showroom(f, a, e, y, Y, v, V)
  else if (code === 81) florist(f, a, e, y, Y, v, V)
  else if (code === 118) salon(f, a, e, y, Y, v, V)
  else if (eat && v - V > 0.947) cafe(f, a, e, y, Y, v, V)
  else if ([74, 76, 79, 82, 85, 116, 121, 129, 135].includes(code)) counter(f, a, e, y, Y, v, V, code)
  else shelves(f, a, e, y, Y, v, V, code)
}
