import { face } from './shell.js'
import { along } from './masonry.js'
import { lettering } from './villaText.js'
import {
  campus,
  world,
  piece,
  panel,
  row,
  curtain,
  lights,
  pipe,
  emblem,
  flatBlock,
  badge,
  joints,
  coping,
  condenser,
  chalk,
  light,
  maroon,
  aluminium,
  anthracite,
  dark,
  white,
  stone,
} from './fordonCampusForm.js'

const PI = Math.PI
const theatre = [
  [-3.68, 101.56],
  [-7.02, 88.39],
  [-5.86, 86.968],
  [-9.246, 74.619],
  [-11.564, 73.439],
  [-15.142, 61.996],
]
const wall = (g, a, b) => along(g, ...world(...a), ...world(...b))
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
function mass(g, b, y, m = 0x8c8d8a) {
  const ring = (p) => {
    const points = []
    for (let i = 0; i < p.length; i += 2) points.push([p[i], y, p[i + 1]])
    return points
  }
  face(g, [ring(b[3]), ...(b[4] || []).map(ring)], 53, m, 5.24)
}
function perimeter(g, b, near, draw, holes = false) {
  let rings = [b[3], ...(holes ? b[4] || [] : [])]
  for (let k = 0; k < rings.length; k++) {
    const p = rings[k]
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length
      const F = along(g, p[i], p[i + 1], p[j], p[j + 1])
      const width = Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1])
      draw(piece(g, F, near), width, i / 2, k)
    }
  }
}
// A high glazed crossing. Interior diagonals and seats stay behind the
// glass, so their parallax changes as the player travels under the bridge.
function bridge(g, near, a, b, y, h, d, black = false) {
  const F = wall(g, a, b),
    w = distance(a, b),
    r = w * 0.5
  const trim = black ? anthracite : light
  F.box(0, y, 0, w, 0.292, d, trim)
  F.box(0, y + h - 0.29, 0, w, 0.294, d, trim)
  const n = Math.max(2, Math.round(w / 2.053))
  for (let i = 0; i < n; i++) {
    const x = w * (i / n - 0.5),
      X = x + w / n
    if (near) {
      const s = i % 2 ? 1 : -1
      F.tube(
        [x, y + h * 0.5 - s * (h * 0.5 - 0.216), 0],
        [X, y + h * 0.5 + s * (h * 0.5 - 0.216), 0],
        0.089,
        0x69757a,
        4,
      )
    }
  }
  for (const s of [-1, 1]) {
    const A = F.compose(0, s * d * 0.5, s > 0 ? 0 : PI),
      q = piece(g, A, near)
    if (black) {
      curtain(q, -r, r, y + 0.24, y + h - 0.194, { m: anthracite, count: n, line: y + h - 0.74 })
      if (near)
        for (let i = 0; i < n; i += 3) {
          const l = w * (i / n - 0.5),
            u = l + w / n
          A.tube([l, y + 0.241, 0.071], [u, y + h - 0.232, 0.071], 0.045, 0x60696d, 4)
        }
    } else
      row(q, -r, r, y + 0.196, y + h - 0.21, n, {
        width: Math.min(1.017, (w / n) * 0.62),
        sill: 1.034,
        head: 0.921,
        parts: 1,
        transom: 0,
        wall: 0xf5eddb,
      })
    A.box(0, y + h - 0.172, 0.016, w + 0.092, 0.152, 0.126, aluminium)
  }
  for (let s of [-1, 1]) F.compose(s * r, 0, PI * 0.5).panel(0, y, 0.0, d, h, trim)
}
function mainEntry(q, w, h, d) {
  const { g, F, near } = q,
    r = w * 0.5
  // Deeply set glazed entrance with the red PB motif on the door leaves.
  const v = -1.751
  panel(q, -r, r, -0.662, 0.214, v, stone, 53)
  curtain(q, -r, r, 0.214, 3.586, { z: v, count: 14, entry: 4, m: light, depth: 2.477 })
  F.box(0, 3.554, -0.942, w, 0.211, 2.351, light)
  F.box(0, 0.027, -0.616, w, 0.196, 3.143, 0xdedbcf)
  F.box(0, -0.116, 1.116, w + 0.158, 0.241, 0.494, stone)
  for (const x of [-r + 0.327, 0.139, r - 0.396]) F.box(x, 0.217, -0.226, 0.344, 3.376, 0.391, white)
  panel(q, -r, r, 3.681, 4.963, 0.161, chalk)
  F.box(0, 4.932, 0.118, w + 0.102, 0.066, 0.235, aluminium)
  F.box(0, 3.638, 0.136, w + 0.036, 0.055, 0.142, aluminium)
  for (const s of [-1, 1]) F.box(s * r * 0.985, 0.194, -0.931, 0.263, 3.44, 1.976, chalk, -37)
  curtain(q, -r, r, 4.964, 5.676, { z: -0.371, count: 14, line: 5.627, m: aluminium, tint: 0x313f46 })
  F.box(0, 5.669, -0.117, w, 0.095, 0.604, light)
  panel(q, -r, r, 5.724, h, 0.017, chalk)
  const u = -r + (w * 5) / 14
  lettering(g, F, 'REKTORAT', u, 4.12, 0.181, 0.324, maroon, 0.05, 0x693039)
  emblem(F, u, 1.548, v + 0.108, 0.829, maroon)
  if (near) {
    F.box(u + 2.848, 1.928, v + 0.083, 1.217, 0.39, 0.122, light)
    F.panel(u + 2.848, 1.948, v + 0.158, 1.147, 0.334, 0xffffff, d.fordonLabels?.school || 103)
    badge(q, u + 2.846, 1.424, v + 0.039, 1.197, 'REKTORAT')
    for (let i = 0; i < 6; i++) F.box(w * ((i + 0.5) / 6 - 0.5), 3.507, -0.756, 0.441, 0.047, 0.216, 0xffefd7, -19)
    for (const s of [-1, 1]) F.box(s * (r - 0.821), 0.164, 0.618, 0.376, 0.586, 0.381, anthracite)
  }
  lights(q, u, 3.383, -0.736, 7.157, 0.421)
}
function mainA(g, b, d, near) {
  g.base = 48.587
  const B = campus(g),
    h = 7.579,
    rim = piece(g, B, near)
  // The three actual courtyards are open through the roof and the side walls.
  mass(g, b, h - 0.053)
  perimeter(
    g,
    b,
    near,
    (q, w, i, k) => {
      const { F } = q,
        r = w * 0.5
      const gap = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20].includes(i)
      if (!k && i === 13) mainEntry(q, w, h, d)
      else if (!k && [1, 5, 9, 17, 21].includes(i)) {
        panel(q, -r, r, -1.282, h)
        panel(q, -r, r, -1.282, 0.464, 0.018, stone, 53)
        if (i === 21) emblem(F, 0, h - 1.534, 0.143, 1.217, maroon)
        if (i === 9) lettering(g, F, 'A', r - 1.026, h - 1.566, 0.026, 1.021, 0x464849, 0.061, 0x222326)
        if (i === 17 || i === 1) {
          const L = i === 1 ? r * 0.372 : 0
          F.panel(L, 2.491, 0.019, 3.487, 1.257, 0x3e5363, -22)
          F.box(L, 2.391, 0.044, 3.697, 0.133, 0.154, aluminium)
          if (near) for (const p of [-1, 0, 1]) F.panel(L + p * 0.842, 2.516, 0.044, 0.063, 1.223, light)
        }
      } else if (!k && [3, 7, 11, 15, 19].includes(i)) {
        panel(q, -r, r, -1.313, 0.236, 0.0, stone, 53)
        curtain(q, -r, r, 0.218, 3.957, {
          entry: i === 7 ? 0 : -1,
          z: -0.082,
          m: white,
          count: Math.max(3, Math.round(w / 1.53)),
          depth: i === 7 ? 1.537 : 0,
        })
        row(q, -r, r, 3.957, h, 1, {
          sill: 1.166,
          head: 1.221,
          width: w - 0.419,
          parts: Math.max(2, Math.round(w / 1.53)),
          transom: 0,
        })
      } else if (gap || w < 5.556) {
        panel(q, -r, r, -1.842, h)
        panel(q, -r, r, -1.842, 0.464, 0.023, stone, 53)
      } else {
        const n = Math.max(1, Math.floor(w / 4.614))
        row(q, -r, r, -1.347, 4.536, n, {
          sill: 3.37,
          head: 1.146,
          width: (w / n) * 0.743,
          parts: 3,
          transom: 0,
          base: 0.461,
        })
        row(q, -r, r, 4.533, h, n, { sill: 0.758, head: 1.196, width: (w / n) * 0.761, parts: 3, transom: 0 })
      }
      coping(q, w, h)
      if (near && w > 13.3) {
        pipe(F, -r + 0.207, h)
        if (!k) pipe(F, r - 0.211, h)
      }
    },
    true,
  )
  // Raised lecture rooms break up the low administrative spine.
  for (let [x, z, w, t, lift] of [
    [-69.12, 8.843, 19.254, 20.247, 1.633],
    [-39.47, 12.277, 18.447, 19.573, 1.178],
    [-14.585, 12.381, 18.535, 18.28, 0.723],
    [39.961, 9.757, 18.927, 17.245, 1.058],
    [70.166, 9.927, 18.76, 23.591, 1.718],
  ]) {
    flatBlock(rim, x, z, w, t, h - 0.124, lift)
  }
  if (near) {
    for (const x of [-54.54, -28.237, 3.175, 24.673, 64.155]) condenser(B, x, h, -4.683, 1.829)
    B.box(0.216, h - 0.018, -32.128, 46.24, 0.381, 0.574, aluminium)
    for (let i = -1; i <= 1; i++) B.box(i * 17.24, h - 0.01, -32.124, 0.727, 0.512, 7.176, light)
  }
}
function auditorium(g, b, d, near) {
  g.base = 48.097
  const M = campus(g)
  // The load-bearing foyer has three offset volumes, continuous lower
  // glazing and two recessed glass joints.
  for (let i = 0; i < 5; i++) {
    const a = theatre[i],
      b = theatre[i + 1],
      w = distance(a, b)
    const F = wall(g, a, b),
      q = piece(g, F, near),
      r = w * 0.5
    if (i % 2 === 1) {
      curtain(q, -r, r, 0.026, 4.746, { line: 2.499, count: 2, m: aluminium })
      curtain(q, -r, r, 4.742, 8.94, { line: 7.013, count: 2, m: aluminium })
      continue
    }
    const pos = i / 2,
      h = pos === 0 ? 9.429 : pos === 1 ? 9.18 : 9.052
    const v = pos === 0 ? -1.634 : pos === 1 ? -1.822 : -1.491
    const entrance = pos === 1
    panel(q, -r, r, -0.83, 0.123, v, aluminium, 53)
    curtain(q, -r, r, 0.123, 3.184, {
      z: v,
      entry: entrance ? 3 : -1,
      count: 8,
      m: white,
      depth: 2.065,
      line: 2.442,
    })
    F.box(0, 3.153, v * 0.5, w, 0.173, -v + 0.096, 0xe3e1da)
    F.box(0, 0.013, v * 0.5, w, 0.128, -v + 0.719, 0xdfdace)
    for (const s of [-1, 1]) {
      const x = s * (r - 0.409)
      F.pole(x, -0.417, -0.433, 3.633, 0.189, 0.176, white, near ? 12 : 6)
      F.pole(x, 0.064, -0.433, 0.118, 0.218, 0.204, aluminium, 8)
      F.box(x, 3.109, -0.411, 0.446, 0.14, 0.437, light)
      const K = F.compose(s * r, v * 0.5, -s * PI * 0.5)
      K.panel(0, 0.037, 0.0, -v, 3.212, 0x415369, -22)
      K.panel(0, 0.04, 0.021, 0.081, 3.195, aluminium)
    }
    row(q, -r, r, 3.299, h, 4, { width: 1.79, sill: 1.412, head: h - 6.609, transom: 0.389, wall: chalk })
    joints(q, -r, r, 7.299, h - 0.144, w / 8)
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * w * 0.25,
        y = 8.353
      F.relief(
        [
          [x - 0.153, y],
          [x, y + 0.161],
          [x + 0.153, y],
          [x, y - 0.161],
        ],
        0.021,
        0.096,
        anthracite,
      )
      if (near) F.disk(x, y, 0.103, 0.057, 0x606767, 8)
    }
    if (entrance) {
      lettering(g, F, 'AUDITORIUM NOVUM', 0, 6.927, 0.056, 0.783, 0x982e31, 0.097, 0x693338, 19, 10.865)
      if (near) {
        for (let j = 0; j < 3; j++) {
          const x = (j - 1) * 3.369
          F.box(x, 8.056, 0.164, 0.272, 0.131, 0.461, anthracite)
          F.box(x, 7.996, 0.311, 0.183, 0.034, 0.169, 0xffd5a5, -19)
        }
        F.box(2.638, 1.725, v + 0.074, 0.953, 0.321, 0.103, light)
        F.panel(2.638, 1.748, v + 0.132, 0.908, 0.271, 0xffffff, d.fordonLabels?.aula || 103)
      }
      lights(q, 0, 6.874, 0.376, 8.154, 0.422)
    }
    if (pos === 2 && near) {
      const palette = [0xef5b4b, 0xd89925, 0xa5ad34, 0x2d9a89, 0x2b6f91, 0x5a5595]
      for (let j = 0; j < 6; j++) {
        const u = w * ((j + 1.5) / 8 - 0.5)
        F.panel(u, 0.262, v + 0.051, w / 8 - 0.216, 1.187, palette[j])
      }
    }
    if (near) {
      pipe(F, -r + 0.167, h, 3.314, 0.059)
      for (let j = -1; j < 2; j++) F.box(j * w * 0.288, 3.112, -0.857, 0.287, 0.032, 0.279, 0xfff1de, -19)
      lights(q, 0, 3.157, -1.194, 7.077, 0.372)
    }
    F.box(0, h - 0.228, -0.224, w, 0.186, 0.611, 0xabaeae)
    F.box(0, h - 0.097, 0.019, w + 0.089, 0.134, 0.172, aluminium)
  }
  const shape = theatre.concat([
    [-18.567, 61.953],
    [-18.563, 60.125],
    [-37.391, 60.234],
    [-37.395, 61.194],
    [-46.27, 61.24],
    [-46.125, 73.883],
    [-44.131, 73.817],
    [-42.792, 75.531],
    [-45.969, 77.598],
    [-42.387, 88.638],
    [-41.704, 88.307],
    [-40.676, 91.937],
    [-41.363, 92.117],
    [-41.207, 103.131],
    [-28.026, 103.015],
    [-26.828, 101.481],
  ])
  M.poly(
    shape.map(([x, z]) => [x, 8.924, z]),
    0x7e8181,
    53,
    4.976,
  )
  for (let i = theatre.length - 1; i < shape.length; i++) {
    const a = shape[i],
      b = shape[(i + 1) % shape.length],
      w = distance(a, b)
    const F = wall(g, a, b),
      q = piece(g, F, near),
      r = w * 0.5
    if (w > 7) {
      row(q, -r, r, -1.061, 4.51, Math.round(w / 3.711), { width: 1.693, sill: 2.331, head: 1.12 })
      row(q, -r, r, 4.51, 8.991, Math.round(w / 3.711), { width: 1.691, sill: 0.782, head: 1.861 })
    } else panel(q, -r, r, -0.961, 8.983)
    coping(q, w, 8.998)
  }
  // Upper lecture-theatre enclosure follows the surveyed fan-shaped roof.
  const roof = d.shape(b).roof[0][0]
  face(g, [roof], 53, 0x8d9395, 4.837)
  for (let i = 0; i < roof.length; i++) {
    const a = roof[i],
      b = roof[(i + 1) % roof.length]
    g.quad(a, b, [b[0], 8.842, b[2]], [a[0], 8.842, a[2]], -37, 0xf2eee6, 2.731, 0.438)
    g.bar(a, b, 0.083, aluminium, 5)
  }
  if (near) {
    for (let j = 0; j < 3; j++) condenser(M, -30.483 + j * 3.13, 9.023, 65.611)
    M.box(-24.621, 9.038, 65.723, 12.714, 0.555, 0.516, aluminium)
  }
  const p = [
    [-27.214, 14.517],
    [-27.219, 44.764],
    [-33.326, 51.865],
    [-33.334, 61.329],
  ]
  for (let j = 1; j < p.length; j++) bridge(g, near, p[j - 1], p[j], 4.223, 3.657, 3.77)
  for (const [x, z] of [
    [-27.219, 44.764],
    [-33.326, 51.865],
  ]) {
    M.pole(x, -0.736, z, 5.08, 0.264, 0.216, light, 8)
    M.box(x, 4.163, z, 3.866, 0.337, 3.816, light)
  }
}
function dean(g, b, near) {
  g.base = 48.879
  const B = campus(g),
    h = 14.716
  mass(g, b, h - 0.101, 0x686f75)
  perimeter(g, b, near, (q, w, i) => {
    const { F } = q,
      r = w * 0.5
    const front = i === 8,
      slots = Math.max(1, Math.round(w / 3.251))
    if (front) {
      curtain(q, -r, r, -0.18, 3.862, {
        count: 36,
        m: anthracite,
        line: 2.953,
        z: -0.949,
        depth: 2.485,
        entry: 16,
        tint: 0x2b3441,
      })
      F.box(0, 3.836, -0.383, w, 0.206, 1.431, anthracite)
      F.box(0, 3.804, -0.201, w - 0.199, 0.067, 0.111, 0xffdb9c, -19)
      F.box(0, 0.087, -0.113, w, 0.417, 2.36, stone)
      F.box(0, 0.095, 1.244, w, 0.191, 0.576, stone)
      for (let s of [-1, 1]) F.box(s * (r - 0.124), -0.239, -0.436, 0.283, 4.073, 1.227, dark)
      for (let t = -1; t <= 1; t++) lights(q, t * 19.98, 3.831, 0.027, 13.153, 0.214)
      if (near) {
        for (let s of [-1, 1]) {
          F.tube([s * (r - 0.443), 0.69, 1.275], [s * 0.23, 0.69, 1.275], 0.034, aluminium)
          for (let x = 1; x < r; x += 1.533) F.pole(s * x, 0.247, 1.275, 0.676, 0.025, 0.025, aluminium, 4)
        }
        lettering(g, F, 'CENTRALNY DZIEKANAT', 4.221, 3.959, 0.034, 0.391, light, 0.057, 0x9ca5a5)
      }
    } else
      curtain(q, -r, r, -0.824, 3.97, {
        count: Math.max(3, slots * 2),
        m: dark,
        line: 2.899,
        z: -0.013,
        tint: 0x263c43,
      })
    const base = 3.978
    if (front || i === 0 || i === 7) {
      const divisions = front ? 13 : 7
      for (let j = 0; j < divisions; j++) {
        const l = w * (j / divisions - 0.5),
          r = l + w / divisions
        if (j % 3 === 0 || j === divisions - 1) {
          panel(q, l, r, base, h, 0.0, 0x74757a, -37)
          if (near) joints(q, l, r, base, h, 1.706, 0.02, 0x373f45)
        } else {
          for (let n = 0; n < 3; n++) {
            const y = base + ((h - base) * n) / 3
            const t = base + ((h - base) * (n + 1)) / 3
            curtain(q, l, r, y, t, { count: 2, m: dark, line: t - 0.69, z: -0.137, tint: 0x2a3640 })
            F.box((l + r) * 0.5, t - 0.726, -0.032, r - l, 0.709, 0.088, 0x282e36)
          }
          F.box(l, base, -0.058, 0.114, h - base, 0.239, anthracite)
          F.box(r, base, -0.058, 0.114, h - base, 0.239, anthracite)
        }
      }
      if (near) for (let n = 0; n < 4; n++) F.panel(0, base + ((h - base) * n) / 3, 0.013, w, 0.029, dark)
    } else {
      for (let j = 0; j < 3; j++) {
        const y = base + ((h - base) * j) / 3,
          t = base + ((h - base) * (j + 1)) / 3
        curtain(q, -r, r, y, t, {
          count: Math.max(3, slots * 2),
          m: dark,
          line: t - 0.391,
          tint: 0x2c3640,
          live: true,
        })
        F.box(0, t - 0.127, 0.034, w, 0.147, 0.152, dark)
      }
    }
    coping(q, w, h, 0.032, dark)
  })
  const A = piece(g, B, near)
  flatBlock(A, -89.738, 69.112, 15.416, 7.128, h - 0.213, 2.255, light)
  flatBlock(A, -126.09, 71.274, 14.91, 7.438, h - 0.139, 1.565, stone)
  for (let i = 0; i < 5; i++) {
    const x = -122.101 + i * 6.418
    condenser(B, x, h - 0.049, 75.074, 2.426, near)
    B.box(x, h + 0.1, 72.934, 0.847, 0.761, 4.07, aluminium)
  }
  B.box(-108.883, h + 0.156, 71.948, 28.621, 0.735, 0.837, aluminium)
  for (let j = 0; j < 3; j++) B.box(-132.81 + j * 5.326, h + 0.037, 85.352, 0.991, 0.574, 10.132, stone)
  bridge(g, near, [-76.683, 74.145], [-45.061, 74.145], 3.765, 3.536, 3.213, true)
  for (const x of [-73.595, -48.418]) {
    B.box(x, -0.482, 74.145, 0.584, 4.382, 1.091, aluminium)
  }
}
export function core(g, b, d, near) {
  if (b.index === 37929) mainA(g, b, d, near)
  else if (b.index === 17) auditorium(g, b, d, near)
  else if (b.index === 50328) dean(g, b, near)
  else return false
  return true
}
