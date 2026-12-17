import { iron, pale, zinc } from './gorzShopsFrame.js'
import { wall, panels, pipe, coping, louvre, exit, shutter, canopy, condenser, flatRoof } from './gorzShopsMetal.js'
import { displayFront } from './gorzShopsInside.js'
import { sign, disk } from './gorzShopsBrand.js'
import { code } from './gorzFlatsType.js'

const slate = 0x525a62,
  slate2 = 0x4d535a,
  fenestration = 0x242a2d

function band(f, a, e, wide, school) {
  const n = Math.max(2, Math.round((e - a) / (wide ? 1.586 : 1.291)))
  const pitch = (e - a) / n
  const sill = 5.653,
    head = 7.675
  for (let i = 0; i < n; i++) {
    const l = a + i * pitch,
      r = l + pitch
    f.pane(l + 0.051, r - 0.052, sill + 0.062, head - 0.059, -0.109, 0x597282, false)
    f.rail(l - 0.043, l + 0.049, sill, head, -0.164, 0.041, fenestration)
    if (f.detail) {
      if (i % 4 === 2 || i % 4 === 3)
        f.ring(l + 0.046, r - 0.048, sill + 0.057, head - 0.065, -0.076, -0.118, 0.048, iron)
      if (!wide && i % 3 === 2) f.flat(l + 0.148, l + 0.236, sill + 0.912, sill + 0.943, -0.039, 0xb9c3c4)
      if (school && i % 2) {
        const color = [0xe9a537, 0x89aeac, 0xad7554, 0xcacdd3, 0xb56853][Math.floor(i * 0.5) % 5]
        disk(f, (l + r) * 0.5, sill + 0.391, -0.041, 0.115, color, 19, 8)
      }
    }
  }
  f.rail(e - 0.043, e + 0.041, sill, head, -0.158, 0.032, fenestration)
  f.course(a, e, sill, sill + 0.071, -0.176, 0.059, iron)
  f.course(a, e, head - 0.069, head, -0.156, 0.067, iron)
  f.side(a, sill, head, -0.179, 0.053, iron)
  f.side(e, sill, head, -0.179, 0.053, iron)
}
function top(f, w, bays) {
  panels(f, 0, w, 3.456, 5.661, 0, slate2, 1.076, 5.6)
  let u = 0
  for (let [a, e, school] of bays) {
    if (a - u > 0.03) panels(f, u, a, 5.654, 7.681, 0, slate, 1.044, 5.61)
    band(f, a, e, e - a > 15, school)
    u = e
  }
  if (w - u > 0.02) panels(f, u, w, 5.647, 7.682, 0, slate, 1.02, 6.12)
  panels(f, 0, w, 7.673, 10.367, 0, slate, 1.271, 5.66)
  coping(f, 0, w, 10.376, 0, slate2)
  for (let t of [5.477, 8.398]) {
    f.course(-0.075, w + 0.075, t, t + 0.119, -0.057, 0.687, 0xb2b9ba, 0x777e81)
    if (f.detail) {
      f.flat(-0.08, w + 0.079, t + 0.023, t + 0.077, 0.697, 0xd1d2cd)
      for (let i = 1.14; i < w - 0.46; i += 2.836) {
        f.bar(i, t + 0.013, 0.53, i, t + 0.279, 0.033, 0.019, 0x9ca5a5, 4)
        if (t > 7.5) f.bar(i, t + 0.083, 0.245, i, t + 0.281, 0.277, 0.017, zinc)
      }
      if (t > 7.5) for (let z of [0.219, 0.423, 0.614]) f.bar(0, t + 0.21, z, w, t + 0.21, z, 0.019, zinc)
    }
  }
  if (!f.detail) return
  for (let u = 2.753; u < w - 0.751; u += 6.237) {
    f.block(u - 0.192, u + 0.192, 3.812, 3.984, 0.025, 0.113, 0x767a7b)
    f.flat(u - 0.163, u + 0.159, 3.834, 3.95, 0.128, 0xe2dfcf, -19)
  }
}
function partition(f, a, e) {
  f.fill(a, e, -1.181, 3.481, slate, -37)
  f.fill(a, e, -1.01, 0.421, 0x525455, 53, 0.037)
  f.side(a, -0.52, 3.47, -0.244, 0.031, slate)
  f.side(e, -0.52, 3.47, -0.244, 0.032, slate)
}
function bays(f, width, list) {
  let u = 0
  for (let [a, e, style, entry, options] of list) {
    if (a - u > 0.031) partition(f, u, a)
    displayFront(f, a, e, 0.012, 3.466, -0.097, style, entry, { metal: fenestration, pitch: 1.649, ...options })
    u = e
  }
  if (width - u > 0.03) partition(f, u, width)
}
function entrance(f, x) {
  f.block(x - 1.446, x - 1.284, 0.013, 2.733, -0.042, 0.193, 0xb83039)
  f.block(x + 1.284, x + 1.446, 0.013, 2.733, -0.042, 0.193, 0xb83039)
  f.block(x - 1.446, x + 1.446, 2.594, 2.782, -0.049, 0.216, 0xbf3337)
  f.flat(x - 0.625, x + 0.625, 2.543, 2.819, 0.231, pale)
  if (f.detail) f.word('WEJŚCIE', x, 2.612, 0.241, 0.124, 0x9c3031, 0.792, 0.007)
}
function east(f) {
  top(f, 26.681, [[0.711, 25.39]])
  bays(f, 26.681, [
    [0.718, 7.551, 'grey'],
    [7.936, 13.255, 'future'],
    [13.946, 25.671, 'sowa', 19.513, { width: 2.182, pitch: 1.505, depth: 5.601 }],
  ])
  sign(f, 'sowa', 19.513, 3.741, 0.121, 1.33, true)
  if (f.detail) {
    // The short east return houses the café entrance facing the Aldi lot.
    f.flat(6.179, 7.291, 6.339, 7.226, 0.022, 0xd9b841)
    f.word('LOKAL', 6.73, 6.897, 0.035, 0.149, iron, 0.824, 0.009)
    for (let u of [16.267, 22.941])
      for (let b of [0.616, 0.811]) f.flat(u - 0.308, u + 0.286, b, b + 0.045, -0.061, 0x9d8044)
    code(f, '82', 26.108, 2.403, 0.064, 0.276, pale, 0.013)
  }
}
function roof(f) {
  flatRoof(f, 0.047, 112.094, -26.622, -0.038, 9.936, 0xbdbfbc)
  for (let h of [0, -26.65]) f.flat(0.031, 112.083, 9.72, 10.405, h < 0 ? h + 0.139 : h - 0.137, 0x747676)
  for (let x of [0.071, 111.979]) f.side(x, 9.834, 10.4, -26.599, -0.089, 0x78797a)
  for (let x of [6.031, 26.536, 53.561, 71.575, 88.652, 105.369]) {
    condenser(f, x, -19.833, 9.936, 3.041, 1.169, 1.524)
    if (!f.detail) continue
    f.box(x - 0.28, x + 0.334, 9.917, 10.394, -19.093, -11.364, 0x919392, 0xc6c6bf)
    for (let z = -18.614; z < -11.9; z += 1.36)
      f.block(x - 0.318, x + 0.362, 9.943, 10.417, z - 0.036, z + 0.036, iron, zinc)
    for (let z of [-8.744, -10.071]) f.pole(x - 0.23, 9.889, z, 10.677, 0.174, zinc, 6)
  }
}
export function shoppingPark(f, setup) {
  if (setup) return
  const right = f.turn(112.081, 0, -1),
    left = f.turn(0.031, -26.673, 1),
    rear = f.turn(112.078, -26.658, 2)
  roof(f)
  top(f, 112.121, [
    [0.821, 13.424],
    [15.361, 23.333],
    [27.781, 48.254, true],
    [49.917, 55.729, true],
    [56.276, 64.353, true],
    [67.143, 77.647],
    [79.658, 91.699],
    [94.684, 96.684],
    [101.466, 111.425],
  ])
  bays(f, 112.118, [
    [0.843, 13.741, 'closed'],
    [14.283, 21.655, 'grey'],
    [22.246, 26.444, 'closed'],
    [27.611, 34.019, 'serca', 30.355, { width: 2.425 }],
    [34.591, 43.656, 'grey'],
    [44.15, 51.675, 'niew', 47.976, { width: 2.33 }],
    [52.128, 57.249, 'closed'],
    [57.963, 83.946, 'action', 76.963, { width: 3.322, pitch: 1.97 }],
    [84.571, 99.214, 'drug', 93.934, { width: 2.584 }],
    [99.831, 105.641, 'closed'],
    [106.083, 111.406, 'grey'],
  ])
  sign(f, 'serca', 30.664, 3.975, 0.114, 0.914, true)
  sign(f, 'niew', 47.874, 3.963, 0.107, 0.812, true)
  sign(f, 'action', 76.714, 3.767, 0.129, 1.406, true)
  sign(f, 'ross', 89.61, 3.909, 0.167, 1.157, true)
  entrance(f, 93.934)
  if (f.detail) {
    code(f, '82', 34.282, 2.193, 0.067, 0.223, pale, 0.015)
    f.word('PRZEDSZKOLE', 30.668, 3.607, 0.084, 0.162, pale, 2.067, 0.014)
    f.word('WKRÓTCE', 47.968, 2.954, 0.004, 0.191, pale, 1.363, 0.017)
    // Upper-level gym announced for this location in November 2026.
    f.flat(70.121, 74.786, 5.978, 7.296, -0.043, 0x353639)
    f.word('BELLA LINE', 72.45, 6.615, 0.025, 0.296, 0xd6c6a9, 3.421, 0.021)
    f.word('WKRÓTCE', 72.454, 6.191, 0.026, 0.172, 0xbcbebd, 1.547, 0.017)
    for (let x of [30.391, 76.729, 93.967]) canopy(f, x - 2.139, x + 2.139, 3.494, -0.107, 0.583, 0.074, iron, 2)
  }
  east(right)
  wall(left, 0, 26.667, 10.365, slate, true)
  for (let x of [3.717, 21.171]) {
    exit(left, x)
    if (f.detail) louvre(left, x + 2.26, 1.648, 1.924, 0.97)
  }
  wall(rear, 0, 112.084, 10.367, slate2, true)
  for (let i = 3; i < 112; i += 14.173) {
    pipe(rear, i, 0.01, 10.167)
    if (f.detail) louvre(rear, i + 2.184, 2.631, 1.901, 0.741)
  }
  for (let x of [10.513, 30.817, 63.933, 95.949]) shutter(rear, x, 3.121, 3.186)
  for (let x of [14.325, 34.456, 67.533, 81.29, 99.526]) exit(rear, x)
}
