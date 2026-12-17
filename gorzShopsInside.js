import { iron, pale, zinc } from './gorzShopsFrame.js'
import { bakery } from './gorzShopsSowa.js'
import { disk, line } from './gorzShopsBrand.js'
import { display } from './fenestraDisplays.js'

const produce = [0xb24334, 0xd18d35, 0xc0ad40, 0x809143, 0x8c4231]
const cartons = [0xbc7740, 0xaaa384, 0x355d7a, 0xdca354, 0x963c37, 0x496a59, 0xd2c6af]
const pharmacy = [0xe8c5b6, 0xcabecf, 0x98969b, 0xb7d2ca, 0xe5e5de, 0xdac6a0]
const cosmetics = [0xc9a591, 0xc1acbf, 0x6a6779, 0x9fbcbc, 0xdfd7d2, 0xcebb9b]
function stocked(f, a, e, y, V, style) {
  const t = y + 1.896,
    w = e - a
  const colors = style === 'drug' ? pharmacy : style === 'action' ? cosmetics : cartons
  const m = style === 'drug' ? 0xb7aaaa : 0x696961
  f.flat(a, e, y, t, V, 0x433e37)
  f.block(a, e, t, t + 0.091, V, V + 0.354, m)
  const n = Math.max(2, Math.round(w / 0.357))
  for (let i = 0; i < 4; i++) {
    const h = y + i * 0.441
    f.course(a, e, h, h + 0.044, V, V + 0.43, m)
    f.flat(a, e, h + 0.039, h + 0.071, V + 0.433, 0xb5aa93)
    for (let j = 0; j < n; j++) {
      const x = a + (w * j) / n,
        r = x + w / n - 0.025,
        H = h + 0.19 + 0.222 * f.R()
      const c = colors[(i * 3 + j + Math.floor(f.R() * 2)) % colors.length]
      if (j % 4 === 0) {
        f.block(x, r, h + 0.059, H, V + 0.041, V + 0.364, c, pale)
        f.flat(x + 0.042, r - 0.031, H - 0.121, H - 0.067, V + 0.37, 0xdedbc8)
      } else {
        f.flat(x, r, h + 0.062, H, V + 0.337, c)
        if (j % 3 === 0) f.flat(x + 0.02, r - 0.02, h + 0.121, h + 0.16, V + 0.343, 0xbfbeb2)
      }
      if (j % 2 === 0) f.flat(x + 0.023, x + 0.139, h + 0.017, h + 0.059, V + 0.446, 0xe3daac)
    }
  }
  for (let u of [a, e]) f.rail(u - 0.016, u + 0.017, y, t + 0.076, V, V + 0.44, zinc)
}
function register(f, x, v, y, m = 0x5c6670) {
  f.box(x - 0.624, x + 0.624, y, y + 0.834, v - 0.606, v + 0.316, m)
  f.box(x - 0.72, x + 0.72, y + 0.832, y + 0.921, v - 0.69, v + 0.421, iron, zinc)
  f.box(x - 0.112, x + 0.053, y + 0.919, y + 1.329, v - 0.301, v - 0.227, 0x202426)
  f.box(x - 0.377, x + 0.245, y + 1.167, y + 1.561, v - 0.317, v - 0.216, 0x212324)
  f.flat(x - 0.313, x + 0.18, y + 1.227, y + 1.512, v - 0.202, 0x4e676f, -19)
  f.box(x + 0.381, x + 0.526, y + 0.932, y + 1.122, v + 0.079, v + 0.17, iron)
  f.box(x + 0.343, x + 0.56, y + 1.093, y + 1.171, v - 0.043, v + 0.191, 0x333339)
}
function goods(f, x, y, v, k) {
  f.block(x - 0.766, x + 0.766, y, y + 0.247, v - 0.532, v + 0.333, 0x584536)
  for (let j = 0; j < 2; j++) {
    const h = y + 0.281 + j * 0.256,
      V = v + 0.362 - j * 0.469
    f.lip(x - 0.731, x + 0.731, h, V - 0.441, V, 0x6b5c42, h + 0.098)
    f.course(x - 0.738, x + 0.738, h - 0.144, h + 0.097, V - 0.465, V, 0x927341)
    for (let i = 0; i < 4; i++) {
      let a = x - 0.508 + i * 0.342
      let m = produce[(i + j + k) % produce.length]
      for (let q = 0; q < 2; q++) {
        let u = a + q * 0.134,
          z = V - 0.099 - q * 0.12
        f.pole(u, h + 0.063, z, h + 0.219, 0.104, m, 5, 19, 0.085)
        f.pole(u, h + 0.215, z, h + 0.257, 0.087, m, 5, 19, 0.003)
      }
    }
    f.flat(x - 0.22, x + 0.18, h - 0.103, h + 0.026, V + 0.008, 0xe9d691)
  }
}
function garden(f, x, y, v, kind) {
  const m = kind === 'serca' ? 0xa77542 : 0x9c8170
  f.box(x - 0.157, x + 0.157, y, y + 0.387, v - 0.172, v + 0.183, m, 0x39322a)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      l = 0.185 + f.R() * 0.25,
      H = y + 0.681 + f.R() * 0.56,
      X = x + l * Math.cos(a),
      Z = v + l * Math.sin(a)
    const top = f.p(X, H, Z)
    f.g.tri(
      f.p(x - 0.013, y + 0.271, v - 0.071),
      f.p(x + 0.064, y + 0.343, v + 0.088),
      top,
      19,
      i % 2 ? 0x627c48 : 0x41613b,
    )
    f.g.tri(f.p(X - 0.083, H - 0.193, Z + 0.042), f.p(X + 0.086, H - 0.186, Z - 0.051), top, 19, 0x8a9e5a)
  }
}
function hall(f, a, e, b, t, V, v, mode, openLeft, openRight) {
  const warm = mode === 'sowa' || mode === 'bread'
  const bright = mode === 'drug' || mode === 'action' || mode === 'serca'
  const back = warm ? 0x80614c : bright ? 0xa9a7a0 : 0x918b82
  f.flat(a, e, b, t, V, back, -19)
  f.lip(a, e, b, V, v + 0.01, warm ? 0x907260 : 0x938f86)
  f.lip(a, e, t, V, v + 0.036, warm ? 0x775946 : 0x9e9c92)
  if (!openLeft) f.side(a, b, t, V, v, 0x7d7a75)
  if (!openRight) f.side(e, b, t, V, v, 0x7b7771)
  const n = Math.max(1, Math.floor((e - a) / 2.423))
  for (let i = 0; i < n; i++) {
    const x = a + ((e - a) * (i + 0.5)) / n
    f.g.quad(
      f.p(x - 0.044, t - 0.043, V + 0.261),
      f.p(x + 0.044, t - 0.043, V + 0.261),
      f.p(x + 0.044, t - 0.043, v - 0.477),
      f.p(x - 0.044, t - 0.043, v - 0.477),
      -19,
      warm ? 0xebc385 : 0xd9dace,
    )
    f.g.quad(
      f.p(x - 0.029, t - 0.061, V + 0.261),
      f.p(x + 0.029, t - 0.061, V + 0.261),
      f.p(x + 0.029, t - 0.061, v - 0.477),
      f.p(x - 0.029, t - 0.061, v - 0.477),
      -24,
      pale,
    )
    f.flat(x - 0.187, x + 0.187, t - 0.172, t - 0.075, V + 0.081, 0xd8d2ba, -19)
  }
}
function guardedEntry(f, x, b, v) {
  for (let q of [-1, 1]) {
    const a = x + q * 1.223
    f.box(a - 0.067, a + 0.067, b + 0.018, b + 0.262, v - 2.116, v - 1.621, 0x75797c)
    for (let z of [v - 2.095, v - 1.677]) f.bar(a, b + 0.146, z, a, b + 1.533, z, 0.031, zinc)
    f.bar(a, b + 1.541, v - 2.107, a, b + 1.541, v - 1.639, 0.035, 0x51575b)
    f.flat(a - 0.042, a + 0.041, b + 1.278, b + 1.435, v - 1.605, 0x4a9297, -19)
  }
}
function interior(f, a, e, b, t, v, mode, door, w, options) {
  const depth = options.depth || 4.673,
    V = v - depth,
    span = e - a
  hall(f, a, e, b, t, V, v, mode, options.openLeft, options.openRight)
  if (mode === 'sowa' || mode === 'bread') {
    bakery(f, a, e, b, t, v, V, door, mode === 'sowa')
    return
  }
  if (mode === 'fashion') {
    const n = Math.ceil(span / 4.551)
    for (let i = 0; i < n; i++) {
      const l = a + (span * i) / n,
        r = a + (span * (i + 1)) / n
      if (Math.abs((l + r) * 0.5 - door) < 1.76) continue
      display(f, l + 0.06, r - 0.06, b + 0.044, t - 0.09, v - 0.583, V + 0.037, 119)
    }
    return
  }
  const n = Math.max(1, Math.floor(span / (mode === 'action' ? 3.431 : 3.039)))
  for (let i = 0; i < n; i++) {
    const l = a + (span * i) / n,
      r = a + (span * (i + 1)) / n,
      c = (l + r) * 0.5
    if (mode === 'serca') {
      f.box(l + 0.261, r - 0.241, b + 0.039, b + 0.87, V + 0.136, V + 1.03, i % 2 ? 0xb39660 : 0x70938b)
      f.flat(l + 0.299, r - 0.278, b + 0.29, b + 0.711, V + 1.047, 0xe7dcbf)
      if (i % 2) garden(f, c, b, v - 0.821, mode)
      continue
    }
    const gap = options.bankomat
    if (Number.isFinite(gap) && gap + 0.586 > l && gap - 0.586 < r) {
      if (gap - 0.721 - l > 0.729) stocked(f, l + 0.117, gap - 0.706, b + 0.006, V + 0.089, mode)
      if (r - gap - 0.736 > 0.732) stocked(f, gap + 0.711, r - 0.12, b + 0.006, V + 0.089, mode)
    } else stocked(f, l + 0.117, r - 0.12, b + 0.006, V + 0.089, mode)
    if (Math.abs(c - door) < w * 0.5 + 1.64) continue
    if (mode === 'grocery' || mode === 'lidl') {
      if (i % 3 === 1) goods(f, c, b + 0.018, v - 1.237, i)
      else register(f, c, v - 1.901, b + 0.022, mode === 'lidl' ? 0x586673 : 0x95764c)
    } else if (mode === 'niew') {
      f.block(l + 0.053, r - 0.046, b, b + 0.813, v - 1.33, v - 0.74, 0x734835)
      f.course(l + 0.026, r - 0.024, b + 0.813, b + 0.873, v - 1.426, v - 0.704, pale)
      for (let j = 0; j < 5; j++) {
        const u = l + ((r - l) * (j + 0.5)) / 5
        f.box(u - 0.203, u + 0.203, b + 0.883, b + 1.12, v - 1.234, v - 0.89, j % 2 ? 0xa84f41 : 0x924e39)
      }
    } else if (i % 2 === 1) {
      const c0 = mode === 'drug' ? 0xb28c8b : 0x687a8b
      register(f, c, v - 1.933, b + 0.027, c0)
    } else garden(f, c, b + 0.003, v - 1.146, mode)
  }
  if (Number.isFinite(door)) guardedEntry(f, door, b, v)
}
function logoBand(f, a, e, y, v, mode, i) {
  const c =
    mode === 'action'
      ? [0x1686a7, 0xb83329, 0x106590][i % 3]
      : mode === 'serca'
        ? 0xd78963
        : mode === 'drug'
          ? 0xc53438
          : mode === 'lidl'
            ? 0x265083
            : 0xe4ddca
  if (mode === 'action') {
    const x = (a + e) * 0.5,
      w = Math.min(0.326, (e - a) * 0.231),
      b = y - 0.238
    if (i % 3 === 1) {
      disk(f, x, b, v, w * 0.765, c)
      disk(f, x, b, v + 0.003, w * 0.426, 0x477179)
    } else if (i % 3 === 0) {
      f.relief(
        [
          [x - w, b - 0.094],
          [x, b + w],
          [x + w, b - 0.094],
          [x + 0.67 * w, b - 0.094],
          [x + 0.67 * w, b - 0.296],
          [x - 0.67 * w, b - 0.296],
          [x - 0.67 * w, b - 0.094],
        ],
        v,
        v + 0.004,
        c,
      )
    } else {
      line(f, x - w * 0.61, b + 0.113, x + w * 0.513, b + 0.113, v, 0.146, c)
      line(f, x, b + 0.25, x, b - 0.23, v, 0.121, c)
    }
  } else {
    f.flat(a + 0.046, e - 0.046, y - 0.024, y + 0.014, v, c)
    if (mode === 'lidl') f.flat(a + 0.046, e - 0.046, y + 0.019, y + 0.045, v, 0xe0b342)
  }
}
function entry(f, a, e, b, t, v, m, mode, active) {
  const x = (a + e) * 0.5
  f.block(a - 0.067, e + 0.071, t - 0.259, t - 0.134, v - 0.072, v + 0.107, m)
  f.block(x - 0.143, x + 0.143, t - 0.212, t - 0.147, v + 0.113, v + 0.177, 0x1e2224)
  const post = mode === 'drug' ? 0x962934 : m
  for (let u of [a, e]) f.rail(u - 0.082, u + 0.079, b, t, v - 0.073, v + 0.126, post)
  for (let [L, R, V] of [
    [a, x, v + 0.026],
    [x, e, v + 0.057],
  ]) {
    f.pane(L + 0.068, R - 0.067, b + 0.149, t - 0.243, V, 0x697b7f, active)
    f.rail(L + 0.019, L + 0.066, b + 0.032, t - 0.163, V, V + 0.047, m)
    f.rail(R - 0.064, R - 0.017, b + 0.032, t - 0.163, V, V + 0.047, m)
    f.flat(L + 0.029, R - 0.029, b + 0.033, b + 0.153, V + 0.039, m)
    f.flat(L + 0.046, R - 0.043, b + 1.041, b + 1.113, V + 0.038, 0xc7c8b9)
    if (f.detail) {
      f.flat(L + 0.071, R - 0.063, b + 1.57, b + 1.789, V + 0.039, 0x656963)
      f.word(
        L === x ? 'WYJŚCIE' : 'WEJŚCIE',
        (L + R) * 0.5,
        b + 1.622,
        V + 0.047,
        0.097,
        pale,
        Math.min(0.648, (R - L) * 0.782),
        0.006,
      )
      f.flat(L + 0.077, L + 0.254, b + 0.581, b + 0.783, V + 0.044, 0xf2ebe0)
    }
  }
  f.lip(a - 0.073, e + 0.073, b + 0.036, v - 0.237, v + 0.369, 0x9d9a94)
  const grade = f.ground((a + e) * 0.5, v + 0.741)
  f.flat(a - 0.071, e + 0.071, Math.min(grade - 0.098, b - 0.021), b + 0.031, v + 0.365, 0x777771)
  // A continuous bevelled forecourt ramp meets the terrain at both corners.
  if (b - grade > 0.043) {
    const d = Math.min(1.886, (b - grade) * 7.951 + 0.297),
      V = v + d
    const c = a - 0.071,
      C = e + 0.071,
      y = b + 0.033
    const left = f.ground(c, V) - 0.018,
      right = f.ground(C, V) - 0.018
    const q = [f.p(c, y, v + 0.361), f.p(C, y, v + 0.361), f.p(C, right, V), f.p(c, left, V)]
    f.g.quad(...q, 53, 0xa9a798, (e - a) * 0.289, d * 0.37)
    for (let j of [0, 1]) {
      let u = j === 0 ? c : C,
        t = j === 0 ? left : right
      f.g.quad(q[j], q[3 - j], f.p(u, t - 0.27, V), f.p(u, grade - 0.31, v + 0.361), 19, 0x88877b)
      if (f.detail) {
        let r = j === 0 ? u + 0.127 : u - 0.127
        f.lip(r - 0.057, r + 0.057, y + 0.005, v + 0.362, V, 0x87857c, t + 0.006)
      }
    }
  }
  if (!f.detail) return
  for (let u = a + 0.027; u < e; u += 0.067) f.lip(u, u + 0.032, b + 0.043, v - 0.012, v + 0.351, 0x777e7a)
}
// Recessed envelope with free-standing sliding doors. No solid wall
// remains across these openings. Covers start above the transom.
export function displayFront(f, a, e, b, h, v, mode, door = Infinity, options = {}) {
  const m = options.metal || iron
  const w = options.width || 3.012
  const H = Math.min(b + 2.626, h - 0.143)
  const solid = mode === 'closed' || mode === 'grey' || mode === 'future'
  const active = !solid && f.detail && f.g.panes
  if (active) {
    const first = f.g.count
    interior(f, a, e, b, h, v, mode, door, w, options)
    lightInterior(f, first)
  }
  const left = door - w * 0.5,
    right = door + w * 0.5
  const widths = []
  function divide(l, r) {
    const count = Math.max(1, Math.round((r - l) / (options.pitch || 1.757)))
    for (let j = 0; j < count; j++) widths.push([l + ((r - l) * j) / count, l + ((r - l) * (j + 1)) / count, false])
  }
  if (left > a + 0.27 && right < e - 0.27) {
    divide(a, left)
    widths.push([left, right, true])
    divide(right, e)
  } else divide(a, e)
  f.fill(a, e, -1.34, b + 0.047, 0x767671, 53, v)
  f.course(a, e, b + 0.026, b + 0.121, v - 0.038, v + 0.097, m)
  f.course(a, e, h - 0.079, h + 0.024, v - 0.072, v + 0.063, m)
  let j = 0
  for (let [l, r, front] of widths) {
    const u = l + 0.039,
      U = r - 0.039
    f.rail(l - 0.037, l + 0.038, b, h, v - 0.098, v + 0.054, m)
    if (front) entry(f, l, r, b, H, v, m, mode, active)
    else {
      f.pane(u, U, b + 0.117, H - 0.028, v, 0x708287, active)
      if (f.detail) {
        if (mode === 'closed' || mode === 'future') {
          f.flat(u, U, b + 0.127, H - 0.04, v + 0.009, mode === 'future' ? 0x55595a : 0x636564)
          for (let z = b + 0.157; z < H - 0.057; z += 0.129) f.flat(u, U, z, z + 0.016, v + 0.013, 0x525454)
        } else if (mode !== 'grey') logoBand(f, u, U, b + (mode === 'action' ? 0.71 : 0.941), v + 0.026, mode, j)
      }
    }
    if (h - H > 0.125) {
      f.pane(u, U, H + 0.021, h - 0.077, v, 0x6c8088, active)
      f.course(l, r, H - 0.043, H + 0.028, v - 0.079, v + 0.073, m)
    }
    j++
  }
  f.rail(e - 0.04, e + 0.04, b, h, v - 0.094, v + 0.058, m)
}

// Preserve the colour and modelling of objects inside the illuminated room.
// Top faces catch more light from the ceiling than edges and verticals.
function lightInterior(f, first) {
  const { xyz: p, ink, idx } = f.g.buffer
  for (let j = first; j < f.g.count; j += 3) {
    if (idx[j] !== 19) continue
    let ia = j * 5
    const x = p[ia + 5] - p[ia],
      z = p[ia + 7] - p[ia + 2],
      y = p[ia + 6] - p[ia + 1]
    const u = p[ia + 10] - p[ia],
      v = p[ia + 12] - p[ia + 2],
      h = p[ia + 11] - p[ia + 1]
    const nx = y * v - z * h,
      ny = z * u - x * v,
      nz = x * h - y * u
    const l = Math.max(0.0000001, Math.hypot(nx, ny, nz))
    const bright = 0.141 + 0.158 * Math.abs(ny / l) + 0.071 * Math.abs((nx * f.uz - nz * f.ux) / l)
    for (let i = j; i < j + 3; i++) {
      idx[i] = -20
      ink[i * 3] *= bright
      ink[i * 3 + 1] *= bright * 0.942
      ink[i * 3 + 2] *= bright * 0.847
    }
  }
}
