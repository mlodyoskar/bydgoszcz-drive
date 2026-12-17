import { lerp } from './util.js'
import { shade, edge } from './fordonMetal.js'

// The fences continue onto the embankments. The maintenance path ends
// at a locked gate outside each abutment, behind the inner handrail.
function margins(s, dir) {
  const west = dir < 0
  const cap = west ? 7.12 : 4.29
  const end = west ? 0 : s.len
  const gate = west ? -8.52 : -8.626
  const pole = west ? -10.421 : -10.573
  const laneEnd = west ? 52.83 : 53.16
  const points = [
    ['centre', -3.615, 0, -3.69, 5.021],
    ['centre', -3.69, 5.021, west ? -3.608 : -3.849, laneEnd],
    ['public', 5.906, 0, west ? 6.123 : 6.44, cap],
    ['highway', west ? 6.123 : 6.44, cap, west ? 6.637 : 6.552, west ? 13.14 : 32.327],
    ['service', -10.536, 0, pole, cap],
    ['service', -9.207, 0, gate, cap],
    ['gate', pole, cap, gate, cap],
  ]
  return points.map(([zone, u, v, U, V]) => ({ zone, u, v: end + v * dir, U, V: end + V * dir }))
}
export function approachWalls(d, s, F) {
  for (let dir of [-1, 1])
    for (let a of margins(s, dir)) {
      const [x, , z] = F.P(a.u, 0, a.v),
        [X, , Z] = F.P(a.U, 0, a.V)
      const base = (x, z, v) => (v === 0 ? s.Y : v === s.len ? s.y : d.ground(x, z))
      d.obstacle({
        x,
        z,
        X,
        Z,
        kind: 'bariera',
        r: a.zone === 'highway' ? 0.151 : 0.063,
        get y() {
          return base(x, z, a.v)
        },
        get Y() {
          return base(X, Z, a.V)
        },
      })
    }
}

function highway(M, t, P) {
  const { g, F, near } = M
  const length = Math.hypot(t.U - t.u, t.V - t.v)
  const sections = Math.max(2, Math.round(length / 2))
  const ink = 0x9a9c97
  for (let k = 0; k < sections; k++) {
    const l = k / sections,
      r = (k + 1) / sections
    const p = (u, y, v) => P(v, y * (k === sections - 1 && v === r ? 0.661 : 1), u)
    for (let [x, y, X, Y, m] of [
      [0, 0.468, -0.082, 0.534, 0xb6b8b2],
      [-0.082, 0.534, 0, 0.618, 0x848582],
      [0, 0.618, -0.082, 0.706, ink],
      [-0.082, 0.706, 0, 0.788, 0xcac9c3],
    ]) {
      g.quad(p(x, y, l), p(X, Y, l), p(X, Y, r), p(x, y, r), 19, m)
    }
    if (near) {
      const c = p(0.043, 0, l)
      g.block(c[0], c[1] - 0.12, c[2], 0.099, 0.944, 0.098, 0x8c9492, 19, F.a)
    }
  }
}
function gate(M, t, P) {
  const { F, near } = M
  const A = P(0, 0),
    B = P(1, 0)
  const base = Math.min(A[1], B[1])
  const length = t.U - t.u
  for (let x of [t.u, t.U]) F.box(x, base - 0.149, t.v, 0.068, 1.687, 0.064, shade)
  for (let y of [0.137, 1.444]) F.box((t.U + t.u) * 0.5, base + y, t.v, length, 0.076, 0.065, shade)
  if (!near) return
  const n = Math.round(length / 0.137)
  for (let j = 1; j < n; j++) F.box(lerp(t.u, t.U, j / n), base + 0.181, t.v, 0.028, 1.286, 0.028, 0x606a65)
  F.box(t.U - 0.137, base + 0.892, t.v, 0.236, 0.178, 0.085, 0x767b78)
  F.box(t.U - 0.134, base + 0.973, t.v, 0.187, 0.041, 0.134, 0x474942)
}
function fence(M, t, P) {
  const { F, g, near } = M
  const a = t.zone === 'centre'
  const l = Math.hypot(t.U - t.u, t.V - t.v)
  const h = a ? 1.189 : 1.254
  const cap = a ? 0x5e715e : 0x487a70,
    ink = a ? 0xa4894c : 0xd39b39
  const n = Math.ceil(l / 2.422)
  for (let j = 0; j < n; j++) {
    const p = j / n,
      q = (j + 1) / n
    const top = (c, y, d = 0) => P(c, y, d)
    const strip = (y, Y, m) => g.quad(top(p, y), top(p, Y), top(q, Y), top(q, y), 19, m)
    strip(0.124, 0.172, ink)
    strip(h - 0.033, h + 0.047, cap)
    g.quad(
      top(p, h + 0.047, -0.053),
      top(p, h + 0.047, 0.053),
      top(q, h + 0.047, 0.053),
      top(q, h + 0.047, -0.053),
      19,
      cap,
    )
    if (a) strip(0.317, 0.349, ink)
    const b = P(p, 0)
    g.block(b[0], b[1] - 0.127, b[2], 0.067, h + 0.124, 0.067, ink, 19, F.a)
    const slots = Math.max(4, Math.round(l / n / (near ? 0.149 : 0.39)))
    for (let k = 1; k < slots; k++) {
      const c = lerp(p, q, k / slots),
        w = (near ? 0.011 : 0.031) / l
      g.quad(
        top(c - w, 0.141, -0.013),
        top(c + w, 0.141, 0.013),
        top(c + w, h, 0.013),
        top(c - w, h, -0.013),
        19,
        k % 3 ? ink : 0xa27b3e,
      )
      if (near)
        g.quad(
          top(c + w, 0.141, -0.013),
          top(c - w, 0.141, 0.013),
          top(c - w, h, 0.013),
          top(c + w, h, -0.013),
          19,
          ink,
        )
    }
  }
}
export function approachRails(M, dir) {
  const { P, d, s } = M
  const edgeV = dir < 0 ? 0 : s.len
  for (let t of margins(s, dir)) {
    const y0 = t.zone === 'centre' ? 0.158 : t.zone === 'public' ? 0.218 : 0.202
    const points = (p, h, x = 0) => {
      const u = lerp(t.u, t.U, p) + x,
        v = lerp(t.v, t.V, p)
      const [X, , Z] = P(u, 0, v)
      const level = d.drawY(X, Z) - d.deckY(s, X, Z)
      const transition = Math.min(1, Math.abs(v - edgeV) / (dir < 0 ? 7.15 : 4.71))
      const y = lerp(y0, level + (t.zone === 'highway' ? 0.016 : 0.068), transition)
      return [X, y + h, Z]
    }
    if (t.zone === 'gate') gate(M, t, points)
    else if (t.zone === 'highway') highway(M, t, points)
    else fence(M, t, points)
    if (t.zone === 'centre' && Math.abs(t.V - edgeV) > 17) {
      const p = points(1, 0)
      M.g.block(p[0], p[1] - 0.062, p[2], 0.093, 1.29, 0.096, edge, 19, M.F.a)
    }
  }
}
