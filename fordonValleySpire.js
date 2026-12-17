import { frame, lay } from './masonry.js'
import { lettering } from './villaText.js'
import { bush } from './wood.js'
import { rng } from './util.js'
import { votives } from './fordonValleyGate.js'

const stone = 0xbcb7aa,
  pale = 0xdedbd2,
  cold = 0xa9aba8,
  iron = 0x323535,
  zinc = 0xb7bfc1,
  steel = 0x929ca2
export const spire = (g) => frame(g, 9247.367, -3681.653, -0.427)
const metal = [0x8c8a83, 0x777a76, 0x898980, 0x7b7b76, 0x848582]
// Frieze around the plinth. Successive sections form sculpted folds,
// projecting from a curved, dark bronze drum rather than a flat panel.
function frieze(g, F, near) {
  const rnd = rng(182993)
  let radius = 2.267
  const wrap = (u, y, v) => {
    const t = u / radius
    return F.P(Math.sin(t) * (v + radius), y, Math.cos(t) * (v + radius))
  }
  const bands = (rows, offset, s, phase, direction = 1) => {
    let last = null
    for (let [x, y, w, z, t] of rows) {
      let u = offset + direction * x * s
      let row = [
        wrap(u - w * s, y * s, z),
        wrap(u - 0.4 * w * s, y * s, z + 0.81 * t),
        wrap(u + 0.19 * w * s, y * s, z + t),
        wrap(u + 0.69 * w * s, y * s, z + 0.71 * t),
        wrap(u + w * s, y * s, z),
      ]
      if (last)
        for (let k = 0; k < 4; k++) {
          const c = metal[(phase + k) % metal.length]
          g.quad(last[k], last[k + 1], row[k + 1], row[k], -37, c, 0.576, 0.74)
        }
      last = row
      phase++
    }
  }
  for (let i = 0; i < 8; i++) {
    const j = i - 3.5,
      u = j * 1.012,
      side = i % 3 === 0 ? 1 : -1,
      scale = 0.925 + rnd() * 0.087
    const lean = (rnd() - 0.55) * 0.519
    const X = lean * 1.42 + 0.063
    const mantle = [
      [0.03, 0.921, 0.242, -0.055, 0.282],
      [0.088, 1.161, 0.482, -0.061, 0.332],
      [0.071, 1.295, 0.464, -0.087, 0.293],
      [0.02, 1.674, 0.319, -0.083, 0.424],
      [lean, 1.99, 0.398, -0.06, 0.392],
      [X, 2.284, 0.494, -0.061, 0.398],
      [X, 2.406, 0.339, -0.02, 0.216],
      [X, 2.453, 0.133, -0.074, 0.167],
    ]
    const face = [
      [X, 2.259, 0.069, 0.061, 0.266],
      [X - 0.052, 2.413, 0.103, 0.071, 0.335],
      [X + 0.028, 2.524, 0.182, 0.046, 0.428],
      [X + 0.078, 2.666, 0.207, 0.026, 0.371],
      [X + 0.133, 2.797, 0.169, 0.021, 0.261],
      [X + 0.145, 2.855, 0.035, 0.01, 0.095],
    ]
    const legs = [
      [-0.222, 0.087, 0.107, -0.039, 0.137],
      [-0.256, 0.239, 0.133, -0.03, 0.204],
      [-0.235, 0.617, 0.13, -0.032, 0.294],
      [-0.189, 0.726, 0.163, -0.043, 0.319],
      [-0.184, 0.976, 0.177, -0.069, 0.287],
      [-0.135, 1.32, 0.217, -0.04, 0.173],
    ]
    bands(mantle, u, scale, i, side)
    bands(face, u, scale, 3 + i, side)
    if (near) {
      const U = u + side * (X + 0.051) * scale
      const trace = (p, q, r, c) =>
        g.bar(wrap(U + p[0] * side, p[1] * scale, p[2]), wrap(U + q[0] * side, q[1] * scale, q[2]), r, c, 5)
      trace([-0.075, 2.526, 0.463], [0.046, 2.62, 0.451], 0.026, metal[i % 5])
      trace([-0.049, 2.618, 0.464], [-0.016, 2.52, 0.484], 0.022, metal[(i + 2) % 5])
      trace([0.072, 2.614, 0.417], [0.133, 2.632, 0.327], 0.013, 0x55554e)
      for (let j = 0; j < 4; j++)
        trace([-0.035 + j * 0.046, 2.781, 0.297], [-0.132 + j * 0.034, 2.643, 0.214], 0.033, metal[(i + j) % 5])
      for (let j = -1; j < 2; j++) {
        const shift = j * 0.106
        const A = wrap(u + shift + side * 0.012, scale * 1.35, 0.245 + (0.069 - 0.056 * Math.abs(j)))
        const B = wrap(u + shift + side * lean, scale * 1.949, 0.316)
        const C = wrap(u + shift + side * lean * 0.573 - 0.147, scale * 1.772, 0.383)
        g.tri(A, B, C, -37, metal[(i + 3 + j) % 5])
      }
    }
    for (let k of [-1, 1]) {
      bands(
        legs.map(([x, y, w, v, t]) => [x * k + Math.sin(y * 3.1 + i) * 0.139, y, w, v, t]),
        u,
        scale,
        3 + i,
        side,
      )
      if (!near) continue
      if (i % 3 === 2 && k < 0) {
        bands(
          [
            [X - 0.28, 2.283, 0.11, 0.14, 0.117],
            [X - 0.48, 2.268, 0.123, 0.193, 0.196],
            [X - 0.33, 2.494, 0.084, 0.257, 0.131],
            [X - 0.17, 2.772, 0.086, 0.291, 0.154],
            [X - 0.126, 2.817, 0.06, 0.221, 0.106],
          ],
          u,
          scale,
          3 + i,
          side,
        )
        continue
      }
      const lift = k * (0.224 * Math.cos(i * 0.97))
      bands(
        [
          [X + 0.317 * k, 2.412, 0.066, 0.148, 0.098],
          [X + 0.422 * k, 2.244, 0.14, 0.133, 0.206],
          [0.451 * k, 2.036, 0.138, 0.178, 0.208],
          [0.456 * k, 1.914, 0.143, 0.231, 0.169],
          [0.235 * k + 0.074, 1.638 + lift, 0.114, 0.262, 0.191],
          [0.074 * k, 1.562 + lift * 1.54, 0.089, 0.314, 0.133],
        ],
        u,
        scale,
        1 + i,
        side,
      )
    }
  }
  // The name tablets are represented geometrically, without inventing
  // personal details for inscriptions we cannot transcribe reliably.
  for (let j = 0; j < 12; j++) {
    const t = Math.PI + (j - 5.5) * 0.216
    const Q = F.compose(Math.sin(t) * 2.277, Math.cos(t) * 2.277, -t)
    const n = near ? 16 : 6
    for (let k = 0; k < n; k++) {
      let c = k % 3 === 0 ? 0xccc9c3 : k % 4 === 0 ? 0xd4d3c9 : 0xe1dfd7
      Q.box(0, 0.248 + (k * 2.32) / n, 0.02, 0.473, 2.32 / n - 0.011, 0.044, c, -37)
    }
  }
  if (near) {
    const Q = { P: (x, y, z) => wrap(x, y, z + 0.016) }
    lettering(
      g,
      Q,
      'OFIAROM ZBRODNI HITLEROWSKICH',
      -0.097,
      3.664,
      0.019,
      0.369,
      0x302f2a,
      0.107,
      0x343735,
      19,
      7.212,
    )
  }
}
function wheat(g, F, x, y, w, h, near) {
  const Q = F.compose(x, 0)
  const r = w * 0.5,
    depth = 0.638
  Q.box(0, y, 0, w, h, depth * 2, 0xaab3b8)
  for (let s of [-1, 1]) {
    const R = s === 1 ? Q : Q.compose(0, 0, Math.PI)
    R.panel(0, y + 0.021, depth + 0.003, w - 0.043, h - 0.044, 0x65727a)
    for (let sx of [-1, 1]) {
      R.box((r - 0.032) * sx, y, depth + 0.028, 0.075, h, 0.144, 0xd4d9d9)
      R.box(0, y + (sx < 0 ? 0 : h - 0.075), depth + 0.031, w, 0.074, 0.149, 0xb7c4c6)
    }
    R.box(0, y, depth + 0.026, 0.091, h, 0.108, zinc)
    for (let sx of [-1, 1])
      for (let n = 0; n < 2; n++) {
        let yy = y + h * 0.5 * n
        const a = R.P(sx * 0.035, yy + 0.063, depth + 0.102)
        const b = R.P(sx * (r - 0.08), yy + 0.48 * h - 0.031, depth + 0.062)
        const c = R.P(sx * (r - 0.097), yy + 0.196 * h, depth + 0.073)
        const d = R.P(sx * 0.092, yy + 0.36 * h, depth + 0.035)
        const e = R.P(sx * r * 0.42, yy + 0.26 * h, depth + 0.211)
        g.tri(a, b, d, 19, 0x647078)
        g.tri(a, c, b, 19, 0x626e76)
        g.tri(a, d, e, 19, 0xc0c7ca)
        g.tri(e, d, b, 19, 0xd6dbd9)
        g.tri(a, c, e, 19, 0x98a4a8)
        g.tri(c, b, e, 19, 0x737f86)
        if (near)
          R.tube(
            [sx * 0.043, yy + 0.068, depth + 0.119],
            [sx * (r - 0.091), yy + 0.451 * h, depth + 0.084],
            0.017,
            0xeff3ef,
            5,
          )
      }
  }
  if (near)
    for (let s of [-1, 1])
      for (let t of [-1, 1]) {
        Q.tube(
          [s * (r - 0.113), y + 0.113, t * (depth + 0.133)],
          [s * (r - 0.113), y + 0.115, t * (depth + 0.146)],
          0.027,
          steel,
          5,
        )
      }
}
function crown(g, F, near) {
  for (let side of [-1, 1]) {
    const x = side * 0.898,
      y = side < 0 ? 22.728 : 23.179
    const stations =
      side < 0
        ? [
            [4.451, 0.449],
            [11.897, 0.399],
            [11.962, 0.301],
            [15.382, 0.281],
            [15.426, 0.217],
            [y + 0.1, 0.205],
          ]
        : [
            [4.451, 0.285],
            [12.012, 0.258],
            [12.087, 0.214],
            [y + 0.1, 0.186],
          ]
    for (let j = 1; j < stations.length; j++) {
      const [base, r] = stations[j - 1],
        [top, R] = stations[j]
      F.pole(x, base, 0, top - base, r, R, top - base < 0.1 ? steel : 0xc2cbce, near ? 24 : 12)
      if (near && top - base > 4) {
        F.pole(x, top - 0.037, 0, 0.026, R + 0.005, R + 0.005, steel, 16)
      }
    }
    wheat(g, F, x, y, 0.941, 1.831, near)
  }
  wheat(g, F, 0, 20.584, 1.284, 1.684, near)
  F.box(0, 7.421, 0.589, 0.153, 4.676, 0.16, iron)
  F.box(0, 10.971, 0.593, 2.919, 0.163, 0.161, iron)
  F.box(0, 8.243, 0.592, 0.215, 0.334, 0.231, iron)
  for (let s of [-1, 1]) {
    F.tube([s * 0.91, 11.043, 0.543], [s * 0.91, 11.043, 0], 0.061, iron)
    F.tube([s * 0.91, 8.421, 0], [0, 8.421, 0.511], 0.053, iron)
    const n = near ? 58 : 13
    for (let j = 0; j < n; j++) {
      const A = j / n,
        B = (j + 1) / n
      const knot = (t, off) => [
        2.62 * (t - 0.5),
        8.567 + off + 0.138 * Math.sin(t * 75.398 + off * 11),
        s * (0.562 + 0.124 * Math.sin(t * 94.247)),
      ]
      for (let off of [-0.11, 0.124]) F.tube(knot(A, off), knot(B, off), 0.012, iron, 4)
      if (near && j % 3 === 1) F.tube(knot(A, 0.096), knot(B, -0.209), 0.014, iron, 4)
    }
  }
}
function stair(g, d, F, near, f) {
  const count = 66,
    from = 10.021,
    to = 50.513,
    step = (to - from) / count
  const h = (x, z) => {
    let [u, , v] = F.P(x, 0, z)
    return d.drawY(u, v)
  }
  const H = (z) => Math.max(h(-3.1, z), h(0, z), h(3.1, z)) + 0.088
  const rnd = rng(14933)
  const ledge = 93.353
  g.base = 0
  F.box(0, 90.686, 2.027, 16.51, ledge - 90.685, 16.423, 0xadada5, 53)
  for (let i = -5; i < 5; i++) {
    for (let j = -4; j < 6; j++) {
      const col = (i + 2 * j) % 5 === 0 ? 0xddd9cb : 0xe2ddd1
      F.box((i + 0.5) * 1.641, ledge - 0.041, (j + 0.5) * 1.637 + 0.449, 1.628, 0.077, 1.624, col, 53)
    }
  }
  F.box(0, ledge - 0.092, 10.197, 16.392, 0.139, 0.287, stone, 53)
  for (let s of [-1, 1]) {
    F.box(s * 5.766, ledge - 0.029, 9.961, 4.56, 0.312, 0.437, cold, 53)
    F.box(s * 5.766, ledge + 0.271, 9.961, 4.57, 0.073, 0.48, pale, 53)
    F.box(s * 8.116, ledge - 0.02, 3.683, 0.331, 0.277, 13.412, cold, 53)
    F.box(s * 8.116, ledge + 0.251, 3.683, 0.388, 0.092, 13.469, pale, 53)
  }
  let last = ledge + 0.038
  for (let j = 0; j < count; j++) {
    const v = from + step * j
    let y = H(v)
    if (j === 0) y = Math.min(ledge - 0.023, Math.max(y, ledge - 0.15))
    if (j > 0) y = Math.min(y, last - 0.053)
    const z = v + step * 0.5
    F.box(0, y - 0.826, z, 6.182, 0.826, step + 0.009, j % 5 === 1 ? 0xded9cc : 0xcfcbbd, 53)
    F.box(0, y - 0.052, v + step - 0.014, 6.199, 0.045, 0.089, 0xbab9af, -37)
    for (let s of [-1, 1]) {
      F.box(s * 3.232, y - 0.847, z, 0.291, 0.986, step + 0.008, 0xbeb9a8, 53)
      F.box(s * 3.232, y + 0.119, z, 0.306, 0.054, step - 0.008, pale, 53)
    }
    if (near) {
      if (j % 5 !== 0) F.box(j % 3 === 0 ? 0.73 : -0.911, y - 0.003, z, 0.011, 0.008, step - 0.051, 0x88867b)
      for (let s of [-1, 1]) {
        const [x, , Z] = F.P(s * (3.785 + 1.328 * rnd()), 0, z)
        const scale = 1 + Math.cos(j * 0.093)
        bush(
          f,
          x,
          d.drawY(x, Z) - 0.039,
          Z,
          1.812 + rnd() * 1.761,
          0.224 + rnd() * 1.19 + 0.616 * scale,
          4,
          j % 3 === 1 ? 0x8c9c6d : 0xcad68d,
          j,
        )
      }
    }
    last = y
  }
  const [x, , z] = F.P(0, 0, 50.058),
    [X, , Z] = F.P(0, 0, 58.773)
  lay(g, d, x, z, X, Z, 13.327, 0.109, 49, 0xebddd2, 3.498)
}
export function memorial(g, d, near, f) {
  const F = spire(g)
  stair(g, d, F, near, f)
  g.base = 93.388
  F.pole(0, -0.153, 0, 0.283, 2.834, 2.786, 0x8c8981, 32, 53)
  F.pole(0, 0.129, 0, 0.038, 2.781, 2.736, stone, 32, 53)
  F.pole(0, 0.167, 0, 2.581, 2.233, 2.267, 0x625f56, 32, -37)
  F.pole(0, 2.746, 0, 1.778, 2.283, 2.282, stone, 36, 53)
  F.pole(0, 4.517, 0, 0.069, 2.319, 2.322, cold, 36, 53)
  frieze(g, F, near)
  crown(g, F, near)
  if (near) votives(g, F, 0, 0.177, 2.384, 18, 2.426)
}
