import { Front, theme, darken } from './fenestraForm.js'
import { glass } from './fenestraWindows.js'
import { entrance, address } from './fenestraEntries.js'
import { display } from './fenestraDisplays.js'
import { casing, crown } from './classic.js'
import { lerp } from './util.js'

export const cream = 0xfff9ed,
  limestone = 0xe0d4bd,
  iron = 0x323535,
  tile = 0xedbfb0,
  warm = 0x624437
const steel = 0x6a6862,
  clay = 0x935039
export function joinery(g, d, b, F, w, h, near, m, k = -37, frame = cream) {
  const [x, , z] = F.P(0, 0),
    [X, , Z] = F.P(w, 0)
  const skin = {
    ...theme(b),
    old: true,
    home: false,
    publicHall: false,
    office: false,
    slab: false,
    wall: m,
    blank: k,
    sash: cream,
    frame,
    depth: 0.169,
    door: 0x673f2e,
    stone: k === -31 ? 0x985e51 : darken(m, 0.864),
    lining: darken(m, 0.73),
    shade: darken(m, 0.58),
    line: limestone,
    style: 1,
  }
  const f = new Front(g, d, b, skin, x, z, X, Z, w, h, near)
  f.houseNumber = skin.number
  skin.number = 0
  f.front = true
  f.F = F
  f.grade = Math.max(0, f.ground(0) + 0.032)
  return f
}
export function number(f, x, y) {
  const start = f.l * 0.5
  const [u, , v] = f.F.P(-start, 0)
  const p = Object.create(f)
  p.x = u
  p.z = v
  p.road = { name: 'Rynek' }
  p.s = { ...f.s, number: f.houseNumber }
  address(p, x + start, y, 0.108, 0.41)
}
export function band(f, y, h = 0.107, v = 0.161, c = cream, step = true) {
  const a = -f.l * 0.5 - 0.062,
    e = -a
  f.course(a, e, y, y + h, -0.036, v, c)
  if (f.detail && step) {
    f.course(a - 0.046, e + 0.046, y + h - 0.036, y + h + 0.036, -0.018, v + 0.052, c)
    f.course(a + 0.05, e - 0.05, y - 0.061, y, 0.0, v * 0.59, limestone)
  }
}
export function blocks(f, x, y, Y, w, spacing, m = cream) {
  const n = Math.max(1, Math.floor((Y - y) / spacing))
  if (!f.detail) {
    f.flat(x - w * 0.5, x + w * 0.5, y, Y, 0.045, m)
    return
  }
  for (let i = 0; i < n; i++) {
    const b = lerp(y, Y, i / n),
      t = lerp(y, Y, (i + 1) / n)
    f.block(x - w * 0.5, x + w * 0.5, b + 0.014, t - 0.012, 0, 0.087, m)
  }
}
export function downpipe(f, x) {
  if (!f.detail) return
  const F = f.F
  const y = f.h - 0.22
  F.pole(x, 0.276, 0.127, y - 0.465, 0.067, 0.062, steel, 7)
  for (let i = 0.592; i < y - 0.673; i += 2.418) F.pole(x, i, 0.127, 0.067, 0.087, 0.087, iron, 7)
  F.tube([x, y - 0.19, 0.127], [x, y + 0.17, 0.307], 0.062, steel)
  F.tube([x, 0.32, 0.127], [x, 0.183, 0.291], 0.071, steel)
}
function window(f, l, r, y, Y, o) {
  const w = r - l,
    h = Y - y,
    x = (l + r) * 0.5
  const m = o.frame || f.s.frame,
    trim = o.trim || cream,
    v = -0.187
  const { F } = f,
    arch = o.arch || 0
  if (!f.detail) {
    glass(f, l, r, y, Y, -0.016, 0)
    f.flat(x - 0.046, x + 0.046, y, Y, 0.014, m)
    f.flat(l, r, Y - 0.32 * h, Y - 0.32 * h + 0.078, 0.031, m)
    return
  }
  const cap = o.casing ?? 0.131
  const z = cap ? 0.063 : 0.009
  f.ring(l, r, y, Y, z, v + 0.031, 0.021, limestone, 0x816f61)
  f.ring(l + 0.021, r - 0.021, y + 0.021, Y - 0.021, v + 0.036, v, 0.066, m, darken(m, 0.57))
  const a = l + 0.083,
    e = r - 0.083,
    b = y + 0.083,
    t = Y - 0.083
  const transom = Y - h * (o.div || 0.271)
  glass(f, a, e, b, t, v, 0, o.tint || 0)
  const n = o.n || 2
  for (let j = 1; j < n; j++) {
    const u = lerp(a, e, j / n)
    f.rail(u - 0.035, u + 0.035, b, t, v, v + 0.031, m)
  }
  if (h > 1.131) f.course(a, e, transom - 0.047, transom + 0.041, v, v + 0.045, m, darken(m, 0.721))
  if (o.squares) {
    for (let i = 1; i < 6; i++)
      if (i !== 3) {
        const u = lerp(a, e, i / 6)
        f.flat(u - 0.013, u + 0.013, transom + 0.042, t, v + 0.046, m)
      }
    f.flat(a, e, (t + transom) * 0.5 - 0.016, (t + transom) * 0.5 + 0.017, v + 0.05, m)
  }
  if (arch) {
    // Segmental head, deep enough to expose the brick reveals.
    const path = crown(x, Y, w, arch, 10)
    const inner = crown(x, Y, w - 0.112, arch - 0.023, 10)
    F.poly(
      path.map(([u, t]) => [u, t, v]),
      0x415164,
      -22,
    )
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i]
      const [u, t] = p,
        [U, T] = q
      F.poly(
        [
          [u, t, z],
          [U, T, z],
          [U, Y + arch + 0.014, z],
          [u, Y + arch + 0.014, z],
        ],
        f.s.wall,
        f.s.blank,
        2.38,
      )
      F.poly(
        [
          [u, t, z],
          [U, T, z],
          [...inner[i], v],
          [...inner[i - 1], v],
        ],
        0xbaac94,
      )
    }
    f.flat(x - 0.043, x + 0.043, Y - 0.031, Y + arch - 0.008, v + 0.018, m)
  }
  if (cap) {
    casing(F, x, y, z + 0.004, w, h, arch, cap, trim, 10)
    for (let p of [l - 0.5 * cap, r + 0.5 * cap]) f.rail(p - 0.5 * cap, p + 0.5 * cap, y, Y, 0, z, trim)
  }
  if (!o.floor) {
    f.course(l - 0.183, r + 0.183, y - 0.095, y + 0.01, -0.065, 0.184, trim)
    f.lip(l - 0.184, r + 0.184, y + 0.01, -0.165, 0.194, 0xe2ddcf)
  }
  if (o.hood) {
    f.course(l - 0.211, r + 0.211, Y + 0.126, Y + 0.219, 0, 0.19, trim)
    f.course(l - 0.281, r + 0.281, Y + 0.214, Y + 0.298, 0, 0.261, cream)
    for (let p of [l + 0.091, r - 0.091]) {
      f.block(p - 0.079, p + 0.079, y - 0.259, y - 0.085, 0.013, 0.126, limestone)
      f.block(p - 0.128, p + 0.128, y - 0.154, y - 0.078, 0.0, 0.157, trim)
    }
  }
  if (o.crest) {
    f.block(x - 0.101, x + 0.101, Y + arch + 0.029, Y + arch + 0.273, 0, 0.157, limestone)
    F.disk(x, Y + arch + 0.134, 0.164, 0.073, cream, 8)
  }
  if (o.mesh) {
    const n = Math.round(w / 0.151)
    for (let i = 1; i < n; i++) {
      const u = lerp(l, r, i / n)
      f.flat(u - 0.014, u + 0.014, y, Y, -0.035, iron)
    }
    for (const a of [0.172, 0.55, 0.777]) f.flat(l, r, y + h * a, y + h * a + 0.025, -0.021, iron)
  }
}
function vitrine(f, l, r, y, Y, o) {
  const m = o.frame || warm,
    h = Y - y,
    w = r - l,
    v = -0.149
  const a = l + 0.091,
    e = r - 0.091,
    b = y + 0.074,
    t = Y - 0.074
  if (f.detail) {
    f.ring(l, r, y, Y, 0.0, v + 0.07, 0.016, limestone, steel)
    f.ring(l + 0.016, r - 0.016, y + 0.016, Y - 0.016, v + 0.061, v, 0.067, m, iron)
  }
  if (f.detail && f.g.panes) {
    const g = f.g.panes,
      base = g.base
    display(f, a, e, b, t, v, v - 1.42, o.shop)
    g.base = f.g.base
    g.quad(f.p(a, b, v), f.p(e, b, v), f.p(e, t, v), f.p(a, t, v), 19, 0x617b89)
    g.base = base
  } else glass(f, l, r, y, Y, -0.013, 1)
  if (!f.detail) return
  f.course(l - 0.044, r + 0.044, y - 0.089, y, -0.185, 0.127, limestone)
  f.course(a, e, t - 0.439, t - 0.381, v, v + 0.083, m, iron)
  const n = w > 3.64 ? 4 : w > 2.42 ? 3 : 2
  for (let i = 1; i < n; i++) {
    const u = lerp(a, e, i / n)
    f.rail(u - 0.039, u + 0.039, b, t, v, v + 0.067, m, iron)
  }
  if (o.sign) {
    const x = (l + r) * 0.5,
      q = Math.min(3.127, w + 0.1) * 0.495
    f.block(x - q, x + q, Y + 0.071, Y + 0.454, 0.0, 0.103, iron)
    f.flat(x - q + 0.037, x + q - 0.037, Y + 0.104, Y + 0.421, 0.113, 0xffffff, o.sign)
  }
  if (h > 2.54) f.flat(a, e, b + 0.726, b + 0.744, v + 0.013, 0xa88b5d)
}
// One list per storey, ordered left to right with actual offsets, head
// and sill heights. The infill is cut around every opening.
export function storey(f, y, Y, cuts, base = 0) {
  const half = f.l * 0.5
  for (let i = 0; i < cuts.length; i++) {
    const [x, w, b, t, o = {}] = cuts[i]
    const l = x - w * 0.5,
      r = x + w * 0.5
    const a = i === 0 ? -half : (l + cuts[i - 1][0] + cuts[i - 1][1] * 0.5) * 0.5
    const e = i === cuts.length - 1 ? half : (r + cuts[i + 1][0] - cuts[i + 1][1] * 0.5) * 0.5
    if (o.door) {
      entrance(f, a, e, y, Y, x)
      continue
    }
    f.bay(a, e, y, Y, l, r, b, t + (f.detail && o.arch ? o.arch : 0), o.color || f.s.wall)
    if (o.shop) vitrine(f, l, r, b, t, o)
    else window(f, l, r, b, t, o)
    if (base > y) {
      f.fill(a, l, y, base, 0xb7aea1, 53, 0.037)
      f.fill(r, e, y, base, 0xb7aea1, 53, 0.037)
      f.fill(l, r, y, Math.min(base, b - 0.071), 0xb7aea1, 53, 0.037)
    }
  }
}
export function balcony(f, x, y, w, depth = 1.062, wall = false) {
  const F = f.F
  const a = x - w * 0.5,
    e = x + w * 0.5
  F.box(x, y - 0.182, depth * 0.451, w + 0.076, 0.186, depth * 1.1, limestone)
  F.box(x, y - 0.134, depth * 0.48, w + 0.216, 0.075, depth * 1.11, cream)
  for (const p of [a + 0.253, e - 0.253])
    F.tube([p, y - 0.646, 0.056], [p, y - 0.129, depth * 0.784], 0.064, iron, 4)
  const H = y + 0.986
  F.box(x, H, depth, w + 0.086, 0.069, 0.083, iron)
  if (wall) {
    F.box(x, y, depth - 0.037, w, 0.952, 0.139, 0xe1d6c6, -37)
    for (const p of [a, e]) F.box(p, y, depth * 0.5, 0.123, 0.952, depth, limestone)
    return
  }
  for (const p of [a, e]) {
    F.box(p, H, depth * 0.5, 0.071, 0.066, depth, iron)
    for (let i = 0; i < 6; i++) F.box(p, y, (depth * (i + 1)) / 6, 0.037, 0.997, 0.042, iron)
  }
  const n = Math.round(w / 0.182)
  for (let j = 0; j <= n; j++) {
    const u = lerp(a, e, j / n)
    f.rail(u - 0.018, u + 0.018, y, H, depth - 0.028, depth + 0.019, iron)
    if (f.detail && j % 2 === 1 && j < n) {
      const path = [
        [u, y + 0.171],
        [u - 0.193, y + 0.476],
        [u, y + 0.851],
        [u + 0.193, y + 0.476],
        [u, y + 0.171],
      ]
      for (let i = 1; i < path.length; i++)
        F.tube([...path[i - 1], depth + 0.034], [...path[i], depth + 0.034], 0.014, iron, 4)
      F.disk(u, y + 0.466, depth + 0.053, 0.052, 0xb38b50, 7)
    }
  }
  for (const t of [0.093, 0.153, 0.862, 0.936])
    f.course(a, e, y + t, y + t + 0.023, depth - 0.015, depth + 0.046, iron)
}
export function roof(f, depth, profile, flat = 0) {
  const { F } = f,
    w = f.l * 0.5,
    h = f.h
  const r = w + 0.113
  for (let i = 1; i < profile.length; i++) {
    let [z, Y] = profile[i - 1],
      [Z, T] = profile[i]
    const sheet = flat === 1 || (flat === 2 && i > 1)
    const path = [
      [-r, Y, z],
      [r, Y, z],
      [r, T, Z],
      [-r, T, Z],
    ]
    F.poly(path, sheet ? 0x858580 : tile, sheet ? 53 : 54, sheet ? 4.387 : 3.74)
    F.tube([-r, Y, z], [r, Y, z], 0.081, i === 1 ? steel : sheet ? iron : clay, 5)
    for (let s of [-1, 1]) F.tube([s * r, Y, z], [s * r, T, Z], 0.091, sheet ? steel : clay, 5)
  }
  for (let s of [-1, 1]) {
    const X = w * s
    F.poly(
      [
        [X, h - 0.016, 0],
        ...profile.map(([v, Y]) => [X, Y, v]),
        [X, profile[profile.length - 1][1] - 0.016, -depth],
      ],
      f.s.wall,
      f.s.blank,
    )
  }
}
export function dormer(F, x, y, v, w, h, peak, m = cream, near = true, pitched = true, frame = cream) {
  const a = x - w * 0.5,
    e = x + w * 0.5,
    Y = y + h
  F.box(x, y, v - 1.46, w, h, 2.92, m, -37)
  F.panel(x, y + 0.143, v + 0.017, w * 0.654, h - 0.349, 0x495966, -21)
  F.box(x, y + 0.105, v + 0.033, w * 0.818, 0.09, 0.241, limestone)
  for (const u of [a + 0.157 * w, e - 0.157 * w]) F.box(u, y + 0.138, v + 0.044, 0.074, h - 0.27, 0.129, frame)
  F.box(x, Y - 0.227, v + 0.031, w * 0.75, 0.083, 0.167, frame)
  F.panel(x, y + 0.17, v + 0.064, 0.052, h - 0.371, frame)
  if (near) F.panel(x, Y - 0.581, v + 0.067, w * 0.664, 0.046, frame)
  if (pitched) {
    F.relief(
      [
        [a, Y],
        [e, Y],
        [x, Y + peak],
      ],
      v + 0.024,
      v - 0.121,
      m,
      -37,
    )
    F.pitch(x, v + 0.149, v - 3.104, w * 0.5 + 0.099, Y, peak + 0.077, tile, 54, 3.8, clay)
  } else F.box(x, Y, v - 1.456, w + 0.241, 0.114, 3.311, clay)
}
export function chimney(F, x, y, v, w = 0.653) {
  F.box(x, y - 1.269, v, w, 2.024, 0.557, 0xe2c3ad, -31)
  F.box(x, y + 0.67, v, w + 0.15, 0.154, 0.673, 0x8c7d6b)
  F.box(x, y + 0.819, v, w * 0.912, 0.035, 0.471, iron)
}
