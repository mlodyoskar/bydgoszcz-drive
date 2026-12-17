import { lettering } from './villaText.js'
import {
  piece,
  campus,
  row,
  panel,
  coping,
  curtain,
  joints,
  side,
  pipe,
  ramp,
  lights,
  badge,
  roofPlate,
  flatBlock,
  solar,
  condenser,
  chalk,
  light,
  white,
  stone,
  aluminium,
  anthracite,
} from './fordonCampusForm.js'

const PI = Math.PI
const wings = {
  // local x, local z, span, depth, datum, parapet, stair-end sign
  35609: [-53.827, -52.857, 60.679, 16.371, 50.331, 15.683, 'B', 1],
  35610: [-54.586, -94.836, 60.478, 16.326, 51.358, 15.739, 'D', 1],
  35611: [-0.476, -73.202, 61.692, 16.606, 50.783, 15.736, 'C', 0],
  35612: [-0.471, -115.316, 61.721, 16.847, 51.397, 15.576, 'E', 0],
  35613: [54.149, -53.07, 61.202, 16.411, 50.261, 15.791, 'G', -1],
  35614: [54.113, -94.817, 61.071, 16.457, 51.232, 15.765, 'F', -1],
}
const links = {
  35615: [-28.984, -105.01, 4.781, 5.622, 51.368, 3.892],
  35616: [28.378, -104.82, 4.091, 5.42, 51.308, 14.814],
  35617: [28.19, -83.883, 3.961, 5.371, 51.129, 14.674],
  35618: [28.548, -62.891, 3.673, 5.512, 50.439, 4.039],
  35619: [28.588, -41.754, 3.529, 6.486, 50.113, 3.929],
  35620: [-28.023, -42.14, 3.775, 6.721, 50.042, 3.928],
  35621: [-28.784, -62.882, 4.855, 5.611, 50.657, 14.776],
  35622: [-28.604, -83.879, 3.782, 5.239, 51.237, 14.637],
}
export const wingIds = new Set([
  ...Object.keys(wings).map(Number),
  ...Object.keys(links).map(Number),
  66700,
  66701,
  35623,
  37894,
])

function canopy(q, x, y, w, z = 0.0, r = 1.676) {
  const { F } = q
  F.box(x, y, z + r * 0.5, w, 0.173, r, anthracite)
  F.box(x, y - 0.04, z + r * 0.516, w - 0.16, 0.058, r * 0.91, light)
  for (let s of [-1, 1]) {
    const u = x + s * (w * 0.5 - 0.266)
    F.tube([u, y + 0.956, z], [u, y + 0.091, z + r - 0.165], 0.028, aluminium, 5)
    F.box(u - s * 0.45, y - 0.079, z + r * 0.45, 0.543, 0.048, 0.114, 0xfff0cc, -19)
  }
  lights(q, x, y - 0.045, z + r, 4.7, 0.276)
}
function end(q, w, h, name, entrance = false) {
  const { F, g, near } = q,
    r = w * 0.5
  // Narrow landing windows down the centre of the nearly blank stair wall.
  const n = 4.023
  panel(q, -r, -n, -0.927, h, 0, chalk)
  panel(q, n, r, -0.927, h, 0, chalk)
  panel(q, -r, -n, -0.93, 0.36, 0.025, stone, 53)
  panel(q, n, r, -0.93, 0.36, 0.025, stone, 53)
  for (let p of [-n, n]) F.box(p, 0.376, 0.064, 0.167, h - 0.396, 0.169, light)
  const c = entrance ? 2 : 1
  for (let i = 0; i < 4; i++) {
    const y = (h * i) / 4,
      t = (h * (i + 1)) / 4
    if (i === 0 && entrance) {
      panel(q, -n, n, -0.812, 0.287, 0, stone, 53)
      curtain(q, -n, n, 0.287, t, { z: -0.184, count: 6, m: aluminium, entry: 2, depth: 1.923 })
      for (let p of [-n, n]) F.box(p, 0.24, -0.097, 0.161, t - 0.187, 0.227, chalk)
      canopy(q, 0, 3.048, 4.921)
      F.box(0, -0.214, 0.387, 4.913, 0.505, 0.998, light)
      F.box(0, -0.278, 1.077, 5.057, 0.412, 0.493, stone)
      if (near) ramp(F, 3.424, 0.284, 0.011, 1.395, 3.466, 0.399)
      if (near) badge(q, 4.994, 2.184, 0.057, 1.291, 'PBS')
    } else
      row(q, -n, n, i ? y : -0.866, t, c, {
        width: c === 2 ? 2.104 : 1.989,
        sill: i ? 1.132 : 1.851,
        parts: 2,
        frame: white,
      })
  }
  coping(q, w, h)
  if (near) {
    lettering(g, F, name, 5.951, h - 2.318, 0.023, 1.433, 0x525552, 0.061, 0x444948)
    pipe(F, -r + 0.216, h)
    F.box(-r + 1.433, 3.12, 0.154, 1.002, 0.154, 0.456, light)
  }
}
function wing(g, id, near) {
  const [x, z, w, d, y, h, name, stair] = wings[id]
  g.base = y
  const B = campus(g).compose(x, z)
  const q = piece(g, B, near),
    r = w * 0.5
  for (const sign of [-1, 1]) {
    const A = B.compose(0, sign * d * 0.5, sign === 1 ? 0 : PI),
      Q = piece(g, A, near)
    const offset = stair * sign
    const l = -r + (offset === -1 ? 4.7 : 0),
      e = r - (offset === 1 ? 4.7 : 0)
    const count = stair ? 17 : 19
    for (let i = 0; i < 4; i++) {
      const b = (i * h) / 4,
        t = ((i + 1) * h) / 4
      row(Q, l, e, i ? b : -0.882, t, count, {
        sill: i ? 0.943 : 1.871,
        head: i === 3 ? 1.059 : 0.89,
        width: 2.136,
        wall: name === 'C' || name === 'E' ? 0xfffdf8 : chalk,
        frame: white,
        base: i ? 0 : 0.433,
        transom: 0.41,
      })
      if (near) {
        joints(Q, l, e, t - 0.761, t - 0.131, (e - l) / count)
        A.panel((l + e) * 0.5, t - 0.051, 0.012, e - l, 0.019, 0xd7d4ce)
      }
    }
    if (stair) {
      const a = offset > 0 ? e : -r,
        b = offset > 0 ? r : l
      panel(Q, a, b, -0.882, h)
      panel(Q, a, b, -0.882, 0.431, 0.027, stone, 53)
      for (let i = 0; i < 4; i++) {
        const u = (a + b) * 0.5,
          t = (i * h) / 4 + 1.192
        A.panel(u, t, 0.018, 0.524, 0.211, aluminium)
        if (near) for (let k = 0; k < 4; k++) A.panel(u, t + k * 0.047 + 0.017, 0.032, 0.454, 0.022, anthracite)
      }
    }
    coping(Q, w, h)
    if (near) {
      for (const p of [l + 0.197, e - 0.181]) pipe(A, p, h)
      for (let n = 1; n < 4; n++) {
        const u = l + ((e - l) * Math.round((count * n) / 4)) / count
        A.panel(u, 0.434, 0.012, 0.043, h - 0.602, 0xcacbc6)
      }
      for (let n = 0; n < 3; n++) {
        const u = l + ((e - l) * (1.731 + 5 * n)) / count
        A.box(u, 2.944, 0.112, 0.419, 0.173, 0.238, light)
        A.panel(u, 2.978, 0.237, 0.352, 0.103, white, -19)
      }
    }
  }
  for (const s of [-1, 1]) {
    const A = side(q, s, r)
    end(A, d, h, name, s === 1 && (name === 'E' || name === 'G'))
  }
  roofPlate(B, 0, 0, w, d, h - 0.042)
  if (stair) {
    const u = stair * (r - 2.632)
    flatBlock(q, u, 1.634, 5.142, 7.636, h - 0.073, 2.975, chalk)
    B.box(u, h + 0.32, 5.483, 1.126, 2.061, 0.132, aluminium)
    B.panel(u, h + 0.519, 5.557, 0.931, 1.678, anthracite)
  }
  // A pair of rows of exhaust cowls on each flat roof.
  for (let i = 0; i < (near ? 16 : 6); i++) {
    let u = (w - 9.663) * ((i + 0.5) / (near ? 16 : 6) - 0.5)
    for (const s of [-1, 1]) {
      const v = s * 2.176
      B.box(u, h - 0.065, v, 0.55, 0.491, 0.431, 0xd8d9d4)
      B.box(u, h + 0.409, v, 0.622, 0.096, 0.52, 0xa0a3a1)
      if (near) {
        B.pole(u, h + 0.487, v, 0.184, 0.146, 0.124, aluminium, 6)
        B.pole(u, h + 0.663, v, 0.097, 0.192, 0.189, anthracite, 6)
      }
    }
  }
  if (name === 'F' || name === 'G') {
    for (let i = 0; i < 2; i++) solar(B, 0.471, h, i ? 5.691 : -5.615, 49.41, 2.293, near ? 29 : 9)
  }
  if (near) {
    condenser(B, -13.7, h, -0.337)
    condenser(B, 8.514, h, 0.0)
  }
}
function link(g, id, near) {
  const [x, z, w, d, y, h] = links[id]
  g.base = y
  const B = campus(g).compose(x, z)
  const q = piece(g, B, near)
  const n = h > 7 ? 4 : 1
  for (const s of [-1, 1]) {
    const A = side(q, s, w * 0.5)
    for (let i = 0; i < n; i++) {
      const y = (i * h) / n,
        t = ((i + 1) * h) / n
      row(A, -d * 0.5, d * 0.5, i ? y : -0.893, t, 1, {
        sill: i ? 0.993 : 1.856,
        width: d - 0.828,
        parts: 3,
        head: 0.714,
      })
    }
    coping(A, d, h)
  }
  roofPlate(B, 0, 0, w, d, h)
}
function corridor(g, id, near) {
  // Use the two apertures of the survey's actual passage polygons.
  const east = id === 37894
  const w = east ? 65.812 : 28.783,
    d = east ? 2.914 : 4.108,
    h = east ? 7.275 : 8.984
  const M = campus(g)
  const B = east ? M.compose(80.341, -11.302, -PI * 0.5 - 0.014) : M.compose(-93.117, -5.117, 0.02)
  g.base = east ? 49.113 : 49.512
  const open = east ? 12.153 : -3.961
  const low = east ? 3.428 : 3.331
  for (const s of [-1, 1]) {
    const A = B.compose(0, s * d * 0.5, s > 0 ? 0 : PI),
      q = piece(g, A, near)
    const u = open * s
    for (const [a, b] of [
      [-w * 0.5, u - 2.294],
      [u + 2.294, w * 0.5],
    ]) {
      panel(q, a, b, -1.152, low)
      panel(q, a, b, -1.152, 0.361, 0.028, stone, 53)
      if (b - a > 14) {
        const l = a + 2.53,
          r = b - 2.915
        A.panel((l + r) * 0.5, 1.613, 0.012, r - l, 0.957, 0x34485a, -22)
        if (near) for (let j = 0; j < r - l; j += 1.266) A.box(l + j, 1.614, 0.054, 0.072, 0.946, 0.127, white)
      }
    }
    row(q, -w * 0.5, w * 0.5, low, h, Math.round(w / 8.141), {
      width: east ? 6.193 : 5.824,
      sill: 1.284,
      head: east ? 1.176 : 2.353,
      parts: 5,
      transom: 0.34,
    })
    coping(q, w, h)
    for (let x of [u - 2.316, u + 2.316]) A.box(x, -0.62, 0.017, 0.221, low + 0.676, 0.184, light)
  }
  B.box(open, low - 0.056, 0, 4.734, 0.131, d, light)
  for (let s of [-1, 1]) B.compose(s * w * 0.5, 0, PI * 0.5).panel(0, -0.947, 0.0, d, h + 0.943, chalk, -37)
  roofPlate(B, 0, 0, w, d, h - 0.016)
  if (!east && near) {
    B.tube([-w * 0.5, h + 0.13, 0], [w * 0.5, h + 0.13, 0], 0.207, aluminium, 8)
  }
}
function hallH(g, near) {
  g.base = 51.93
  const B = campus(g),
    q = piece(g, B, near)
  // Four high laboratories, lower connecting bays, and an eastern spine.
  for (let i = 0; i < 4; i++) {
    const v = -144.757 - i * 23.997
    const y = 11.471 + (i === 3 ? 0.363 : 0)
    flatBlock(q, -54.181, v, 48.638, 18.958, -1.485, y + 1.485)
    const W = B.compose(-78.496, v, PI * 0.5)
    W.panel(0, 5.957, 0.056, 15.916, 3.117, 0x4d6370, -21)
    if (near) for (let k = -5; k <= 5; k++) W.box(k * 1.381, 5.919, 0.089, 0.092, 3.131, 0.186, white)
    for (let s of [-1, 1]) {
      const A = B.compose(-54.176, v + s * 9.503, s === 1 ? 0 : PI)
      const R = piece(g, A, near)
      const outside = (i === 0 && s === 1) || (i === 3 && s === -1)
      curtain(R, -20.622, 20.659, 7.516, 10.278, { z: 0.025, count: 24, line: 8.954, m: aluminium, live: true })
      A.box(0, 7.301, 0.165, 41.674, 0.194, 0.317, stone)
      coping(R, 48.622, y)
      if (outside) {
        for (let n = 0; n < 5; n++) {
          const x = -17.586 + n * 8.789
          A.panel(x, 1.323, 0.013, 6.539, 2.215, 0x4a6170, -21)
          if (near) {
            A.box(x, 1.259, 0.069, 6.674, 0.107, 0.223, light)
            for (let j = -2; j <= 2; j++) A.box(x + j * 1.284, 1.318, 0.064, 0.082, 2.25, 0.126, white)
            A.box(x, 2.766, 0.055, 6.565, 0.091, 0.114, white)
          }
        }
      }
      if (near) {
        joints(R, -23.953, 23.953, 4.146, 7.154, 3.016)
        pipe(A, -23.885, y)
        pipe(A, 23.885, y)
      }
    }
    if (i === 0 || i === 2)
      for (let j = -1; j < 2; j++) solar(B, -55.296, y, v + j * 3.017, 36.57, 2.742, near ? 23 : 9)
    if (near) for (let j = 0; j < 3; j++) condenser(B, -46.357 - 9.385 * j, y, v + 6.224)
    if (i !== 3) {
      flatBlock(q, -48.064, v - 11.993, 36.537, 5.307, -1.548, 7.504)
      flatBlock(q, -72.461, v - 11.993, 12.284, 5.363, -1.522, 11.551)
    }
  }
  const h = 9.819
  const A = B.compose(-20.548, -180.739, -PI * 0.5)
  const Q = piece(g, A, near)
  roofPlate(B, -25.254, -180.739, 9.512, 90.841, h)
  for (let s of [-1, 1]) {
    A.compose(s * 45.44, -4.749, PI * 0.5).panel(0, -1.546, 0, 9.534, h + 1.553, chalk, -37)
  }
  // The glazed stair at the south entrance stands out against the pale hall.
  panel(Q, -45.42, 45.42, 8.591, h)
  for (const [l, r] of [
    [-45.42, -42.826],
    [-33.281, -3.767],
    [3.77, 33.313],
    [42.812, 45.42],
  ]) {
    if (r - l < 5) panel(Q, l, r, -1.419, 8.598)
    else {
      row(Q, l, r, 4.344, 8.596, 5, { sill: 1.265, width: 4.535, head: 1.281, parts: 4 })
      row(Q, l, r, -1.272, 4.344, 5, { sill: 2.928, width: 4.423, head: 0.98, parts: 4, base: 0.381 })
    }
  }
  for (let x of [-38.053, 0, 38.065]) {
    const half = x ? 4.772 : 3.779
    const y = 0.244 + x * 0.019
    panel(Q, x - half, x + half, -1.615, y, 0, stone, 53)
    curtain(Q, x - half, x + half, y, 4.382, { entry: 2, count: 6, z: -0.119, m: aluminium, depth: x ? 1.565 : 0 })
    curtain(Q, x - half, x + half, 4.382, 8.601, { count: 6, z: -0.118, m: aluminium, line: 6.944, live: true })
    for (const t of [-1, 1]) A.box(x + t * half, y, -0.066, 0.191, 8.588 - y, 0.276, light)
    canopy(Q, x, y + 2.865, 4.962)
    if (near) ramp(A, x, y + 0.015, 0, 3.864, 2.555, 0.402)
  }
  lettering(g, A, 'H', -44.05, 7.157, 0.034, 1.606, anthracite, 0.074, aluminium)
  coping(Q, 90.841, h)
}
function hallI(g, near) {
  g.base = 50.147
  const B = campus(g),
    q = piece(g, B, near)
  const blocks = [
    [-185.48, -30.986, 60.769, 17.432, 10.293],
    [-185.47, -10.65, 60.741, 23.39, 6.867],
    [-138.21, -11.981, 33.471, 37.816, 6.677],
    [-113.035, -20.778, 18.418, 20.197, 9.933],
    [-114.835, -5.093, 15.94, 11.546, 8.622],
    [-114.84, 7.733, 16.494, 16.183, 10.327],
  ]
  for (const [x, z, w, d, h] of blocks) {
    flatBlock(q, x, z, w, d, -1.4, h + 1.4, 0xf5f2e6)
    const high = h > 7.23
    for (let s of [-1, 1]) {
      const A = B.compose(x, z + s * d * 0.5, s > 0 ? 0 : PI)
      const Q = piece(g, A, near)
      curtain(Q, -w * 0.5 + 1.926, w * 0.5 - 1.926, h - 3.316, h - 1.16, {
        z: 0.016,
        count: Math.max(3, Math.round(w / 1.717)),
        m: aluminium,
        line: h - 1.897,
      })
      coping(Q, w, h)
      if (!near) continue
      const n = Math.floor(w / 4.089)
      for (let i = 0; i < n; i++) {
        const u = w * ((i + 0.5) / n - 0.5)
        A.panel(u, 1.079, 0.024, 2.427, 1.81, 0x476475, -21)
        A.panel(u, 2.216, 0.056, 2.443, 0.064, white)
        A.panel(u, 1.078, 0.041, 0.067, 1.82, white)
      }
      pipe(A, -w * 0.5 + 0.327, h)
    }
    if (near && high) condenser(B, x, h, z)
  }
  const A = B.compose(-114.847, 15.847)
  lettering(g, A, 'I', 6.311, 7.419, 0.023, 1.56, anthracite, 0.082)
  canopy(piece(g, A, near), 0, 3.286, 5.386, 0.021, 1.13)
  A.panel(0, 0.023, 0.047, 3.761, 2.723, 0x364856, -22)
  A.box(0, 0.0, 0.091, 0.067, 2.716, 0.121, light)
}
export function wingsBuilding(g, id, near) {
  if (wings[id]) wing(g, id, near)
  else if (links[id]) link(g, id, near)
  else if (id === 66700) hallH(g, near)
  else if (id === 66701) hallI(g, near)
  else corridor(g, id, near)
}
