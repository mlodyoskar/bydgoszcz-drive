import { face } from './shell.js'
import { along } from './masonry.js'
import { lettering } from './villaText.js'
import {
  campus,
  local,
  world,
  piece,
  panel,
  row,
  curtain,
  lights,
  pipe,
  solar,
  joints,
  coping,
  condenser,
  chalk,
  light,
  maroon,
  aluminium,
  anthracite,
  white,
  stone,
} from './fordonCampusForm.js'

const terrazzo = 0xe6cc9e,
  metal = 0xa7adb3
const wall = (g, a, b) => along(g, ...world(...a), ...world(...b))
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
function curve(g, points) {
  const bars = []
  let length = 0
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1],
      q = points[i],
      w = distance(p, q)
    bars.push({ F: wall(g, p, q), start: length, w })
    length += w
  }
  return { bars, length }
}
// Set individual cast letters on the tangents to a curved screen.
function title(g, line, text, y, z, h, step, width) {
  const { bars, length } = line
  let u = (length - step * (text.length - 1)) * 0.5
  for (const c of text) {
    const at = bars.find((k) => u <= k.start + k.w) || bars[bars.length - 1]
    if (c !== ' ') {
      const f = 'I'.includes(c) ? 0.32 : 'MW'.includes(c) ? 1.113 : 1
      lettering(g, at.F, c, u - at.start - at.w * 0.5, y, z, h, maroon, 0.037, 0x6a3441, 19, width * f)
    }
    u += step
  }
}
function glassDrum(g, near, p, left) {
  const line = curve(g, p)
  for (let [i, { F, w }] of line.bars.entries()) {
    const q = piece(g, F, near),
      r = w * 0.5,
      h = 9.934
    // The vertical staircase is visible through the glazed half cylinder.
    for (let n = 0; n < 3; n++) {
      const y = (n * h) / 3,
        t = ((n + 1) * h) / 3
      if (near && g.panes) {
        const G = g.panes,
          base = G.base
        G.base = g.base
        G.quad(F.P(-r, y), F.P(r, y), F.P(r, t), F.P(-r, t), 19, 0x93bdca)
        G.base = base
        F.panel(0, y, -2.682, w + 0.131, t - y, 0x839899)
        F.box(0, t - 0.198, -1.543, w + 0.112, 0.206, 2.966, aluminium)
        F.box(0, t - 0.251, -0.893, w * 0.43, 0.057, 0.291, 0xf2eece, -19)
        for (let s = 0; s < 3; s++) {
          const a = ((i * 3 + s) % 18) / 18
          const x = w * ((s + 0.5) / 3 - 0.5),
            b = y + (a * h) / 3
          F.box(x, b, -1.04, w / 3 + 0.017, 0.111, 0.987, stone)
          F.tube([x - w * 0.17, b + 0.87, -0.576], [x + w * 0.17, b + 1.033, -0.576], 0.022, anthracite)
          if (s === 1) F.pole(x, b, -0.576, 0.96, 0.023, 0.023, anthracite, 4)
        }
      } else F.panel(0, y, 0, w, t - y, 0x789aa6, -22)
    }
    F.box(-r, -0.56, 0.014, 0.056, h + 0.524, 0.085, metal)
    for (const y of [0.107, 1.173, 3.257, 5.719, 7.531, 9.854]) F.box(0, y, 0.034, w + 0.019, 0.061, 0.092, metal)
    F.panel(0, -0.863, -0.071, w + 0.041, 0.973, stone, 53)
    F.box(0, 9.916, -0.043, w + 0.027, 0.093, 0.233, metal)
    if (near && i === 2) lights(q, 0, 3.04, -0.472, 4.812, 0.184)
  }
  if (left && near) {
    title(g, line, 'WELCOME CENTRE', 4.276, 0.098, 0.587, line.length / 15, 0.445)
  }
}
function sideWall(g, near, a, b, cap = 9.404) {
  const F = wall(g, a, b),
    q = piece(g, F, near),
    w = distance(a, b),
    r = w * 0.5
  const count = Math.max(2, Math.round((w - 3.57) / 3.197))
  for (let i = 0; i < 2; i++) {
    const y = i * cap * 0.5,
      t = (i + 1) * cap * 0.5
    row(q, -r, r, i ? y : -1.35, t, count, {
      sill: i ? 1.19 : 2.536,
      width: Math.min(1.746, w / count - 0.827),
      parts: 2,
      transom: 0.36,
      head: 1.425,
      wall: chalk,
      base: i ? 0 : 0.345,
    })
  }
  coping(q, w, cap)
  if (near) {
    pipe(F, -r + 0.273, cap)
    pipe(F, r - 0.231, cap)
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) * w) / count - r
      if (i % 3 === 0) F.box(x, 3.637, 0.088, 0.544, 0.168, 0.247, light)
    }
  }
}
function cladding(g, near, a, b) {
  const F = wall(g, a, b),
    q = piece(g, F, near),
    w = distance(a, b)
  panel(q, -w * 0.5, w * 0.5, -1.387, 9.521, 0.0, terrazzo, -37)
  if (near) {
    joints(q, -w * 0.5, w * 0.5, 0.0, 9.41, 1.324, 0.016, 0xb19c7a)
    for (let j = 0; j < 7; j++) F.panel(0, 0.27 + j * 1.314, 0.019, w, 0.018, 0xa38c71)
  }
  coping(q, w, 9.508)
}
function arcade(g, d, near) {
  const arc = curve(g, [
    [82.509, 143.63],
    [77.273, 145.096],
    [72.61, 146.224],
    [67.15, 146.638],
    [62.233, 146.027],
    [57.96, 144.976],
    [53.898, 143.471],
    [49.347, 141.449],
    [45.099, 139.26],
  ])
  for (let [i, { F, w }] of arc.bars.entries()) {
    const q = piece(g, F, near),
      r = w * 0.5
    F.box(0, 3.427, -0.988, w + 0.197, 1.64, 2.378, chalk, -37)
    F.box(0, 3.398, -1.164, w + 0.233, 0.116, 2.963, light)
    F.box(0, 5.059, 0.043, w + 0.064, 0.083, 0.446, 0xc3ac85)
    F.pole(-r, 0.0, -0.111, 3.459, 0.161, 0.152, white, near ? 10 : 6)
    curtain(q, -r - 0.134, r + 0.134, 0.034, 3.454, {
      z: -1.339,
      line: 2.467,
      count: 4,
      m: aluminium,
      entry: i === 4 ? 1 : -1,
      depth: near ? 1.836 : 0,
    })
    F.box(0, -0.187, -0.731, w + 0.349, 0.23, 1.862, light)
    if (near) {
      F.box(0, 3.326, -0.753, 0.568, 0.089, 0.258, 0xffe6c6, -19)
      if (i % 2 === 0) lights(q, 0, 3.16, -0.619, 5.013, 0.387)
      if (i === 4) F.panel(0, 2.847, -1.219, 1.711, 0.313, 0xffffff, d.fordonLabels?.library || 72)
    }
  }
  title(g, arc, 'REGIONALNE CENTRUM INNOWACYJNOŚCI', 3.874, 0.248, 0.761, 0.764, 0.541)
}
function roof(g, shape) {
  const vertices = []
  for (let i = 0; i < shape.roof.length; i++) {
    const ring = shape.roof[i]
    face(g, ring, 53, 0x8c9395, 5.52)
    const p = ring[0]
    for (let j = 0; j < p.length; j++) {
      const a = p[j],
        b = p[(j + 1) % p.length]
      vertices.push(a)
      const level = i < 4 || i === 7 ? 4.813 : 5.041
      if (i >= 4 && i < 9 && i !== 7) {
        const [u, v] = world(54, 162)
        const inset = (p) => [p[0] + (u - p[0]) * 0.008, level, p[2] + (v - p[2]) * 0.008]
        g.quad(a, b, inset(b), inset(a), -37, 0xf0f0eb, Math.hypot(b[0] - a[0], b[2] - a[2]) / 4.036, 1.442)
      }
      g.bar(a, b, 0.061, metal, 4)
    }
  }
  return (x, z) => {
    const [u, v] = world(x, z)
    let d = 1e5,
      H = 9.4
    for (const [a, y, b] of vertices) {
      const q = (a - u) ** 2 + (b - v) ** 2
      if (q < d) {
        d = q
        H = y
      }
    }
    return H
  }
}
export function rci(g, b, d, near) {
  g.base = 47.251
  const M = campus(g),
    p = []
  for (let i = 0; i < b[3].length; i += 2) p.push(local(b[3][i], b[3][i + 1]))
  const h = roof(g, d.shape(b))
  glassDrum(g, near, p.slice(66).concat(p.slice(0, 5)), true)
  glassDrum(g, near, p.slice(28, 36), false)
  arcade(g, d, near)
  for (const i of [36, 64]) sideWall(g, near, p[i], p[i + 1])
  sideWall(g, near, p[41], p[25])
  sideWall(g, near, p[7], p[60])
  for (let i of [4, 24, 25, 26, 27, 35, 37, 38, 39, 40, 60, 61, 62, 63, 65]) cladding(g, near, p[i], p[i + 1])
  for (let i = 42; i < 60; i++) {
    const a = p[i],
      b = p[i + 1],
      w = distance(a, b)
    const u = h(...a),
      v = h(...b)
    const F = wall(g, a, b)
    const r = w * 0.5
    F.poly(
      [
        [-r, -0.773, 0],
        [r, -0.773, 0],
        [r, v, 0],
        [-r, u, 0],
      ],
      0xf8f2e6,
      -37,
    )
    F.box(-r, -0.171, 0.043, 0.126, u + 0.121, 0.138, 0xd1cdc3)
    F.box(0, -0.563, 0.027, w, 0.949, 0.132, stone)
    if (near && w > 2.713) {
      F.panel(0, 2.358, 0.028, w - 0.734, 0.562, 0x495661, -22)
      F.panel(0, 2.336, 0.04, 0.067, 0.608, aluminium)
    }
  }
  // Roof fittings and solar arrays on the Kaliskiego wing.
  for (let i = 0; i < 14; i++) {
    const z = 145.136 + i * 2.868
    solar(M, 86.668 + (z - 145) * 0.078, 9.578, z, 12.41, 2.227, near ? 8 : 4)
  }
  if (near) {
    for (let i = 0; i < 4; i++) condenser(M, 11.601 + i * 7.402, 9.516, 159.616 - i * 7.841, 1.486, true)
  }
}
