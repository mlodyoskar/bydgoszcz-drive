import { frame, lay } from './masonry.js'
import { lettering } from './villaText.js'
import { bush } from './wood.js'
import { TAU, rng } from './util.js'
import { votives } from './fordonValleyGate.js'

// The trail climbs from the forest towards XII, the larger stone wall,
// then turns back towards the overlook. Individual stops are approximate.
const stops = [
  ['I', 9012.396, -3412.105, -0.936],
  ['II', 9032.832, -3522.7, 1.159],
  ['III', 9045.523, -3575.767, -0.44],
  ['IV', 9087.534, -3630.591, 1.467],
  ['V', 9177.408, -3717.443, 1.998],
  ['VI', 9265.732, -3821.946, 0.005],
  ['VII', 9299.992, -3851.328, -0.071],
  ['VIII', 9327.834, -3888.944, 0.928],
  ['IX', 9340.687, -3971.125, 2.529],
  ['X', 9384.778, -3916.182, 1.901],
  ['XI', 9341.004, -3782.869, 2.767],
  ['XIII', 9294.13, -3744.143, 4.894],
  ['XIV', 9259.974, -3711.996, 4.771],
]
const X = 9224.113,
  Z = -3773.46,
  a = 0.061
const bronze = 0x5b4633,
  slate = 0x353330,
  pale = 0xd7d5c7,
  gray = 0xa7a699
function visit(d, x, z) {
  const c = d.at(x, z)
  c.fordon = (c.fordon || 0) | 32
  return c
}
export function attachTrail(d) {
  for (const stop of stops) {
    const [, x, z] = stop,
      c = visit(d, x, z)
    ;(c.stations ??= []).push(stop)
    d.obstacle({ x, z, r: 0.218, kind: 'krzyż' })
  }
  visit(d, X, Z).cairn = true
  d.obstacle({ x: X, z: Z, r: 1.021, kind: 'pomnik' })
}
function station(g, d, near, f, stop) {
  const [id, x, z, a] = stop,
    F = frame(g, x, z, a)
  g.base = d.drawY(x, z)
  const silver = 0xbfcbcc,
    dark = 0x838989
  F.box(0, -0.344, 0, 1.243, 0.448, 0.91, gray, 53)
  F.box(0, 0.097, 0, 1.288, 0.057, 0.943, pale, 53)
  F.box(0, 0.152, 0, 0.341, 2.014, 0.193, dark)
  F.box(0, 1.459, 0, 1.185, 0.275, 0.208, dark)
  F.panel(0, 0.162, 0.102, 0.32, 1.993, silver)
  F.panel(0, 1.468, 0.108, 1.161, 0.254, silver)
  if (!near) return
  const accents = [
    [0.021, 0.441, 0.16],
    [-0.039, 0.773, 0.16],
    [0.029, 1.164, 0.242],
    [-0.39, 1.632, 0.119],
    [0.436, 1.614, 0.165],
    [-0.024, 1.891, 0.126],
    [0.038, 2.154, 0.121],
  ]
  for (let [u, h, w] of accents) {
    const c = w > 0.21 ? bronze : 0xe9e9dc
    for (let side of [-1, 1]) {
      const k = side * 0.128
      F.box(u, h - w * 0.5, k, w * 0.308, w, 0.065, c)
      F.box(u, h - w * 0.161, k, w, w * 0.319, 0.061, c)
    }
  }
  const B = F.compose(0.542, 0.38, -0.351)
  B.box(0, 0.079, 0, 0.287, 0.449, 0.253, gray, 53)
  B.box(0, 0.511, 0, 0.526, 0.058, 0.372, bronze)
  B.box(0, 0.558, 0, 0.478, 0.02, 0.329, 0xab8b55)
  for (let s of [-1, 1]) {
    const R = B.compose(0.118 * s, 0)
    R.poly(
      [
        [-0.123, 0.615, -0.155],
        [0.123, 0.615, -0.155],
        [0.123, 0.578, 0.162],
        [-0.123, 0.578, 0.162],
      ],
      0xad8c5c,
    )
  }
  lettering(g, F, id, 0, 1.502, 0.148, 0.176, slate, 0.019, bronze, 19, Math.min(0.687, 0.077 * id.length + 0.047))
  votives(g, F, -0.173, 0.154, 0.167, 3, 0.416)
  for (let k = 0; k < 8; k++) {
    const [u, , v] = F.P(-0.981 + k * 0.241, 0, -0.478)
    bush(
      f,
      u,
      d.drawY(u, v) - 0.04,
      v,
      0.738,
      0.287 + (k % 4) * 0.078,
      k % 3 ? 5 : 7,
      k % 2 ? 0xf9dacb : 0xf9c2aa,
      k,
    )
  }
}
function boulder(g, F, near) {
  const rnd = rng(3116),
    n = near ? 47 : 14
  const colors = [0xdbc69e, 0xd8c49b, 0xd6c495, 0xe9d5a4, 0xdcc999, 0xc9ac83]
  const C = () => colors[Math.floor(rnd() * colors.length)]
  const facet = (p, q, r) => {
    if (!near) {
      g.tri(p, q, r, -37, C())
      return
    }
    const m = p.map((v, i) => (v + q[i] + r[i]) / 3 + (rnd() - 0.5) * (i === 1 ? 0.027 : 0.05))
    g.tri(p, q, m, -37, C())
    g.tri(q, r, m, -37, C())
    g.tri(r, p, m, -37, C())
  }
  let previous = []
  for (let [y, r, x] of [
    [0.348, 0.934, 0.03],
    [0.731, 0.994, -0.007],
    [0.947, 0.897, -0.013],
    [1.194, 0.953, 0.012],
    [1.423, 0.902, 0.045],
    [1.691, 0.841, 0.021],
    [1.883, 0.836, -0.041],
    [2.127, 0.737, -0.013],
    [2.284, 0.437, 0.028],
    [2.354, 0.162, 0.079],
    [2.364, 0, 0.097],
  ]) {
    const row = Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.363 * rnd()) * TAU) / n
      const z = Math.cos(a) * r * (0.555 + rnd() * 0.105)
      return F.P(Math.sin(a) * r * (0.973 + 0.118 * rnd()) + x, y + (rnd() - 0.5) * 0.136, z)
    })
    if (previous.length)
      for (let i = 0, j = n - 1; i < n; j = i++) {
        facet(previous[i], previous[j], row[i])
        facet(previous[j], row[j], row[i])
      }
    previous = row
  }
  F.relief(
    [
      [-0.615, 1.59],
      [-0.488, 1.431],
      [0.48, 1.443],
      [0.574, 1.577],
      [0.528, 1.878],
      [0.41, 2.042],
      [-0.38, 2.057],
      [-0.416, 1.92],
      [-0.573, 1.811],
    ],
    0.194,
    0.619,
    0x302d28,
    19,
    0x433e37,
  )
  if (near) {
    const text = (s, y, w) => lettering(g, F, s, 0, y, 0.625, 0.051, 0xcea979, 0.009, bronze, 19, w)
    text('MIEJSCE MASOWYCH', 1.978, 0.705)
    text('STRACEŃ POLAKÓW', 1.894, 0.766)
    text('POMORDOWANYCH', 1.812, 0.798)
    text('PRZEZ FASZYSTÓW HITLEROWSKICH', 1.731, 0.943)
    const Q = F.compose(-0.116, 0)
    lettering(g, Q, 'W ROKU', 0, 1.643, 0.625, 0.052, 0xcea979, 0.009, bronze, 19, 0.239)
    const one = [
      [0.09, 0.779],
      [0.438, 1],
      [0.438, 0],
    ]
    const three = [
      [0.03, 0.86],
      [0.218, 0.979],
      [0.496, 0.94],
      [0.593, 0.804],
      [0.507, 0.586],
      [0.234, 0.526],
      [0.487, 0.479],
      [0.61, 0.289],
      [0.566, 0.123],
      [0.388, 0.045],
      [0.104, 0.097],
      [0.031, 0.197],
    ]
    const nine = [
      [0.046, 0.102],
      [0.26, 0.048],
      [0.483, 0.083],
      [0.606, 0.306],
      [0.61, 0.749],
      [0.523, 0.929],
      [0.316, 0.979],
      [0.111, 0.911],
      [0.026, 0.755],
      [0.075, 0.528],
      [0.256, 0.437],
      [0.476, 0.481],
      [0.586, 0.597],
    ]
    for (const [j, glyph] of [one, nine, three, nine].entries())
      for (let i = 1; i < glyph.length; i++) {
        const point = ([x, y]) => [0.049 + j * 0.054 + x * 0.057, 1.643 + y * 0.052, 0.632]
        F.tube(point(glyph[i - 1]), point(glyph[i]), 0.0041, 0xcea979, 4)
      }
    text('CZEŚĆ ICH PAMIĘCI', 1.537, 0.786)
    for (let k of [-1, 1]) {
      F.box(k * 0.344, 1.64, 0.631, 0.014, 0.078, 0.031, 0xc7ae8c)
      F.box(k * 0.344, 1.684, 0.631, 0.068, 0.011, 0.029, 0xc7ae8c)
    }
  }
}
function marker(g, d, near, f) {
  const F = frame(g, X, Z, a)
  g.base = d.drawY(X, Z)
  for (let i = 0; i < 3; i++) {
    const w = 2.723 - 0.148 * i,
      h = 0.141 * i
    F.box(0, h - 0.172, 0.548 - 0.137 * i, w, 0.258, 2.668 - 0.357 * i, 0x918b77, 53)
    F.box(0, h + 0.081, 0.548 - 0.137 * i, w + 0.023, 0.058, 2.693 - 0.357 * i, 0xb7af97, 53)
  }
  boulder(g, F, near)
  if (!near) return
  const R = F.compose(-0.269, 0.798)
  R.box(0, 0.423, 0, 0.135, 0.039, 0.127, bronze)
  R.box(0, 0.457, 0, 0.033, 0.357, 0.037, bronze)
  R.box(0, 0.703, 0, 0.176, 0.026, 0.057, bronze)
  votives(g, F, -0.554, 0.282, 1.338, 4, 0.671)
  const [u, , v] = F.P(0.643, 0, 0.822)
  bush(f, u, g.base + 0.399, v, 0.818, 0.576, 5, 0xf6e294, 31)
  bush(f, u + 0.111, g.base + 0.41, v, 0.601, 0.449, 7, 0xf7bca9, 11)
  for (let side of [-1, 1]) {
    const rnd = rng(side + 994)
    for (let i = 0; i < 31; i++) {
      const [x, , z] = F.P(side < 0 ? -1.971 - rnd() * 4.417 : 1.53 + rnd() * 3.811, 0, -1.03 - rnd() * 10.673)
      bush(
        f,
        x,
        d.drawY(x, z) - 0.051,
        z,
        1.576 + 1.068 * rnd(),
        0.671 + rnd() * 0.851,
        i % 2 ? 4 : 6,
        i % 2 ? 0x9cae76 : 0xc9c587,
        i,
      )
    }
  }
  const [x, , z] = F.P(-0.033, 0, 1.46),
    [x2, , z2] = F.P(-0.082, 0, 6.11)
  lay(g, d, x, z, x2, z2, 2.617, 0.058, 49, 0xe3d3b9, 3.8)
}
export function trail(g, d, cell, near, f) {
  if (cell.cairn) marker(g, d, near, f)
  for (let stop of cell.stations || []) station(g, d, near, f, stop)
}
