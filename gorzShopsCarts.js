import { iron, zinc, pale } from './gorzShopsFrame.js'
import { canopy } from './gorzShopsMetal.js'

function cartsInLine(f, x, v, n, color) {
  const h = f.ground(x, v)
  if (!f.detail) {
    f.box(x - 0.258, x + 0.258, h + 0.315, h + 0.857, v - 0.834, v + 0.262 * n, zinc, pale)
    return
  }
  const wheel = 0x323234
  for (let i = 0; i < n; i++) {
    const z = v + i * 0.248,
      y = f.ground(x, z)
    const frame = 0x929996
    // Only the first basket is fully exposed when the trolleys nest.
    const s = i === 0 ? 0.81 : 0.251
    for (let j of [-1, 1]) {
      let a = x + j * 0.27,
        e = x + j * (i === 0 ? 0.196 : 0.246)
      f.bar(a, y + 0.398, z, e, y + 0.437, z - s, 0.016, frame, 4)
      f.bar(a, y + 0.803, z, e, y + (i === 0 ? 0.724 : 0.781), z - s, 0.018, zinc, 4)
      f.bar(a, y + 0.396, z, a, y + 0.804, z, 0.015, pale, 4)
      f.bar(a, y + 0.103, z - 0.088, a, y + 0.403, z, 0.019, frame, 4)
      f.bar(a, y + 0.408, z - 0.047, a, y + 0.972, z + 0.114, 0.016, frame, 4)
      f.bar(a, y + 0.177, z - 0.05, e, y + 0.161, z - s, 0.019, zinc, 4)
      f.bar(a - 0.024, y + 0.084, z - 0.073, a + 0.025, y + 0.084, z - 0.073, 0.067, wheel, 6)
      if (!i) {
        f.bar(e - 0.025, y + 0.083, z - s, e + 0.026, y + 0.083, z - s, 0.069, wheel, 6)
        f.bar(e, y + 0.428, z - s, e, y + 0.716, z - s, 0.015, zinc, 4)
        for (let r = 1; r < 5; r++) {
          const d = r / 5,
            w = a + (e - a) * d
          f.bar(w, y + 0.406, z - d * s, w, y + 0.805 - d * 0.081, z - d * s, 0.009, pale, 3)
        }
      }
      if (i === n - 1)
        for (let k = 0; k < 2; k++) {
          let t = y + 0.539 + k * 0.121
          f.bar(a, t, z, e, t - 0.025, z - s, 0.011, zinc, 4)
        }
    }
    f.bar(x - 0.283, y + 0.975, z + 0.116, x + 0.283, y + 0.975, z + 0.116, 0.024, color, 5)
    f.bar(x - 0.248, y + 0.798, z, x + 0.249, y + 0.798, z, 0.014, pale, 4)
    if (i === n - 1) {
      for (let j = -2; j < 3; j++) {
        let u = x + j * 0.083
        f.bar(u, y + 0.398, z, u, y + 0.792, z, 0.012, zinc, 4)
      }
      f.bar(x - 0.265, y + 0.394, z, x + 0.265, y + 0.394, z, 0.017, zinc)
      f.block(x - 0.205, x + 0.205, y + 0.507, y + 0.614, z, z + 0.012, color)
    }
  }
}
export function cartBay(f, x, z, lanes, n, color, setup, roof = false) {
  const width = lanes * 0.691 + 0.17
  const a = x - width * 0.5,
    e = x + width * 0.5
  const v = z - 0.962,
    V = z + 0.254 * n + 0.133
  if (setup) {
    // Match the rounded contact envelope to the last trolley, leaving the
    // adjacent lane clear even at the wide five-lane shelter on Żwirki.
    const length = V - v,
      r = Math.min(width, length) * 0.5 - 0.023
    if (width <= length) f.barrier(x, v + r, x, V - r, r, 'wózki', 1.208)
    else f.barrier(a + r, (v + V) * 0.5, e - r, (v + V) * 0.5, r, 'wózki', 1.208)
    return
  }
  const y = f.ground(x, z)
  for (let i = 0; i < lanes; i++) {
    cartsInLine(f, x + (i - (lanes - 1) * 0.5) * 0.696, z, Math.max(3, n - ((i * 7) % 3)), color)
  }
  for (let u of [a, e]) {
    for (let t of [v, V]) f.pole(u, y - 0.188, t, y + (roof ? 2.447 : 0.91), 0.042, zinc, 6)
    f.bar(u, y + 0.87, v, u, y + 0.87, V, 0.043, zinc)
    f.bar(u, y + 0.414, v, u, y + 0.414, V, 0.029, iron)
  }
  if (!roof) return
  canopy(f, a - 0.097, e + 0.097, y + 2.408, v - 0.143, V + 0.167, 0.156, color, Math.ceil(width * 0.5))
  for (let u of [a, e]) {
    const F = f.turn(u, v, -1)
    F.pane(v - V + 0.05, -0.05, y + 0.491, y + 2.364, 0, 0x80969b)
    F.flat(v - V + 0.05, -0.05, y + 1.182, y + 1.318, 0.013, color)
  }
  f.pane(a + 0.041, e - 0.041, y + 0.483, y + 2.377, v, 0x7d8481)
  f.flat(a + 0.046, e - 0.046, y + 1.18, y + 1.311, v + 0.015, color)
  f.bar(a, y + 0.872, v, e, y + 0.872, v, 0.045, zinc)
  f.bar(a, y + 2.35, v, e, y + 2.35, v, 0.039, zinc)
}
