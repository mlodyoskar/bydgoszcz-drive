import { iron, pale, zinc } from './gorzShopsFrame.js'
import { machine, skip } from './gorzShopsPlant.js'
import { code } from './gorzFlatsType.js'

const coal = 0x343233,
  rust = 0x684d40,
  dust = 0x918a7f,
  brick = 0xb3a896
const block = 0x88847e
// Temporary welded-wire panels stand in pairs of concrete feet. The
// outstanding pedestrian route runs past the open shop on the other side.
function wire(f, a, e, setup) {
  if (setup) {
    f.barrier(a, 0, e, 0, 0.076, 'ogrodzenie', 2.023)
    return
  }
  const n = Math.max(1, Math.round((e - a) / 3.448))
  for (let i = 0; i < n; i++) {
    const l = a + ((e - a) * i) / n,
      r = a + ((e - a) * (i + 1)) / n,
      y = f.ground((l + r) * 0.5, 0)
    f.box(l - 0.114, l + 0.117, y - 0.089, y + 0.143, -0.283, 0.284, 0x64625f)
    f.pole(l, y + 0.067, 0, y + 1.981, 0.026, zinc, 5)
    f.bar(l, y + 1.977, 0, r, y + 1.977, 0, 0.027, zinc, 5)
    f.bar(l, y + 0.126, 0, r, y + 0.126, 0, 0.024, zinc, 5)
    if (!f.detail) continue
    f.pole(l + 0.046, y + 0.093, 0, y + 1.954, 0.019, 0x6a6d6a, 5)
    f.box(l - 0.051, l + 0.093, y + 1.489, y + 1.532, -0.031, 0.033, iron)
    for (let j = 1; j < 25; j++) {
      const x = l + ((r - l) * j) / 25
      f.flat(x - 0.002, x + 0.003, y + 0.138, y + 1.96, 0.002, 0x565956)
    }
    for (let j = 1; j < 9; j++)
      f.flat(l + 0.035, r - 0.023, y + 0.126 + 0.206 * j, y + 0.131 + 0.206 * j, 0.003, 0x5d6161)
  }
}
function notice(f, x, y, big) {
  const r = big ? 0.467 : 0.412,
    m = 0xd0a134,
    ink = 0x332d25,
    t = big ? 1.196 : 0.495
  f.box(x - r, x + r, y, y + t, -0.023, 0.047, m)
  f.flat(x - r + 0.023, x + r - 0.023, y + t - 0.204, y + t - 0.032, 0.058, ink)
  if (big) {
    f.word('TABLICA INFORMACYJNA', x, y + t - 0.146, 0.067, 0.071, m, 0.827, 0.009)
    f.word('ROZBIÓRKA', x, y + 0.791, 0.069, 0.083, ink, 0.696, 0.009)
    f.word('KOSSAKA', x - 0.086, y + 0.611, 0.069, 0.083, ink, 0.543, 0.009)
    code(f, '23', x + 0.273, y + 0.613, 0.068, 0.084, ink, 0.009)
    for (let i = 0; i < 5; i++) {
      let z = y + 0.072 + i * 0.099
      f.flat(x - 0.397, x + 0.394, z, z + 0.012, 0.066, ink)
      f.flat(x - 0.387, x - 0.129 + f.R() * 0.166, z + 0.031, z + 0.066, 0.067, 0x6c5a35)
    }
  } else {
    f.word('TEREN BUDOWY', x, y + 0.332, 0.071, 0.089, pale, 0.705, 0.009)
    f.word('WSTĘP', x, y + 0.181, 0.069, 0.074, ink, 0.391, 0.009)
    f.word('WZBRONIONY', x, y + 0.057, 0.069, 0.081, ink, 0.676, 0.009)
  }
}
function fence(f, setup) {
  wire(f.turn(26.886, 22.692, 2), 0, 30.763, setup)
  wire(f.turn(-3.876, 22.689, 1), 0, 17.386, setup)
  wire(f.turn(26.886, 2.284, 1), 0, 20.422, setup)
  wire(f.turn(39.363, 2.285, 2), 0, 12.479, setup)
  wire(f.turn(39.359, 40.078, -1), 0, 37.802, setup)
  wire(f.turn(-3.874, 40.059, 0), 0, 43.224, setup)
  if (setup || !f.detail) return
  const front = f.turn(26.886, 22.692, 2),
    left = f.turn(26.886, 2.284, 1)
  notice(front, 24.927, front.ground(24.937) + 0.627, true)
  notice(front, 10.837, front.ground(10.855) + 1.2, false)
  notice(left, 5.092, left.ground(5.092) + 1.062, false)
  notice(f.turn(-3.873, 22.687, 1), 2.133, 1.034, false)
}
function bulkBag(f, x, v, h) {
  const y = f.ground(x, v)
  const c = f.R() < 0.5 ? 0xc1bdb5 : 0xd9d8d1
  const rings = [
    [0.014, 0.381],
    [0.118, 0.534],
    [0.447, 0.548],
    [0.794, 0.489],
    [0.925, 0.373],
    [1, 0.126],
  ]
  let old
  for (let [b, r] of rings) {
    const ps = []
    for (let j = 0; j < 9; j++) {
      let a = (j * 6.283185307) / 9,
        t = r * (0.94 + 0.143 * f.R())
      ps.push(f.p(x + t * Math.cos(a), y + b * h + 0.047 * f.R(), v + t * Math.sin(a)))
    }
    if (old)
      for (let j = 0; j < 9; j++) {
        const l = (j + 1) % 9
        f.g.quad(old[j], old[l], ps[l], ps[j], 19, j === 1 || j === 6 ? 0xafada7 : c)
      }
    old = ps
  }
  if (f.detail) {
    for (let u of [x - 0.312, x + 0.312])
      for (let q of [-1, 1]) {
        f.bar(u, y + h * 0.867, v + q * 0.261, u, y + h + 0.157, v, 0.017, 0x757b7a, 4)
      }
  }
}
function pallet(f, x, v, n) {
  const y = f.ground(x, v)
  for (let j = 0; j < n; j++) {
    let t = y + j * 0.154,
      l = x - 0.57 + (j % 3) * 0.035
    for (let q = 0; q < 3; q++)
      f.box(l + q * 0.531, l + 0.093 + q * 0.531, t, t + 0.119, v - 0.415, v + 0.432, 0x916c49)
    for (let q = 0; q < 4; q++)
      f.box(
        l - 0.022,
        l + 1.19,
        t + 0.109,
        t + 0.149,
        v - 0.421 + q * 0.232,
        v - 0.263 + q * 0.232,
        0x967854,
        0xb89c74,
      )
  }
}
function rubble(f, x, z, w, d, h, n) {
  const y = f.ground(x, z)
  const col = [dust, 0x70706f, 0x584e4c, 0x9b8272, 0xb4a893, 0x4e4941]
  for (let j = 0; j < (f.detail ? 14 : 7); j++) {
    let a = (j * 6.283185307) / (f.detail ? 14 : 7),
      b = ((j + 1) * 6.283185307) / (f.detail ? 14 : 7)
    let p = (t) => f.p(x + w * Math.cos(t), y - 0.062, z + d * Math.sin(t))
    f.g.tri(p(a), p(b), f.p(x, y + h * 0.674, z), 19, j % 2 ? 0x76716b : 0x79736a)
  }
  for (let j = 0; j < (f.detail ? n : Math.min(11, n)); j++) {
    const a = f.R() * 6.283185307,
      r = 0.042 + 0.946 * f.R(),
      u = x + r * w * Math.cos(a),
      v = z + r * d * Math.sin(a)
    const top = y + (1 - r) * h * (0.653 + 0.317 * f.R()),
      q = 0.136 + f.R() * 0.387
    const c = col[Math.floor(f.R() * col.length)]
    const pts = [
      f.p(u - q, top - q * 0.653, v - q * 0.703),
      f.p(u + q * 0.915, top - q * 0.861, v - q * 0.497),
      f.p(u + q * 0.669, top - 0.073, v + q * 0.524),
      f.p(u - q, top - q * 0.593, v + q * 0.461),
    ]
    const p = f.p(u + q * 0.479, top + q * 0.439, v - 0.049)
    for (let k = 0; k < 4; k++) f.g.tri(pts[k], pts[(k + 1) % 4], p, 19, c)
  }
}
function collapsed(f, a, e, h, back) {
  const r = [
    [a, -0.774],
    [e, -0.775],
    [e, 0.721],
  ]
  const n = Math.ceil((e - a) / 0.643)
  for (let j = n - 1; j >= 0; j--) {
    const u = a + ((e - a) * j) / n
    r.push([u, h * (0.18 + 0.162 * f.R() + (0.658 * j) / n)])
  }
  f.relief(r, -0.19, 0, block, 53, brick)
  if (!f.detail) return
  for (let i = 3; i < r.length; i += 3) {
    let [u, y] = r[i]
    for (let offset of [0, 0.136]) {
      f.bar(u + offset, y - 0.34, -0.124, u + offset - 0.064, y + 0.419, -0.098, 0.013, rust)
      f.bar(u + offset - 0.064, y + 0.414, -0.098, u + offset + 0.117, y + 0.481, -0.094, 0.013, rust)
    }
  }
  if (back)
    for (let j = 0; j < 4; j++) {
      const x = e - 0.573 - j * 1.869
      f.bar(x, h - 0.41 - j * 0.231, -0.184, x + f.R(), 0.186, -4.251 - j, 0.087, coal)
    }
}
function pharmacy(f) {
  const red = 0x863530
  f.fill(0.036, 31.978, -1.147, 0.573, red)
  f.fill(0.036, 31.979, 2.98, 3.519, 0xc3ac98, -30)
  const n = 14
  for (let j = 0; j < n; j++) {
    const l = 0.106 + j * 2.271,
      r = l + 2.271
    f.block(l, l + 0.096, 0.543, 3.031, -0.066, 0.056, red)
    f.course(l, r, 2.334, 2.409, -0.09, 0.024, red)
    const intact = j > 7
    if (j === 1 || j === 4 || j === 5) continue
    f.flat(l + 0.062, r, 0.57, 2.334, -0.099, j === 3 ? 0x766663 : intact ? 0x6a7371 : 0x2d3030, -22)
    f.flat(l + 0.073, r, 2.336, 3.007, -0.066, intact ? 0x737572 : 0x343331, -22)
  }
  f.rail(31.87, 32.044, 0.538, 3.181, -0.15, 0.048, red)
  f.box(0, 32.036, 3.441, 3.596, -0.327, 0.153, coal)
  if (!f.detail) return
  const x = 21.713
  for (let j = 0; j < 3; j++) {
    let q = x + (j - 1) * 2.276
    f.flat(q - 1.071, q + 1.037, 0.634, 1.697, -0.047, 0x324970)
  }
  f.word('APTEKA', x - 2.268, 0.963, -0.021, 0.312, 0xc6c7bc, 1.917, 0.02)
  f.word('ABC', x, 1.013, -0.021, 0.328, 0x789987, 1.747, 0.02)
  f.flat(x + 2.1, x + 2.446, 0.736, 1.626, -0.025, 0xa33736)
  f.flat(x + 1.822, x + 2.722, 1.022, 1.343, -0.024, 0xa33736)
  for (let j of [7, 11, 12]) {
    const u = 1.27 + j * 2.271
    f.flat(u - 1.039, u + 1.047, 0.687, 2.313, -0.052, j === 7 ? 0x706860 : 0x8c8983)
    f.flat(u - 0.725, u + 0.581, 1.917, 2.124, -0.031, 0x595d5d)
  }
}
function shell(f) {
  const front = f.turn(28.281, 29.064, 2),
    wing = f.turn(28.244, 3.047, 1)
  pharmacy(front)
  // Rows of roof beams buckle inward between the surviving piers.
  for (let j = 0; j <= 10; j++) {
    let u = -3.613 + j * 3.153,
      h = 3.429 + f.R() * 0.296
    f.box(u - 0.116, u + 0.12, -0.388, h, 29.191, 29.39, coal)
    const c = f.R() * 0.831
    f.bar(u, h, 29.252, u + 0.262, 2.216 + c, 34.162, 0.097, coal, 5)
    f.bar(u + 0.263, 2.216 + c, 34.162, u + 0.129, 3.967, 39.616, 0.091, coal, 5)
    if (j === 10) continue
    if (j < 5 || j === 7) {
      let x = u + 3.033
      f.g.quad(
        f.p(u, h, 29.369),
        f.p(x, 3.531, 29.483),
        f.p(x, 2.914, 35.42),
        f.p(u + 0.192, 2.114 + c, 34.162),
        55,
        0x9b8a7f,
      )
      f.g.quad(
        f.p(u, 2.147 + c, 34.129),
        f.p(x, 2.933, 35.417),
        f.p(x, 4.114, 39.55),
        f.p(u, 3.933, 39.463),
        55,
        0xaaaaa8,
      )
    }
    if (f.detail) {
      f.bar(u + 0.027, h, 29.434, u + 0.096, 3.633, 39.579, 0.037, rust, 4)
      f.bar(u + 0.021, h, 29.524, u + 0.937, 2.497, 34.881, 0.046, rust, 4)
    }
  }
  f.fill(-3.714, 20.738, -1.392, 4.063, 0xd7d5cc, -37, 39.795)
  f.flat(-3.715, 20.747, 3.968, 4.123, 39.809, iron)
  const back = f.turn(39.057, 39.794, 0)
  collapsed(back, -18.281, 0, 3.657, true)
  const end = f.turn(-3.681, 29.022, 1)
  end.fill(0, 10.793, -0.962, 3.719, 0xb29481, -30)
  end.box(-0.041, 10.779, 3.614, 3.781, -0.124, 0.074, coal)
  for (let j = 0; j < 4; j++) {
    let a = 14.268 + j * 2.928,
      e = a + 2.921
    wing.fill(a, e, -0.92, 0.574, 0x7d342d)
    wing.block(a, a + 0.103, 0.564, 3.337, -0.153, 0.076, redMetal)
    wing.flat(a + 0.112, e, 0.612, 2.912, -0.084, j === 0 ? 0xc0b8aa : 0x433d3a)
    wing.flat(a, e, 2.849, 3.414, -0.046, 0x716656)
  }
  collapsed(wing, 0.019, 14.31, 2.285, false)
  const outer = f.turn(39.054, 39.85, -1)
  outer.fill(0.016, 13.814, -1.067, 3.976, 0xc9c9c4, -37)
  collapsed(outer, 13.812, 36.806, 3.367, true)
  for (let j = 0; j < 6; j++) {
    const v = 5.361 + j * 4.226,
      h = 0.831 + f.R() * 2.412
    f.box(33.755, 34.063, -0.523, h, v - 0.148, v + 0.164, 0x84817c)
    f.bar(33.901, h, v, 36.297, h + 0.303, v - 0.356, 0.062, rust, 4)
    f.bar(33.894, h, v, 31.424, 0.512, v - 1.964, 0.074, coal, 5)
  }
}
const redMetal = 0x6c3634
export function works(f, setup) {
  fence(f, setup)
  if (setup) return
  shell(f)
  machine(f.turn(25.431, 25.565))
  skip(f.turn(3.627, 25.109))
  for (const p of [
    [18.661, 26.236, 2.931, 1.764, 1.143, 44],
    [31.681, 12.816, 2.558, 4.937, 1.187, 56],
    [34.744, 30.271, 3.096, 4.539, 2.216, 82],
    [26.147, 34.137, 4.777, 3.664, 1.931, 48],
    [33.276, 6.138, 3.842, 1.827, 0.87, 25],
  ])
    rubble(f, ...p)
  if (!f.detail) return
  for (let [x, v, n] of [
    [11.584, 25.879, 6],
    [9.694, 26.674, 4],
    [12.417, 27.133, 3],
  ])
    pallet(f, x, v, n)
  for (let [u, v, h] of [
    [4.887, 27.482, 0.818],
    [7.319, 26.991, 1.374],
    [8.276, 27.663, 1.121],
    [9.544, 27.949, 1.478],
    [13.771, 27.022, 1.384],
    [14.983, 27.158, 1.517],
    [13.788, 25.876, 0.961],
  ])
    bulkBag(f, u, v, h)
  for (let j = 0; j < 13; j++) {
    let x = 28.918 + j * 0.56,
      v = 14.323 + f.R() * 11.577
    f.bar(x, -0.088, v, x + (f.R() - 0.5) * 4.117, 0.414, v + f.R() * 4.779, 0.068, j % 2 ? rust : coal, 4)
  }
}
