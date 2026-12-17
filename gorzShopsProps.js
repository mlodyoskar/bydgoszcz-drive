import { recordPart } from './fittings.js'
import { iron, pale, zinc } from './gorzShopsFrame.js'
import { sign, disk, line } from './gorzShopsBrand.js'

// Props use one transform for their collision shape, removable vertex
// range and lamp source. Signs on the building itself remain fixed.
const specs = {
  post: [0.084, 'słupek', 0.889, 'post'],
  bin: [0.268, 'kosz', 1.012, 'bin'],
  rack: [0.059, 'stojak', 0.821, 'rack', 1.331],
  lamp: [0.118, 'latarnia', 6.791, 'lamp'],
  sign: [0.091, 'znak', 2.763, 'sign'],
  parking: [0.073, 'znak', 2.468, 'sign'],
  market: [0.197, 'znak', 6.121, 'sign'],
  aldi: [0.188, 'znak', 6.727, 'sign'],
  lidl: [0.202, 'znak', 6.957, 'sign'],
  tower: [0.222, 'znak', 8.624, 'sign', 1.033],
  ticket: [0.178, 'parkomat', 1.812, 'post'],
  locker: [0.392, 'automat', 2.321, null, 3.073],
  parcel: [0.411, 'automat', 2.249, null, 1.396],
  charger: [0.389, 'ładowarka', 2.036, null, 0.212],
}
const charcoal = 0x303638,
  steel = 0x858c8a,
  blue = 0x175896
function shadeLight(f, x, z, y, w) {
  f.box(x - w, x + w, y - 0.094, y + 0.081, z - 0.125, z + 0.125, charcoal)
  f.g.quad(
    f.p(x - w + 0.017, y - 0.099, z - 0.106),
    f.p(x + w - 0.017, y - 0.099, z - 0.106),
    f.p(x + w - 0.017, y - 0.099, z + 0.106),
    f.p(x - w + 0.017, y - 0.099, z + 0.106),
    -19,
    0xe7ddc5,
  )
}
function light(f, y) {
  f.pole(0, y - 0.197, 0, y + 0.61, 0.137, charcoal)
  f.pole(0, y + 0.598, 0, y + 6.622, 0.095, zinc, 7, 19, 0.056)
  for (let s of [-1, 1]) {
    f.bar(0, y + 6.361, 0, s * 0.931, y + 6.636, 0, 0.044, zinc)
    shadeLight(f, s * 1.013, 0, y + 6.655, 0.297)
  }
  const [x, , z] = f.p(0, 0, 0)
  const bulb = { x, z, y: f.g.base + y + 6.525, old: false }
  ;(f.g.bulbs ??= []).push(bulb)
  return bulb
}
function locker(f, y, small) {
  const n = small ? 8 : 16,
    w = 0.431,
    l = -n * w * 0.5
  const enamel = small ? 0xbb3930 : 0xc2c0b8,
    frame = small ? 0x343b3c : 0xe9b726
  f.box(l, -l, y - 0.184, y + 2.128, -0.351, 0.313, 0x535553, zinc)
  f.box(l - 0.061, -l + 0.061, y + 2.111, y + 2.272, -0.396, 0.438, frame, charcoal)
  if (!f.detail) return
  f.word(
    small ? 'ORLEN PACZKA' : 'INPOST',
    0,
    y + 2.136,
    0.446,
    0.113,
    small ? pale : iron,
    small ? 1.13 : 0.777,
    0.014,
  )
  for (let i = 0; i < n; i++) {
    let x = l + w * i
    const c = i === n / 2 ? frame : enamel
    f.flat(x + 0.01, x + w - 0.01, y + 0.149, y + 2.097, 0.321, c)
    if (i === n / 2) {
      f.block(x + 0.047, x + w - 0.047, y + 1.231, y + 1.692, 0.319, 0.383, iron)
      // The machine by the fenced passage is mapped as out of service.
      if (f.b.index === 63130) {
        f.flat(x + 0.074, x + w - 0.074, y + 1.301, y + 1.631, 0.388, 0x252728)
        f.flat(x + 0.056, x + w - 0.056, y + 1.399, y + 1.571, 0.396, 0xebe4cc)
        f.word('NIECZYNNE', x + w * 0.5, y + 1.466, 0.403, 0.035, iron, 0.257, 0.003)
      } else f.flat(x + 0.074, x + w - 0.074, y + 1.301, y + 1.631, 0.388, 0x8cadb7, -19)
      f.flat(x + 0.187, x + 0.26, y + 1.207, y + 1.24, 0.39, 0x1d1b19)
    }
    for (let h of [0.389, 0.674, 0.906, 1.07, 1.239, 1.368, 1.487, 1.633, 1.829, 1.981]) {
      if (i === n / 2 && h > 1 && h < 1.73) continue
      f.flat(x + 0.01, x + w - 0.01, y + h, y + h + 0.009, 0.328, 0x4e5053)
      if (i % 3 === 0) f.flat(x + 0.032, x + 0.112, y + h - 0.045, y + h - 0.029, 0.331, 0xcacbc6)
    }
  }
}
function charger(f, y) {
  f.box(-0.436, 0.436, y - 0.164, y + 2.007, -0.311, 0.308, 0xd3dad4, pale)
  f.block(-0.387, 0.387, y + 0.076, y + 1.964, 0.291, 0.327, charcoal)
  f.flat(-0.229, 0.229, y + 1.164, y + 1.544, 0.337, 0x699899, -19)
  f.flat(-0.372, 0.371, y + 1.876, y + 1.929, 0.339, 0xa7dd7d, -19)
  f.word('EV', 0, y + 0.364, 0.333, 0.194, 0xe7f7d8, 0.353, 0.011, -19)
  for (let j of [-1, 1]) {
    f.box(j * 0.545 - 0.079, j * 0.545 + 0.079, y + 1.183, y + 1.452, -0.097, 0.151, iron)
    const hose = [
      [0.372, 0.098, 1.867],
      [0.627, 0.163, 1.757],
      [0.793, 0.168, 1.299],
      [0.841, 0.241, 0.614],
      [0.783, 0.309, 0.39],
      [0.659, 0.327, 0.35],
      [0.559, 0.306, 0.531],
      [0.509, 0.266, 1.13],
      [0.549, 0.095, 1.292],
    ]
    for (let k = 1; k < hose.length; k++) {
      let [x, z, b] = hose[k - 1],
        [X, Z, Y] = hose[k]
      f.bar(j * x, y + b, z, j * X, y + Y, Z, 0.026, 0x212425, 5)
    }
  }
}
function tower(f, y) {
  for (let u of [-1.047, 0, 1.047]) f.pole(u, y - 0.325, 0, y + 8.54, 0.136, iron)
  for (let t of [4.862, 5.91, 7.011, 8.018])
    for (let s of [-1, 1]) {
      f.box(-1.866, 1.866, y + t, y + t + 0.085, s * 0.279 - 0.058, s * 0.279 + 0.058, iron)
      for (let j of [-1.787, -0.942, 0.943, 1.787])
        f.box(j - 0.042, j + 0.042, y + 4.112, y + 8.377, s * 0.292 - 0.042, s * 0.292 + 0.042, iron)
      if (f.detail && t < 7.8)
        for (let j of [-1, 1]) f.bar(j * 0.081, y + t, s * 0.29, j * 1.461, y + t + 1.008, s * 0.29, 0.037, iron, 4)
    }
  f.box(-2.01, 2.01, y + 7.61, y + 8.614, -0.392, 0.392, 0xadb2ad, pale)
  for (let n of [0, 2]) {
    const F = f.turn(0, 0, n)
    F.flat(-1.966, 1.966, y + 7.644, y + 8.592, 0.407, 0xc3c6c5, -19)
    F.word('ROSSMANN', 0, y + 7.916, 0.418, 0.407, 0xb7252d, 3.457, 0.028, 19)
  }
}
function stand(f, y, key) {
  const square = key === 'lidl' || key === 'aldi'
  const h = square ? 4.387 : 5.25,
    H = square ? 2.395 : 0.848
  f.pole(0, y - 0.431, 0, y + h + 0.163, square ? 0.193 : 0.163, charcoal, 8)
  f.pole(0, y - 0.168, 0, y + 0.541, 0.269, zinc)
  f.box(-0.281, 0.281, y + h - 0.249, y + h + 0.348, -0.146, 0.146, charcoal)
  for (let n of [0, 2]) sign(f.turn(0, 0, n), key, 0, y + h, 0.141, H, true)
}
function smallSign(f, y, parking) {
  f.pole(0, y - 0.117, 0, y + 2.344, 0.037, zinc)
  f.box(-0.254, 0.254, y + 1.934, y + 2.492, 0.017, 0.087, steel)
  f.flat(-0.237, 0.237, y + 1.951, y + 2.474, 0.092, blue)
  f.word('P', 0, y + 2.04, 0.101, 0.329, pale, 0.203, 0.006)
  if (parking) {
    f.block(-0.248, 0.248, y + 1.668, y + 1.895, 0.011, 0.073, pale)
    disk(f, -0.039, y + 1.764, 0.081, 0.071, blue)
    disk(f, -0.039, y + 1.764, 0.087, 0.047, pale)
    line(f, -0.037, y + 1.864, -0.021, y + 1.775, 0.091, 0.022, blue)
    line(f, -0.024, y + 1.772, 0.065, y + 1.787, 0.091, 0.022, blue)
    line(f, 0.062, y + 1.788, 0.11, y + 1.704, 0.092, 0.022, blue)
  }
}
export function furnish(base, item, setup) {
  const [key, u, v, n = 0] = item
  const f = base.turn(u, v, n)
  const [r, kind, h, fragile, w = 0] = specs[key]
  if (setup) {
    f.barrier(-w, 0, w, 0, r, kind, h, fragile)
    return
  }
  const { g } = f
  const [x, , z] = f.p(0, 0, 0),
    first = g.count
  const y = f.ground(0, 0)
  let bulb
  if (key === 'lamp') bulb = light(f, y)
  else if (key === 'post') {
    f.pole(0, y - 0.14, 0, y + 0.873, 0.079, steel, 6)
    f.pole(0, y + 0.799, 0, y + 0.851, 0.084, 0xd7d8d1, 6)
    f.pole(0, y + 0.866, 0, y + 0.901, 0.079, charcoal, 6, 19, 0.012)
  } else if (key === 'rack') {
    for (let b of [-1.212, -0.411, 0.391, 1.192]) {
      for (let z of [-0.29, 0.29]) f.bar(b, y - 0.109, z, b, y + 0.784, z, 0.028, zinc)
      f.bar(b, y + 0.784, -0.29, b, y + 0.784, 0.29, 0.028, zinc)
    }
  } else if (key === 'bin') {
    f.pole(0, y - 0.096, 0, y + 0.755, 0.242, iron, 8)
    f.pole(0, y + 0.734, 0, y + 0.794, 0.263, steel, 8)
    f.pole(0, y + 0.796, 0, y + 0.881, 0.259, iron, 8, 19, 0.159)
    f.pole(0, y + 0.878, 0, y + 0.886, 0.165, 0x161818, 8, 19, 0)
  } else if (key === 'ticket') {
    f.box(-0.146, 0.146, y - 0.132, y + 1.719, -0.162, 0.166, 0x42484a)
    f.flat(-0.136, 0.136, y + 1.053, y + 1.681, 0.179, 0x6e7477)
    f.flat(-0.093, 0.093, y + 1.312, y + 1.526, 0.183, 0x86a2a3, -19)
    f.block(-0.218, 0.218, y + 1.687, y + 1.873, -0.212, 0.243, blue)
    f.word('P', 0, y + 1.712, 0.248, 0.13, pale, 0.096, 0.008)
  } else if (key === 'locker' || key === 'parcel') locker(f, y, key === 'parcel')
  else if (key === 'charger') charger(f, y)
  else if (key === 'tower') tower(f, y)
  else if (key === 'parking' || key === 'sign') smallSign(f, y, key === 'parking')
  else stand(f, y, key)
  if (fragile) recordPart(g, first, x, z, fragile, bulb, g.base + y)
}
