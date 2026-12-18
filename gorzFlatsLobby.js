import { code, inscription } from './gorzFlatsType.js'
import { glass } from './fenestraWindows.js'
import { darken } from './fenestraForm.js'
import { clamp } from './util.js'
import { retailBay } from './gorzFlatsGround.js'

function canopy(f, l, r, y) {
  const { s } = f,
    w = r - l,
    shade = 0x53504b,
    m = s.modern ? s.iron : 0x696964
  if (s.walk || s.attic || s.estate?.style === 'crest' || s.estate?.style === 'band') {
    const c = (l + r) * 0.5,
      h = y + Math.min(0.5, w * 0.185),
      tile = s.walk ? -32 : 54,
      roof = s.walk ? 0x5b635e : 0xb46a56
    for (const a of [l, r]) {
      f.g.quad(f.p(a, y, 0), f.p(c, h, 0), f.p(c, h, 1.023), f.p(a, y, 1.023), tile, roof, 0.66, 0.51)
      f.g.quad(f.p(a, y - 0.089, 1.02), f.p(c, h - 0.089, 1.02), f.p(c, h, 1.02), f.p(a, y, 1.02), 19, shade)
      f.g.quad(f.p(a, y - 0.083, 0), f.p(a, y, 0), f.p(a, y, 1.03), f.p(a, y - 0.083, 1.03), 19, shade)
    }
    f.g.tri(f.p(l, y - 0.073, 1.011), f.p(c, h - 0.063, 1.011), f.p(r, y - 0.073, 1.011), 19, 0x4b514c)
  } else if (s.modern) {
    f.block(l, r, y - 0.09, y + 0.078, -0.01, 1.087, m, s.line, shade)
    f.flat(l, r, y - 0.044, y + 0.044, 1.099, darken(m, 0.83))
    for (let u = l + 0.16; u < r; u += 0.252) f.lip(u, u + 0.207, y - 0.097, 0.035, 1.017, 0x8c6b50)
  } else {
    f.block(l, r, y - 0.109, y + 0.066, 0, 1.073, s.wall, s.line, shade)
    f.flat(l, r, y - 0.018, y + 0.083, 1.089, m)
    for (const a of [l + 0.075, r - 0.075]) f.g.bar(f.p(a, y - 0.611, 0.031), f.p(a, y - 0.074, 0.865), 0.034, m, 4)
  }
  const c = (l + r) * 0.5
  f.g.quad(
    f.p(c - 0.19, y - 0.11, 0.36),
    f.p(c + 0.19, y - 0.11, 0.36),
    f.p(c + 0.19, y - 0.11, 0.51),
    f.p(c - 0.19, y - 0.11, 0.51),
    -19,
    0xffddb4,
  )
}
function stepFlights(f, l, r, y, grade) {
  const count = Math.ceil((y - grade) / 0.176)
  if (count <= 0 || count > 7) return
  const rise = (y - grade) / count,
    depth = 0.292,
    run = count * depth + 0.411
  for (let j = 0; j < count; j++) {
    const t = y - j * rise
    const d = 0.386 + j * depth,
      v = j === 0 ? -0.009 : d
    f.block(l, r, t - rise - 0.021, t, v, d + depth, 0x887f73, 0xc3bdb3, 0x5c554b)
  }
  if (count < 2) return
  for (let u of [l + 0.047, r - 0.047]) {
    for (let d of [0.15, run - 0.227]) {
      const y0 = d < 1 ? y : grade + 0.11
      f.g.bar(f.p(u, y0, d), f.p(u, y0 + 0.846, d), 0.024, 0x54554f, 5)
    }
    f.g.bar(f.p(u, y + 0.846, 0.15), f.p(u, grade + 0.968, run - 0.227), 0.031, 0x56595a, 5)
  }
}
export function entrance(f, col, low, top, m, tile) {
  const { s } = f,
    a = col.a,
    e = col.e,
    w = e - a,
    c = col.u ?? (a + e) * 0.5
  const ground = f.ground(c, 0.42),
    threshold = clamp(ground + 0.047 + (s.walk ? 0.24 : s.panel ? 0.19 : 0.061), low + 0.05, top - 1.715)
  const h = Math.min(top - 0.194, threshold + (s.old ? 2.585 : s.modern ? 2.476 : 2.271))
  const wide = s.modern ? 1.839 : s.panel ? 1.575 : 1.425
  const width = Math.min(w - 0.312, wide)
  const l = clamp(c - width * 0.5, a + 0.123, e - width - 0.123),
    r = l + width,
    d = s.modern ? 0.399 : s.walk ? 0.319 : 0.236
  const center = l + width * 0.5
  if (h - threshold < 1.46 || w < 1.493) {
    f.fill(a, e, low, top, m, tile)
    return
  }
  f.bay(a, e, low, top, l, r, threshold, h, m, tile)
  if (!f.detail) {
    glass(f, l, r, threshold, h, 0.012, 2, 0x31434c)
    f.course(l - 0.141, r + 0.141, h, h + 0.085, 0, 0.701, s.iron)
    return
  }
  const jamb = s.modern ? 0x4c4945 : darken(s.accent, 0.71),
    trim = s.modern ? s.iron : s.walk ? 0x4b3025 : 0x574b3e
  f.ring(l, r, threshold, h, 0, -d, 0.014, jamb, 0x2d2925)
  f.ring(l + 0.014, r - 0.014, threshold + 0.014, h - 0.014, -d, -d + 0.049, 0.084, trim, darken(trim, 0.7))
  const y = threshold + 0.098,
    Y = h - 0.098,
    v = -d + 0.051,
    M = l + width * 0.632
  glass(f, l + 0.097, r - 0.097, y, Y, v, 2, 0x354650)
  f.rail(M - 0.038, M + 0.038, y, Y, v, v + 0.057, trim)
  if (h - threshold > 2.161) {
    f.course(l + 0.081, r - 0.081, Y - 0.339, Y - 0.273, v, v + 0.066, trim)
    f.flat(l + 0.085, r - 0.085, Y - 0.244, Y - 0.194, v + 0.063, 0xd1d3cb)
  }
  if (!s.modern) {
    f.block(l + 0.077, r - 0.077, y, y + 0.398, v, v + 0.059, trim)
    f.flat(l + 0.127, M - 0.124, y + 0.09, y + 0.322, v + 0.071, darken(trim, 0.752))
  }
  for (let sign of [1, -1]) {
    const u = M + sign * 0.146
    f.g.bar(f.p(u, y + 0.777, v + 0.128), f.p(u, y + 1.231, v + 0.128), 0.022, 0xd9d8cd, 5)
    for (let t of [y + 0.801, y + 1.2]) f.g.bar(f.p(u, t, v + 0.045), f.p(u, t, v + 0.131), 0.019, 0x989d99, 4)
  }
  const key = r + 0.107
  f.block(key - 0.079, key + 0.079, y + 0.93, y + 1.296, 0, 0.051, 0x585956)
  f.flat(key - 0.062, key + 0.062, y + 1.169, y + 1.253, 0.06, 0x263238)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const x = key + (j - 1) * 0.041,
        z = y + 0.968 + i * 0.044
      f.flat(x - 0.012, x + 0.012, z, z + 0.024, 0.06, 0xccc8b7)
    }
  for (const u of [l - 0.067, r + 0.067]) f.rail(u - 0.071, u + 0.071, threshold - 0.061, h + 0.026, 0, 0.136, jamb)
  f.course(l - 0.137, r + 0.137, h - 0.022, h + 0.062, 0, 0.145, jamb)
  // Public street and number plaques sit next to the intercom. On older
  // blocks the large number also appears at the top of the stair riser.
  if (s.number) {
    const num = s.n.includes(' ') ? s.n.split(' ')[col.index % s.n.split(' ').length] : s.number
    const width = clamp(0.138 * num.length + 0.197, 0.45, 0.95)
    const x = l - a > width + 0.13 ? l - 0.16 - width * 0.5 : e - r > width + 0.15 ? r + 0.174 + width * 0.5 : center
    const y0 = x === center ? h - 0.362 : threshold + 1.563
    const v0 = x === center ? -d + 0.126 : 0.047
    const t = s.modern ? 0x393e42 : 0x1d4370
    f.block(x - width * 0.5, x + width * 0.5, y0, y0 + 0.264, v0 - 0.048, v0, t)
    code(f, num, x, y0 + 0.042, v0 + 0.008, 0.144, 0xfcfbef)
    f.flat(
      x - width * 0.5 + 0.019,
      x + width * 0.5 - 0.019,
      y0 + 0.218,
      y0 + 0.239,
      v0 + 0.011,
      s.modern ? 0xccccbd : 0xc59372,
    )
  }
  const left = Math.max(a + 0.021, l - 0.376),
    right = Math.min(e - 0.021, r + 0.376)
  if (f.dist > 2.58 && h + 0.12 < top) canopy(f, left, right, h + 0.094)
  if (f.dist > 3.64) stepFlights(f, left + 0.011, right - 0.011, threshold, ground + 0.036)
}
export function shopwin(f, c, y, Y, m, k) {
  const a = c.a,
    e = c.e,
    w = e - a
  const l = a + 0.163,
    r = e - 0.164
  const b = clamp(f.ground((a + e) * 0.5) + 0.113, y + 0.026, Y - 1.57),
    top = Y - 0.384
  if (w < 1.5 || top - b < 1.31) {
    f.fill(a, e, y, Y, m, k)
    return
  }
  f.bay(a, e, y, Y, l, r, b, top, m, k)
  retailBay(f, l, r, b, top, 0x353a3f, c.index % 3 === 0 ? 116 : 114)
  if (f.detail) {
    f.rail(l - 0.131, l - 0.044, b - 0.146, Y, 0.014, 0.108, 0x454648)
    f.course(a, e, top, top + 0.077, 0, 0.154, 0x3a4043)
  }
}
export function title(f, x, y, width, h, name, n = '', ink = 0x333333, v = 0) {
  if (!f.detail || width < 1.04 || y + h > f.h) return
  const w = n ? Math.min(width * 0.5, h * n.length * 0.917) : 0
  const space = n ? h * 0.395 : 0
  if (name) inscription(f, name, x - (w + space) * 0.5, y, 0.038 + v, h, ink, 0.02, width - w - space)
  if (n) code(f, n, x + width * 0.5 - w * 0.46, y, 0.046 + v, h, ink, 0.017)
}
