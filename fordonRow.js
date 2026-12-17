import { bush } from './wood.js'
import { along, flag } from './masonry.js'
import { pediment, casing, arched } from './classic.js'
import { lerp } from './util.js'
import {
  joinery,
  number,
  band,
  blocks,
  downpipe,
  storey,
  balcony,
  roof,
  dormer,
  chimney,
  cream,
  limestone,
  iron,
  tile,
  warm,
} from './fordonRelief.js'

// Street endpoints, depth, pavement, cornice and ridge in the local city
// survey. Nos. 5 and 6 are separate polygons under one continuous elevation.
const frontages = {
  10896: null,
  10907: [11669.89, -2740.289, 11674.99, -2725.307, 11.38, 39.008, 9.289, 11.459],
  10908: [11675.17, -2725.59, 11680.331, -2709.32, 11.32, 39.145, 9.117, 11.388],
  10943: [11594.09, -2721.521, 11588.198, -2739.901, 12.436, 39.024, 4.629, 10.135],
  10931: [11597.92, -2706.316, 11593.556, -2720.849, 11.798, 39.046, 8.678, 12.13],
  10928: [11603.29, -2692.521, 11597.891, -2706.31, 7.126, 39.151, 5.453, 10.192],
  10936: [11607.473, -2680.191, 11603.22, -2692.709, 11.263, 39.086, 4.041, 9.201],
  9095: [11668.293, -2690.786, 11641.124, -2680.506, 13.691, 38.687, 13.158, 13.467],
  9094: [11693.387, -2699.297, 11668.232, -2690.766, 13.97, 38.786, 10.192, 11.09],
  9532: [11634.411, -2677.614, 11623.207, -2672.955, 11.189, 38.382, 10.394, 14.372],
  9545: [11623.225, -2672.91, 11609.673, -2666.759, 11.274, 38.437, 9.482, 15.071],
}
export const squareLots = new Set(Object.keys(frontages).map(Number))
const body = {
  10907: 0xfff5ec,
  10908: 0xfff9df,
  10943: 0xffebbd,
  10931: 0xd9c4a8,
  10928: 0xd7d1cb,
  10936: 0xffecd3,
  9095: 0xf7a182,
  9094: 0xf2e5d3,
  9532: 0xc2cbcd,
  9545: 0xffedcb,
}
const dark = 0x5c392c
function rear(f, create, depth, id, top) {
  const F = f.F,
    w = f.l,
    r = w * 0.5,
    h = top
  const close = id === 10931 || id === 10928 || id === 10907
  const floor = h > 11.31 ? 3 : h > 6.48 ? 2 : 1
  for (const s of [-1, 1]) {
    const side = create(F.compose(s * r, -depth * 0.5, -s * Math.PI * 0.5), depth, h)
    const blank =
      close ||
      (id === 9545 && s === -1) ||
      (id === 9532 && s === 1) ||
      (id === 10908 && s === -1) ||
      (id === 10943 && s === -1)
    if (blank) {
      side.fill(-depth * 0.5, depth * 0.5, -0.781, h)
      continue
    }
    if (id === 9095 && s === 1) {
      mural(side)
      continue
    }
    for (let j = 0; j < floor; j++) {
      const y = (j * h) / floor,
        Y = ((j + 1) * h) / floor
      const centers = id === 9095 || id === 9094 ? [-3.117, 2.907] : [-depth * 0.261, 0, depth * 0.26]
      const openings = centers.map((x) => [
        x,
        1.187,
        y + 0.964,
        Math.min(y + 2.924, Y - 0.723),
        { casing: id === 10908 ? 0.03 : 0.081 },
      ])
      storey(side, j ? y : -0.811, Y, openings, j ? 0 : 0.399)
    }
    band(side, h - 0.213)
  }
  const back = create(F.compose(0, -depth, Math.PI), w, h)
  const n = Math.max(3, Math.floor(w / 3.251))
  for (let i = 0; i < floor; i++) {
    const y = (i * h) / floor,
      Y = ((i + 1) * h) / floor
    const windows = Array.from({ length: n }, (_, j) => {
      const x = lerp(-r, r, (j + 0.5) / n)
      return [
        x,
        1.214,
        y + 0.957,
        Y - 0.973,
        { casing: 0.041, door: i === 0 && j === 1 && id !== 9094 && id !== 9095 },
      ]
    })
    storey(back, i ? y : -0.811, Y, windows, i ? 0 : 0.39)
  }
}
function cornice(f, y = f.h - 0.171) {
  band(f, y, 0.149, 0.213)
  band(f, y - 0.339, 0.075, 0.09, limestone, false)
  if (!f.detail) return
  const n = Math.round(f.l / 0.46)
  for (let i = 0; i < n; i++) {
    const x = f.l * ((i + 0.5) / n - 0.5)
    f.block(x - 0.063, x + 0.063, y - 0.193, y - 0.059, 0, 0.137, cream)
  }
}
function westFour(f, d, peak) {
  const { F, l, h, detail } = f
  const shop = { shop: 82, sign: 82, frame: 0x705038 }
  const cuts = [
    [-7.172, 3.822, 0.453, 3.33, shop],
    [-3.833, 1.33, 0, 3.038, { door: true }],
    [-0.871, 3.421, 0.551, 3.37, { shop: 82 }],
    [2.043, 1.321, 0.0, 3.207, { door: true }],
    [5.542, 4.488, 0.644, 3.468, { shop: 1 }],
    [8.704, 1.336, 0.932, 3.253, { frame: dark }],
  ]
  storey(f, -0.674, h, cuts, 0.372)
  band(f, 3.97, 0.111, 0.139, 0xeed6aa)
  band(f, h - 0.194)
  for (let u of [-6.363, -0.11, 5.934]) {
    dormer(F, u, h + 1.068, -1.13, 2.054, 1.854, 0.598, 0xf2dcad, detail, true)
  }
  roof(f, d, [
    [0.169, h],
    [-d * 0.511, peak],
    [-d - 0.161, h],
  ])
  chimney(F, 3.124, peak, -d * 0.489)
  chimney(F, -5.192, peak, -d * 0.473)
  downpipe(f, l * 0.5 - 0.164)
  number(f, -2.715, 2.133)
}
function westThree(f, d, peak) {
  const { F, l, h, detail } = f,
    r = l * 0.5
  const a = [-6.168, -4.111, -1.149, 1.153, 4.114, 6.169]
  storey(
    f,
    -0.729,
    4.158,
    [
      [-5.073, 3.984, 0.348, 3.549, { shop: 114, sign: 114, frame: iron }],
      [-1.183, 1.466, 0.0, 3.234, { door: true }],
      [1.223, 1.407, 0.978, 3.321, { squares: true }],
      [4.131, 1.345, 0.141, 3.321, { door: true }],
      [6.179, 1.354, 0.878, 3.334, { squares: true }],
    ],
    0.368,
  )
  storey(
    f,
    4.158,
    h,
    a.map((x, i) => [
      x,
      1.29,
      i === 1 || i === 4 ? 4.264 : 5.091,
      7.543,
      { floor: i === 1 || i === 4, squares: true, casing: 0.137 },
    ]),
  )
  for (const u of [-r + 0.287, -2.667, 2.667, r - 0.293]) {
    blocks(f, u, 0.361, 8.561, 0.577, 0.463)
  }
  band(f, 4.041, 0.262, 0.074)
  band(f, 8.376, 0.119, 0.172)
  for (const s of [-1, 1]) {
    balcony(f, s * 5.106, 4.214, 4.244, 1.08)
    dormer(F, s * 5.174, h + 0.392, -0.573, 1.351, 1.623, 0.631, 0xb3937b, detail, true, dark)
  }
  // Central two-window wall dormer breaks through the street eave.
  const A = F.compose(0, 0.134)
  A.box(0, h - 0.196, -1.446, 5.916, 2.999, 2.742, 0xd9c4a8, -37)
  for (const x of [-1.158, 1.158]) {
    A.panel(x, h + 0.332, -0.038, 1.244, 1.981, 0x40525c, -21)
    casing(A, x, h + 0.334, 0.02, 1.257, 1.987, 0, 0.112, cream)
    A.box(x, h + 0.233, 0.031, 1.648, 0.119, 0.253, cream)
    A.panel(x, h + 0.306, 0.046, 0.075, 2.046, cream)
    A.panel(x, h + 1.671, 0.053, 1.241, 0.077, cream)
  }
  A.box(-2.659, h - 0.098, 0.019, 0.517, 2.931, 0.097, cream)
  A.box(2.659, h - 0.098, 0.019, 0.517, 2.931, 0.097, cream)
  pediment(A, 0, h + 2.816, 0.099, 6.061, 1.591, cream, 0xe1ceba)
  arched(A, 0, h + 2.879, 0.112, 0.78, 0.071, 0.385, 0x997e70)
  casing(A, 0, h + 2.876, 0.125, 0.78, 0.071, 0.385, 0.096, cream)
  A.pitch(0, 0.035, -4.669, 3.113, h + 2.834, 1.673, tile, 54, 4.08, 0xb3836d)
  roof(
    f,
    d,
    [
      [0.157, h],
      [-2.219, peak],
      [-d - 0.146, h],
    ],
    2,
  )
  chimney(F, -4.667, peak, -2.415)
  downpipe(f, r - 0.127)
  downpipe(f, -r + 0.193)
  number(f, -2.201, 2.164)
}
function westTwo(f, d, peak) {
  const { F, l, h } = f
  storey(
    f,
    -0.721,
    h,
    [
      [-5.681, 2.414, 0.419, 3.449, { shop: 1, frame: 0x594e46 }],
      [-3.239, 1.151, 0, 3.284, { door: true }],
      [0.184, 3.673, 0.57, 3.292, { shop: 118, sign: 118, frame: 0xf2f1e7 }],
      [3.827, 1.448, 0.0, 3.321, { door: true }],
      [6.104, 1.468, 1.182, 3.425, { casing: 0.065 }],
    ],
    0.498,
  )
  band(f, 3.982, 0.133, 0.169, limestone)
  band(f, h - 0.226)
  for (const x of [-5.37, -2.052, 1.681, 5.464]) {
    F.poly(
      [
        [x - 0.541, h + 0.782, -0.422],
        [x + 0.541, h + 0.782, -0.422],
        [x + 0.541, h + 1.872, -1.238],
        [x - 0.541, h + 1.872, -1.238],
      ],
      0x586579,
      -22,
    )
  }
  roof(f, d, [
    [0.173, h],
    [-d * 0.487, peak],
    [-d - 0.163, h],
  ])
  chimney(F, -3.17, peak, -d * 0.503)
  downpipe(f, l * 0.5 - 0.183)
  number(f, 2.534, 2.246)
}
function westOne(f, d, peak) {
  const { F, l, h, detail } = f
  const cuts = [
    [-4.963, 1.239, 0.981, 2.968, { frame: warm }],
    [-2.779, 1.411, 0.116, 3.055, { door: true }],
    [0.34, 3.513, 0.773, 2.974, { shop: 79, sign: 79 }],
    [3.544, 1.214, 0.239, 3.047, { door: true }],
    [5.557, 1.274, 0.937, 3.023, { frame: warm }],
  ]
  storey(f, -0.712, h, cuts, 0.421)
  band(f, h - 0.236, 0.127, 0.144)
  dormer(F, -2.062, h + 1.141, -1.309, 1.781, 1.476, 0.692, 0xd6ac8c, detail, true, dark)
  roof(f, d, [
    [0.172, h],
    [-d * 0.5, peak],
    [-d - 0.167, h],
  ])
  chimney(F, 2.155, peak, -d * 0.5)
  downpipe(f, -l * 0.5 + 0.188)
  number(f, 2.316, 2.151)
}
function eastBrick(f, d, peak) {
  const { F, l, h, detail } = f,
    r = l * 0.5
  const a = [-6.604, -3.763, -2.029, 0, 2.028, 3.787, 6.573]
  const light = { frame: 0xfffef2, casing: 0.109, arch: 0.101, crest: true }
  const ground = a.map((x, i) => [x, i % 3 === 0 ? 1.247 : 1.074, 1.057, 3.847, { ...light, arch: 0.139 }])
  ground[3] = [0, 1.954, 0, 3.801, { door: true }]
  storey(f, -0.731, 4.592, ground, 0.824)
  storey(
    f,
    4.592,
    h,
    a.map((x, i) => [
      x,
      i === 3 ? 1.269 : i === 0 || i === 6 ? 1.248 : 1.014,
      i === 3 ? 4.714 : 5.487,
      7.897,
      { ...light, floor: i === 3 },
    ]),
  )
  for (const x of [-r + 0.174, -5.169, 5.169, r - 0.187]) blocks(f, x, 0.739, 8.937, 0.397, 0.377)
  f.course(-r, -1.009, 0.689, 0.832, -0.014, 0.151, cream)
  f.course(1.009, r, 0.689, 0.832, -0.014, 0.151, cream)
  band(f, 4.371, 0.206, 0.191)
  band(f, 5.227, 0.092, 0.127)
  cornice(f, h - 0.239)
  for (const s of [-1, 1]) {
    const x = s * 6.57
    const P = F.compose(x, 0.078)
    P.relief(
      [
        [-1.289, h - 0.264],
        [-1.289, h + 0.427],
        [0, h + 3.377],
        [1.289, h + 0.427],
        [1.289, h - 0.264],
      ],
      0.104,
      -1.305,
      0xf3ddcc,
      -31,
    )
    P.pitch(0, 0.157, -2.859, 1.357, h + 0.332, 3.18, tile, 54, 3.68, 0x754533)
    P.disk(0, h + 0.836, 0.136, 0.397, cream, 19)
    P.disk(0, h + 0.836, 0.157, 0.257, iron, 18, -22)
    P.box(0, h + 0.589, 0.173, 0.041, 0.508, 0.077, cream)
    P.box(0, h + 0.81, 0.173, 0.498, 0.04, 0.077, cream)
    for (const sign of [-1, 1]) {
      const u = sign * 1.217
      P.box(u, h - 0.037, 0.11, 0.364, 0.76, 0.313, cream)
      P.pole(u, h + 0.616, 0.114, 0.331, 0.143, 0.03, limestone, 8)
      P.tube([u, h + 0.371, 0.158], [0, h + 3.398, 0.158], 0.076, cream, 4)
      if (detail)
        for (let k = 0; k < 8; k++) {
          const t = (k + 0.5) / 8
          P.box(u * (1 - t), h + 0.338 + t * 3.062, 0.129, 0.146, 0.146, 0.134, limestone)
        }
    }
    P.pole(0, h + 3.265, 0.132, 0.467, 0.122, 0.021, cream, 7)
    pediment(F, x, 8.159, 0.176, 1.764, 0.298, cream, 0xbdb19e)
  }
  for (const x of [-3.031, 0, 3.031]) {
    dormer(F, x, h + 0.32, -0.181, 1.121, 1.509, 0.842, 0xe8e1d6, detail, true, cream)
    F.pole(x, h + 2.596, -0.31, 0.418, 0.041, 0.018, iron, 6)
  }
  balcony(f, 0, 4.653, 2.771, 1.247)
  if (detail) {
    for (const s of [-1, 1]) {
      const u = s * 2.186
      F.box(u, 0.012, 0.331, 1.731, 0.478, 0.616, 0x90604b, -33)
      F.box(u, 0.481, 0.331, 1.804, 0.089, 0.696, 0xc28360)
      F.box(u, 0.552, 0.332, 1.611, 0.03, 0.537, 0x564835)
      if (f.plants)
        for (let k = 0; k < 4; k++) {
          const [x, y, z] = F.P(u - 0.647 + 0.432 * k, 0.535, 0.331)
          bush(f.plants, x, f.g.base + y, z, 0.688, 0.647, 4, 0xb7d194, k + 2)
          if (k % 2 === 0) bush(f.plants, x, f.g.base + y + 0.347, z, 0.477, 0.441, 7, 0xf2beb4, k + 1)
        }
    }
    const sign = f.d.fordonLabels?.cafe || 83
    F.box(-1.391, 2.122, 0.048, 0.727, 0.946, 0.162, cream)
    F.panel(-1.391, 2.412, 0.136, 0.656, 0.172, 0xffffff, sign)
    F.box(1.383, 2.144, 0.046, 0.638, 0.863, 0.165, iron)
    F.panel(1.381, 2.794, 0.145, 0.558, 0.113, 0xffffff, sign)
    for (let j = 0; j < 5; j++) F.panel(1.375, 2.26 + 0.098 * j, 0.139, 0.389 + 0.039 * (j % 3), 0.013, 0xb6b295)
  }
  roof(
    f,
    d,
    [
      [0.149, h],
      [-1.555, peak],
      [-d - 0.163, h],
    ],
    2,
  )
  chimney(F, -2.541, peak, -2.59)
  chimney(F, 4.336, peak - 0.566, -5.284)
  downpipe(f, -4.889)
  downpipe(f, 4.824)
  number(f, 1.371, 3.178)
}
function eastCorner(f, d, peak) {
  const { F, l, h, detail } = f
  const a = [-6.553, -3.625, -0.659, 2.368, 5.742]
  storey(
    f,
    -0.807,
    4.393,
    [
      [-6.508, 1.159, 1.054, 3.492, { frame: dark, casing: 0.191 }],
      [-3.712, 2.177, 0.724, 3.542, { shop: 83, frame: dark }],
      [-0.648, 1.514, 0.116, 3.537, { door: true }],
      [2.507, 1.986, 0.843, 3.498, { frame: dark, casing: 0.102, mesh: true }],
      [5.661, 2.351, 0.843, 3.491, { frame: dark, casing: 0.101, mesh: true }],
    ],
    0.799,
  )
  storey(
    f,
    4.393,
    h,
    a.map((x, i) => [x, 1.142, i === 1 ? 4.704 : 5.529, 7.787, { casing: 0.084, frame: dark, floor: i === 1 }]),
  )
  balcony(f, -3.626, 4.694, 2.766, 0.938, true)
  band(f, h - 0.362, 0.239, 0.216, limestone)
  blocks(f, -l * 0.5 + 0.373, 0.764, h - 0.388, 0.654, 0.434)
  blocks(f, l * 0.5 - 0.418, 0.762, h - 0.388, 0.792, 0.427)
  for (const x of [-5.464, -0.484, 4.792])
    dormer(F, x, h + 0.646, -0.326, 1.034, 1.131, 0.18, 0xe4cdb0, detail, false, dark)
  roof(
    f,
    d,
    [
      [0.171, h],
      [-1.472, peak],
      [-d - 0.143, h],
    ],
    2,
  )
  chimney(F, -3.123, peak, -1.756)
  downpipe(f, l * 0.5 - 0.252)
  number(f, 0.744, 2.188)
  if (detail) {
    F.box(l * 0.5 - 1.189, 3.737, 0.084, 1.589, 0.463, 0.177, cream)
    F.panel(l * 0.5 - 1.189, 3.772, 0.182, 1.522, 0.393, 0xffffff, f.d.fordonLabels?.rynek || 105)
  }
}

function southPair(f, d, peak, id) {
  const { F, l, h, detail } = f,
    r = l * 0.5,
    blue = id === 9532
  const columns = blue ? 4 : 5
  const a = Array.from({ length: columns }, (_, i) => lerp(-r + 0.224, r - 0.224, (i + 0.5) / columns))
  const y = blue ? 5.024 : 4.584
  const cuts = blue
    ? [
        [-4.149, 2.426, 0.615, 3.719, { shop: 114, sign: 114, frame: cream }],
        [-1.385, 1.51, 0.114, 3.682, { door: true }],
        [1.761, 3.434, 0.623, 3.673, { shop: 114, sign: 114, frame: cream }],
        [4.574, 1.549, 0.214, 3.682, { door: true }],
      ]
    : [
        [-5.737, 1.434, 1.265, 3.447, { casing: 0.067 }],
        [-2.882, 1.718, 0.814, 3.482, { shop: 77, frame: dark, sign: 128 }],
        [0, 1.519, 0.031, 3.345, { door: true }],
        [2.863, 1.606, 0.018, 3.182, { door: true }],
        [5.737, 1.427, 1.197, 3.446, { casing: 0.057 }],
      ]
  storey(f, -0.738, y, cuts, 0.452)
  storey(
    f,
    y,
    h,
    a.map((x) => [x, blue ? 1.39 : 1.318, y + 0.877, h - 1.355, { casing: 0.144, hood: true }]),
  )
  if (!blue) {
    blocks(f, -1.421, 0.476, 4.39, 0.591, 0.439, 0xefe1c9)
    F.box(-1.421, y - 0.09, 0.062, 0.547, h - y - 0.094, 0.193, cream)
    for (const s of [-1, 1]) F.box(s * 4.324, y - 0.058, 0.041, 0.396, h - y - 0.212, 0.144, 0xf7e9d5)
    dormer(F, -2.757, h + 0.336, -0.545, 2.229, 2.046, 0.696, 0xf0dcbf, detail)
  } else {
    for (const x of a) F.box(x, h - 0.989, 0.071, 1.822, 0.122, 0.221, cream)
    blocks(f, -r + 0.261, 0.379, h - 0.356, 0.453, 0.384, limestone)
  }
  band(f, y - 0.19, 0.18, 0.161)
  band(f, y - 0.42, 0.054, 0.096, limestone, false)
  cornice(f, h - 0.191)
  roof(f, d, [
    [0.168, h],
    [-d * 0.518, peak],
    [-d - 0.151, h],
  ])
  chimney(F, blue ? 0.369 : 2.021, peak, -d * 0.507)
  chimney(F, blue ? -4.781 : -5.651, peak, -d * 0.51)
  downpipe(f, -r + 0.129)
  downpipe(f, r - 0.142)
  number(f, blue ? 3.531 : 1.536, 2.483)
}
function panels(F, x, z, w, d, h, n) {
  const c = 0x8e9798
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < n; i++) {
      const u = x + w * ((i + 0.5) / n - 0.5),
        v = z + (j - 0.5) * d * 0.5
      const p = w / (2 * n) - 0.042,
        q = d * 0.25 - 0.034
      F.box(u, h - 0.037, v, p * 1.632, 0.276, 0.063, c)
      F.poly(
        [
          [u - p, h + 0.397, v - q],
          [u + p, h + 0.397, v - q],
          [u + p, h + 0.102, v + q],
          [u - p, h + 0.102, v + q],
        ],
        0x303f57,
        -22,
      )
      F.tube([u - p, h + 0.107, v + q], [u + p, h + 0.107, v + q], 0.022, c, 4)
    }
}
function mural(f) {
  const { F, h } = f
  const a = [-4.412, 0, 4.312]
  storey(
    f,
    -0.77,
    1.845,
    a.map((x) => [x, 1.019, 0.514, 1.682, { casing: 0.031, frame: iron }]),
    1.842,
  )
  for (let j = 0; j < 3; j++) {
    const y = 1.845 + j * 3.763
    storey(
      f,
      y,
      y + 3.786,
      [-0.024, 5.491].map((x) => [x, 1.068, y + 0.694, y + 2.996, { casing: 0.09, frame: dark, mesh: true }]),
    )
  }
  f.fill(-f.l * 0.5, f.l * 0.5, 12.481, h + 0.014, cream, -37, 0.034)
  for (let i = 0; i < 32; i++) F.box(-6.595 + i * 0.424, 12.321, 0.037, 0.164, 0.391, 0.094, cream)
  // Painted frames described by geometry. The two reliefs are original
  // ornaments in the ochre-and-cream palette of the restored elevation.
  for (const x of [-3.724, 3.107]) {
    const y = 3.116,
      z = 0.087,
      w = 3.293
    F.panel(x, y, z, w, 7.46, 0xab644a, -37)
    F.panel(x, y + 0.155, z + 0.014, w - 0.331, 7.156, 0xb87e64)
    for (const p of [-1, 1]) F.box(x + p * w * 0.5, y - 0.133, z, 0.227, 7.71, 0.16, cream)
    F.box(x, y - 0.189, z, w + 0.28, 0.23, 0.192, cream)
    F.box(x, 10.451, z, w + 0.424, 0.171, 0.194, cream)
    F.box(x, 10.713, z, w - 0.193, 0.294, 0.154, limestone)
    F.disk(x, 8.52, 0.118, 0.991, 0xe6bba1, 20)
    F.disk(x, 8.52, 0.13, 0.863, 0xbc765a, 20)
    if (f.detail) {
      for (let j = 0; j < 8; j++) {
        const a = j * Math.PI * 0.25
        F.disk(x + 0.471 * Math.sin(a), 8.52 + 0.471 * Math.cos(a), 0.143, 0.224, 0xdeb294, 8)
      }
      for (const p of [-1, 1]) {
        F.tube([x, 3.827, 0.174], [x + p * 0.65, 7.364, 0.174], 0.046, 0xe3b695, 4)
        for (let i = 0; i < 6; i++)
          F.poly(
            [
              [x + p * (0.08 + i * 0.1), 4.377 + i * 0.476, 0.166],
              [x + p * (0.684 + i * 0.095), 4.764 + i * 0.476, 0.166],
              [x + p * (0.351 + i * 0.1), 4.763 + i * 0.476, 0.166],
            ],
            0xe3b695,
          )
      }
    }
  }
}
function southEight(f, d, peak) {
  const { F, l, h, detail } = f,
    r = l * 0.5
  const a = [-12.879, -10.318, -7.307, -4.973, -2.354, 0, 2.354, 4.973, 7.305, 10.32, 12.89]
  const plinth = 1.847
  const prev = f.s.wall
  f.s.wall = 0xe6d7c7
  storey(
    f,
    -0.814,
    plinth,
    a.map((x) => [x, 0.942, 0.432, 1.523, { frame: 0x8b7b68, casing: 0.04, mesh: true }]),
  )
  f.s.wall = prev
  band(f, plinth - 0.133, 0.128, 0.097, 0xdcc8b6, false)
  for (let j = 0; j < 3; j++) {
    const y = plinth + j * 3.764
    if (j === 2) f.s.wall = 0xfff0de
    storey(
      f,
      y,
      y + 3.776,
      a.map((x) => [
        x,
        j === 2 ? 1.09 : 1.206,
        y + 0.648,
        j === 2 ? 12.444 : y + 3.127,
        {
          color: Math.abs(x) < 2.9 ? prev : 0,
          casing: 0.079,
          frame: 0x953f32,
          mesh: true,
          trim: j === 2 ? 0xdbc0a3 : 0xf9ae8b,
        },
      ]),
    )
  }
  f.s.wall = prev
  for (const x of [-r + 0.538, -8.781, 8.78, r - 0.532]) {
    F.panel(x, plinth, 0.092, 1.013, h - plinth, 0xb17058, -37)
    if (detail)
      for (let i = 0; i < 16; i++) {
        const y = plinth + 0.363 + i * 0.686
        F.poly(
          [
            [x - 0.356, y, 0.106],
            [x, y + 0.299, 0.106],
            [x + 0.356, y, 0.106],
            [x, y - 0.299, 0.106],
          ],
          0xdfb297,
        )
        F.poly(
          [
            [x - 0.219, y, 0.112],
            [x, y + 0.167, 0.112],
            [x + 0.219, y, 0.112],
            [x, y - 0.167, 0.112],
          ],
          0xbc8264,
        )
        F.disk(x, y, 0.119, 0.058, cream, 6)
      }
  }
  for (const x of [-12.879, -10.318, -7.307, -4.973, 4.973, 7.305, 10.32, 12.89]) {
    F.box(x, 5.219, 0.053, 0.729, 0.653, 0.103, 0xe2c0a2, -37)
    F.box(x, 5.142, 0.092, 0.936, 0.141, 0.227, cream)
    F.box(x, 5.788, 0.089, 0.954, 0.161, 0.219, cream)
    F.disk(x, 5.526, 0.117, 0.211, 0xc0886e, 10)
    F.disk(x, 5.522, 0.13, 0.116, 0xedd3b6, 10)
    F.box(x, 8.902, 0.064, 1.879, 0.244, 0.193, cream)
  }
  for (const x of [-3.735, -1.174, 1.174, 3.735]) F.box(x, plinth, 0.092, 0.254, 7.164, 0.242, cream)
  F.box(0, 8.847, 0.147, 7.69, 0.211, 0.228, cream)
  pediment(F, 0, 9.029, 0.184, 3.489, 0.919, cream, 0xe79071)
  for (const x of [-2.318, 0, 2.318]) {
    F.box(x, 5.253, 0.138, 1.703, 0.568, 0.174, 0xf3ddc7)
    F.box(x, 5.393, 0.224, 1.389, 0.268, 0.044, 0xeabda4)
  }
  if (detail) flag(F, -3.49, 0.295, 0.771, 7.772, 1.296)
  band(f, h - 0.144, 0.152, 0.176, 0xdcccbc)
  roof(
    f,
    d,
    [
      [0.151, h],
      [-d * 0.52, peak],
      [-d - 0.179, h],
    ],
    1,
  )
  panels(F, -6.843, -2.624, 12.531, 3.753, peak, 9)
  panels(F, 7.346, -2.613, 11.537, 3.752, peak, 8)
  panels(F, -6.162, -10.174, 13.378, 3.881, peak, 9)
  panels(F, 7.994, -10.173, 10.41, 3.881, peak, 7)
  downpipe(f, r - 1.018)
  number(f, 1.289, 2.529)
}
function southWing(f, d, peak) {
  const { F, l, h } = f
  const a = Array.from({ length: 9 }, (_, i) => lerp(-l * 0.5, l * 0.5, (i + 0.5) / 9))
  for (let i = 0; i < 3; i++) {
    const y = (i * h) / 3
    storey(
      f,
      i ? y : -0.664,
      y + h / 3,
      a.map((x) => [x, 1.213, y + 0.921, y + 2.764, { casing: 0.098, frame: 0x855140, mesh: true }]),
      i ? 0 : 0.487,
    )
  }
  for (const x of [-l * 0.5 + 0.227, l * 0.5 - 0.217]) blocks(f, x, 0.446, h - 0.187, 0.437, 0.497)
  band(f, h - 0.166)
  roof(
    f,
    d,
    [
      [0.161, h],
      [-d * 0.51, peak],
      [-d - 0.16, h],
    ],
    1,
  )
  panels(F, -6.834, -4.199, 5.073, 3.997, peak, 4)
  panels(F, 5.746, -5.398, 8.92, 4.31, peak, 6)
  downpipe(f, l * 0.5 - 0.184)
}
const lanterns = {
  10907: [-5.217, 5.217],
  10908: [-1.947, 3.951],
  10943: [-4.799, 3.142],
  10931: [-2.628, 2.638],
  10928: [-1.836],
  10936: [-1.671],
  9532: [-2.492, 3.711],
  9545: [-1.461, 4.26],
}
function bracket(g, F, x, y, detail) {
  const [a, h, b] = F.P(x, y, 0.481)
  ;(g.bulbs ??= []).push({ x: a, z: b, y: h + g.base, old: true, radius: 5.878, strength: 0.365 })
  if (!detail) return
  F.box(x, y + 0.039, 0.094, 0.154, 0.386, 0.144, iron)
  F.tube([x, y + 0.209, 0.117], [x, y + 0.313, 0.438], 0.036, iron)
  F.tube([x, y + 0.311, 0.431], [x, y + 0.236, 0.496], 0.034, iron)
  F.pole(x, y + 0.114, 0.488, 0.128, 0.156, 0.036, iron, 6)
  F.pole(x, y - 0.137, 0.488, 0.249, 0.087, 0.123, 0xffddb5, 6, -19)
  F.pole(x, y - 0.208, 0.488, 0.078, 0.036, 0.118, iron, 6)
  for (let s of [-1, 1]) F.tube([x + s * 0.078, y - 0.137, 0.488], [x + s * 0.119, y + 0.113, 0.488], 0.012, iron, 4)
}
const builds = {
  10907: eastBrick,
  10908: eastCorner,
  10943: westFour,
  10931: westThree,
  10928: westTwo,
  10936: westOne,
  9095: southEight,
  9094: southWing,
  9532: southPair,
  9545: southPair,
}
export function rowhouse(g, d, b, near, plants) {
  const id = b.index
  if (id === 10896) return
  const [x, z, X, Z, depth, base, h, peak] = frontages[id]
  const prev = g.base
  g.base = base
  const F = along(g, x, z, X, Z),
    width = Math.hypot(X - x, Z - z)
  const create = (A, w, H) =>
    joinery(g, d, b, A, w, H, near, body[id], id === 10907 ? -31 : -37, id === 10908 ? dark : cream)
  const front = create(F, width, h)
  front.plants = plants
  builds[id](front, depth, peak, id)
  for (const x of lanterns[id] || []) bracket(g, F, x, 3.112, near)
  rear(front, create, depth, id, h)
  g.base = prev
}
