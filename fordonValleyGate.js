import { frame, lay } from './masonry.js'
import { lettering } from './villaText.js'
import { rng, hash } from './util.js'
import { bush } from './wood.js'

const ivory = 0xf5f3ed,
  nickel = 0xb8c1be,
  ash = 0xc6c5bd,
  iron = 0x343633,
  flame = 0x965566
export const gate = (g) => frame(g, 9016.209, -3460.23, 0.073)
const a = 2.93,
  b = 3.831,
  w = 9.594
export const walls = [
  [-a - b, -a],
  [a, a + w],
]

export function votives(g, F, x, y, z, n, span) {
  const rnd = rng(hash(x * 100, z * 100))
  const glass = [0x8e3839, 0x732f34, 0xbcaa8d, 0xc0ad99, 0x8c9191, 0x6a6068, 0x7d8980]
  for (let j = 0; j < n; j++) {
    const u = x + span * ((j + 0.8 * rnd() + 0.08) / n - 0.5)
    const v = z + 0.228 * rnd(),
      r = 0.043 + 0.033 * rnd(),
      h = 0.096 + 0.098 * rnd()
    F.pole(u, y, v, 0.027, r * 1.13, r * 0.98, iron, 6)
    F.pole(u, y + 0.023, v, h, r * 0.89, r * 1.01, glass[Math.floor(rnd() * glass.length)], 7)
    F.pole(u, y + h + 0.021, v, 0.042, r * 1.16, r * 0.55, 0x867354, 7)
    if (j % 3 !== 1) F.pole(u, y + h * 0.37, v + r * 0.637, 0.049, r * 0.5, r * 0.31, 0xc68432, 5, -19)
  }
}
function swords(g, F, near) {
  const k = 0x202527,
    silver = 0xd6d9d5
  F.relief(
    [
      [-0.819, 0.145],
      [1.257, 0.145],
      [0.315, 4.585],
      [-0.819, 4.585],
    ],
    0.314,
    0.392,
    k,
    19,
    iron,
  )
  for (let x of [-0.528, -0.073]) {
    const R = F.compose(x, 0.413)
    R.relief(
      [
        [-0.055, 3.98],
        [-0.045, 2.1],
        [0, 2.026],
        [0.061, 2.1],
        [0.063, 3.98],
      ],
      0,
      0.112,
      silver,
      19,
      nickel,
    )
    R.box(0.029, 2.103, 0.116, 0.024, 1.816, 0.019, 0xabb7b5)
    R.relief(
      [
        [-0.202, 3.886],
        [0, 3.962],
        [0.211, 3.886],
        [0.188, 4.074],
        [-0.21, 4.074],
      ],
      0.014,
      0.147,
      nickel,
      19,
      0x869295,
    )
    R.pole(0, 4.034, 0.096, 0.313, 0.056, 0.042, 0x92a19c, 8)
    R.pole(0, 4.343, 0.096, 0.088, 0.08, 0.063, silver, 8)
  }
  const bowl = (x, y, z, r, R, h, color) => F.pole(x, y, z, h, r, R, color, near ? 18 : 9)
  bowl(0.115, 0.576, 0.397, 0.247, 0.594, 0.149, 0x8d8982)
  bowl(0.115, 0.725, 0.397, 0.594, 0.779, 0.239, ash)
  bowl(0.115, 0.957, 0.397, 0.786, 0.797, 0.066, nickel)
  bowl(0.115, 1.023, 0.397, 0.777, 0.713, 0.034, 0x554847)
  const leaves = [
    [0.214, 1.927, 0.474, -0.535],
    [0.359, 1.735, 0.605, -0.313],
    [0.845, 1.75, 0.489, -0.19],
    [1.046, 1.671, 0.57, 0.07],
    [1.245, 1.446, 0.486, 0.297],
  ]
  for (let [x, y, z, u] of leaves) {
    const A = F.P(u, 1.032, z),
      B = F.P(u + 0.447, 1.045, z + 0.054)
    const C = F.P(x, y, z + 0.124),
      D = F.P((u + x) * 0.5 - 0.029, (1 + y) * 0.5 + 0.09, z + 0.194)
    const E = F.P((u + x) * 0.5 + 0.237, (1 + y) * 0.5 - 0.034, z + 0.232)
    g.tri(A, B, E, 19, 0xa55d6f)
    g.tri(E, A, D, 19, 0xb67c8b)
    g.tri(D, E, C, 19, 0xb8768e)
    g.tri(B, E, C, 19, flame)
    g.tri(A, C, D, 19, flame)
    g.tri(A, B, C, 19, 0x834951)
  }
}
function plaques(g, F, near) {
  const pale = 0xfffdf7,
    side = 0xa9aaa6,
    shaded = 0x8b8b83
  const R = F.compose(-3.773, 0.394)
  for (let i = 0; i < 2; i++)
    R.box(0, 3.37 - (i ? 0.625 : 0.211), 0, i ? 0.448 : 1.291, i ? 1.26 : 0.434, 0.145, pale, -37)
  for (let k = 0; k < 6; k++) {
    const x = 0.385 * Math.cos(k * 2.35),
      y = 3.38 + 0.456 * Math.sin(k * 2.35)
    R.box(x, y, 0.082, 0.141, 0.143, 0.081, ivory, -37, k * 0.536)
  }
  const inscribe = (s, x, y, h, c, d, span) => lettering(g, F, s, x, y, 0.341, h, c, d, side, 19, span)
  inscribe('DOLINA ŚMIERCI', 0.682, 3.049, 0.541, pale, 0.178, 7.448)
  if (!near) return
  inscribe('GOLGOTA', 1.066, 1.941, 0.16, shaded, 0.033, 1.827)
  inscribe('BYDGOSKA', 3.399, 1.941, 0.16, shaded, 0.033, 1.979)
  for (let j = 0; j < 4; j++) {
    const x = -3.616 + j * 0.839
    F.box(x, 1.409, 0.35, 0.79, 1.164, 0.071, side)
    F.box(x, 1.433, 0.403, 0.748, 1.115, 0.037, 0x978d7b, -37)
    for (let y of [1.507, 2.493]) F.box(x, y, 0.423, 0.542, 0.007, 0.006, 0xbfb8a2)
    for (const s of [-1, 1]) for (const y of [1.507, 2.493]) F.disk(x + s * 0.314, y, 0.427, 0.0129, shaded, 6)
  }
}
export function gateway(g, d, near, f) {
  const F = gate(g)
  g.base = 58.765
  for (let [l, r] of walls) {
    const w = r - l,
      x = (r + l) / 2
    F.box(x, -0.426, 0, w, 0.496, 0.742, 0x89857d, 53)
    F.box(x, -0.317, 0, w, 4.923, 0.673, 0xf5f3f1, -37)
    F.box(x, 4.53, 0, w + 0.142, 0.083, 0.792, 0x888780, 19)
    F.box(x, 4.613, 0, w + 0.194, 0.114, 0.85, 0xc2c3c0, 53)
    F.box(x, 4.719, 0, w + 0.231, 0.029, 0.872, 0x96988f, 19)
    F.box(x, -0.25, 0.567, w, 0.329, 0.495, 0xc9c7bc, 53)
    if (near) votives(g, F, x, 0.079, 0.436, w < 4 ? 12 : 44, w - 0.19)
  }
  swords(g, F.compose(-a - b * 0.5, 0), near)
  plaques(g, F.compose(a + w * 0.5, 0), near)
  for (const s of [-1, 1]) {
    const W = s < 0 ? 4.649 : 9.78
    const x = s * (2.793 + W / 2)
    const [u, , v] = F.P(x, 0, -0.441),
      [U, , V] = F.P(x, 0, 10.411)
    lay(g, d, u, v, U, V, W, 0.084, 49, 0xebe2d3, 4.7, near ? 0.811 : 1.27)
    for (let n of [-1, 1]) {
      const [q, , t] = F.P(x + n * (W * 0.5 - 0.091), 0, 0),
        [Q, , T] = F.P(x + n * (W * 0.5 - 0.091), 0, 10.405)
      lay(g, d, q, t, Q, T, 0.208, 0.113, 53, 0xd3cfc5, 2.57)
    }
  }
  if (!near) return
  const rand = rng(7742)
  for (let j = 0; j < 105; j++) {
    const side = j % 2 ? 1 : -1,
      z = 11.46 - rand() * 49.81,
      x = side * (4.671 + rand() * 12.7)
    if (z > -0.45 && x > 0 && x < 13.05) continue
    if (z < -21 && x > 0) continue
    const [u, , v] = F.P(x, 0, z)
    bush(
      f,
      u,
      d.drawY(u, v) - 0.071,
      v,
      1.1 + rand() * 3.373,
      0.478 + rand() * 1.34,
      j % 2 ? 4 : 6,
      j % 3 ? 0xb7bd8e : 0xd9c38b,
      j,
    )
  }
}
