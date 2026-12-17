import { frame, lay } from './masonry.js'
import { bush } from './wood.js'
import { rng } from './util.js'
import { votives } from './fordonValleyGate.js'

export const golgotha = (g) => frame(g, 9336.25, -3749.24, -0.508)
export const bend = (x) => -0.25 * x + 0.012 * x * x + 0.00143 * x * x * x - 0.25 - 0.06 * Math.min(0, x + 8) ** 2
const stone = [0xe9decd, 0xe3d7c7, 0xf0e3d3, 0xe6dbcc, 0xece3d6, 0xe5d9c8, 0xf4ead8]
const side = 0xae9e8d,
  shadow = 0x877b72,
  bronze = 0x4b4945
const sx = 0.238,
  sy = 0.26
const outline = [
  [-0.5, -1.5],
  [0.5, -1.5],
  [0.5, -0.5],
  [1.5, -0.5],
  [1.5, 0.5],
  [0.5, 0.5],
  [0.5, 1.5],
  [-0.5, 1.5],
  [-0.5, 0.5],
  [-1.5, 0.5],
  [-1.5, -0.5],
  [-0.5, -0.5],
]
const faces = [
  [0, 1, 6, 7],
  [2, 3, 4, 5],
  [8, 9, 10, 11],
]

// A Greek cross covers five cells. The congruence selects one centre
// in each five-cell repeat so successive rows lock into one another.
const blocks = []
const covered = new Set()
function key(s, i, j) {
  return (s + 1) * 32768 + i * 128 + j
}
for (let s of [-1, 1])
  for (let i = 0; i < 47; i++)
    for (let j = 0; j < 47; j++) {
      if ((i + 2 * j + s + 1) % 5 !== 0) continue
      const x = i / 47,
        y = j / 47
      const crown = 0.705 + x * 0.267 + 0.034 * Math.cos(12.54 * x + s * 1.1) + 0.016 * Math.sin(31 * x + s * 2.7)
      if (y >= crown || (i === 0 && j < 13) || (i > 44 && j > 11.75) || (s === -1 && i === 0 && j === 15)) continue
      for (let [a, b] of [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        covered.add(key(s, i + a, j + b))
      blocks.push([s, i, j])
    }
function wall(g, F, near) {
  const rnd = rng(621)
  // Tie the two face layers together below the irregular skyline.
  // This recessed plane also prevents sky from shining through joints.
  for (let s of [-1, 1])
    for (let i = 0; i < 46; i++) {
      let a = s * (i + 1.712) * sx,
        b = s * (i + 2.752) * sx
      const y = i === 0 ? 3.675 : 0.081
      let top = 46
      while (top > 0 && !covered.has(key(s, i, top))) top--
      const Y = (top + 1.728) * sy
      if (Y < y) continue
      g.quad(F.P(a, y, bend(a)), F.P(b, y, bend(b)), F.P(b, Y, bend(b)), F.P(a, Y, bend(a)), 19, 0x897d72)
    }
  for (let [s, i, j] of blocks) {
    const shift = 0.009 + rnd() * 0.023
    const x = s * (i + 2.301) * sx,
      y = (j + 1.448) * sy
    const dark = j >= 9 && j <= 13 && 0.214 > rnd() && i < 44
    const tint = dark ? 0x775e50 : stone[Math.floor(rnd() * stone.length)]
    const finish = j <= 2 ? 0xfffbef : tint
    const half = 0.323 + shift
    const P = (u, v, t) => {
      const a = x + u * sx,
        b = y + v * sy
      return F.P(a, b, bend(a) + t * (1 + 0.68 * Math.max(0, 1 - b * 0.93)))
    }
    const cap = (u, v, z) => P(u * 0.986, v * 0.987, z)
    const A = outline.map(([u, v]) => cap(u, v, half)),
      B = outline.map(([u, v]) => cap(u, v, -half))
    for (let [a, b, c, d] of faces) {
      g.quad(A[a], A[b], A[c], A[d], -37, finish, 0.39, 0.39)
      g.quad(B[d], B[c], B[b], B[a], -37, finish, 0.492, 0.492)
    }
    for (let k = 0; k < 12; k++) {
      const l = (k + 1) % 12,
        [u, v] = outline[k],
        [U, V] = outline[l]
      const nx = V - v,
        ny = u - U
      const other = key(s, i + s * Math.round((u + U + nx) * 0.5), j + Math.round((v + V + ny) * 0.5))
      if (!covered.has(other)) {
        g.quad(A[k], A[l], B[l], B[k], -37, dark ? bronze : side, 0.571, 0.313)
      } else if (near) {
        // All internal returns stop just behind the face. The shaded
        // recess gives each joint a fine line and distant faces remain light.
        g.quad(A[k], A[l], cap(U, V, 0.293), cap(u, v, 0.293), 19, dark ? bronze : shadow)
        g.quad(B[k], B[l], cap(U, V, -0.293), cap(u, v, -0.293), 19, dark ? bronze : shadow)
      }
    }
  }
}
function crucifix(F, near) {
  const steel = 0x575955,
    patina = 0x5d6863,
    edge = 0x989d99
  const H = F.compose(0, bend(0), Math.PI)
  for (let s of [-1, 1]) H.box(s * 0.157, 4.441, 0, 0.089, 5.317, 0.39, steel)
  for (let s of [-1, 1]) H.box(0, 8.511 + s * 0.18, 0, 4.207, 0.099, 0.411, steel)
  H.box(0, 9.694, 0, 0.407, 0.092, 0.402, steel)
  H.box(0, 4.41, 0, 0.407, 0.085, 0.401, steel)
  for (let s of [-1, 1]) {
    H.box(s * 2.067, 8.294, 0, 0.097, 0.475, 0.428, steel)
    H.box(s * 0.122, 9.479, 0.214, 0.057, 0.301, 0.028, edge)
  }
  H.box(0, 7.049, 0, 0.171, 2.091, 0.139, patina)
  if (!near) return
  H.pole(0.037, 8.179, 0.247, 0.322, 0.091, 0.119, patina, 7)
  H.pole(0.034, 8.489, 0.257, 0.079, 0.12, 0.038, patina, 7)
  for (let s of [-1, 1]) {
    H.tube([s * 0.168, 8.177, 0.242], [s * 0.702, 8.343, 0.261], 0.077, patina, 6)
    H.tube([s * 0.69, 8.341, 0.261], [s * 1.086, 8.502, 0.243], 0.051, patina, 6)
    H.tube([s * 0.094, 7.131, 0.222], [s * 0.119 - 0.052, 6.642, 0.244], 0.088, patina, 6)
    H.tube([s * 0.118 - 0.052, 6.688, 0.244], [s * 0.034 + 0.013, 6.114, 0.17], 0.064, patina, 6)
  }
  H.pole(0.011, 7.281, 0.22, 0.899, 0.171, 0.235, patina, 9)
  H.relief(
    [
      [-0.153, 7.512],
      [0.18, 7.4],
      [0.256, 7.115],
      [-0.235, 7.012],
    ],
    0.137,
    0.432,
    0x82918d,
    19,
    steel,
  )
  H.box(0, 8.91, 0.222, 0.457, 0.194, 0.053, edge)
}
function emblem(F, x, y) {
  const A = F.compose(x, bend(x) - 0.396, Math.PI + Math.atan2(bend(x + 0.21) - bend(x - 0.21), 0.42))
  const R = {
    relief: (p, ...args) =>
      A.relief(
        p.map(([u, v]) => [u, v + y]),
        ...args,
      ),
  }
  const color = 0xdedbc9
  R.relief(
    [
      [-0.062, -0.142],
      [0.062, -0.142],
      [0.117, 0.106],
      [0.043, 0.219],
      [0.079, 0.316],
      [-0.055, 0.387],
      [-0.116, 0.271],
      [-0.05, 0.247],
      [-0.114, 0.129],
    ],
    0,
    0.054,
    color,
  )
  for (let s of [-1, 1]) {
    const mirrored = (path) => path.map(([x, y]) => [x * s, y])
    R.relief(
      mirrored([
        [0.056, -0.124],
        [0.23, -0.202],
        [0.191, -0.263],
        [0.034, -0.221],
      ]),
      0.002,
      0.066,
      color,
    )
    for (let j = 0; j < 4; j++)
      R.relief(
        mirrored([
          [0.057, -0.09 + j * 0.067],
          [0.262, -0.083 + j * 0.093],
          [0.352, 0.083 + j * 0.087],
          [0.195, -0.013 + j * 0.096],
        ]),
        0.019,
        0.083,
        color,
      )
  }
}
export function gatewayOfHeaven(g, d, near, f) {
  const F = golgotha(g)
  g.base = 94.896
  wall(g, F, near)
  crucifix(F, near)
  for (let j = -12; j < 12; j++) {
    const z = bend(j + 0.5)
    F.box(j + 0.5, -0.612, z, 1.072, 0.793, 1.11, 0xcac1ab, 53, Math.atan2(bend(j + 1) - bend(j), 1))
  }
  const [x, , z] = F.P(-1.32, 0, -1.417),
    [X, , Z] = F.P(1.412, 0, -21.238)
  lay(g, d, x, z, X, Z, 2.481, 0.071, 49, 0xefe3cb, 3.456)
  for (let s of [-1, 1]) {
    const [a, , b] = F.P(s * 0.329, 0, -0.013),
      [A, , B] = F.P(s * 11.973, 0, 0.78)
    lay(g, d, a, b, A, B, 5.234, 0.09, 49, 0xf0e0ca, 3.84)
  }
  if (!near) return
  for (let s of [-1, 1])
    for (let k of [6, 17, 28, 40]) {
      const best = blocks.filter(([a, i]) => a === s && i <= k + 1 && i >= k - 1).sort((a, b) => b[2] - a[2])[0]
      emblem(F, s * (best[1] + 2.301) * sx, (best[2] + 1.492) * sy)
    }
  for (let s of [-1, 1]) {
    const u = s * 1.645
    const R = F.compose(u, bend(u) - 0.671, Math.PI - 0.217)
    R.box(0, -0.266, 0, 1.597, 0.371, 0.762, 0xa99f8b, 53)
    votives(g, R, 0, 0.107, 0.041, 6, 1.287)
  }
  const rand = rng(719)
  for (let k = 0; k < 91; k++) {
    const u = (k % 2 ? 1 : -1) * (2.531 + rand() * 12.12),
      v = -4.211 - 3.871 * rand()
    if (Math.abs(u + 1.536 + 0.136 * v) < 2.218) continue
    const [a, , b] = F.P(u, 0, v)
    bush(
      f,
      a,
      d.drawY(a, b) - 0.051,
      b,
      1.28 + rand() * 1.558,
      0.58 + rand() * 0.581,
      k % 8 === 1 ? 5 : 4,
      k % 4 === 0 ? 0x979e74 : 0xcad49c,
      k,
    )
  }
}
