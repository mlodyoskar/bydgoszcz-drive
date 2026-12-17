import { iron, pale, zinc } from './gorzShopsFrame.js'
import { wall, panels, pipe, exit, louvre, shutter, canopy, condenser, flatRoof, parapet } from './gorzShopsMetal.js'
import { displayFront } from './gorzShopsInside.js'
import { sign } from './gorzShopsBrand.js'
import { plaster, steel, flag, ladder } from './gorzShopsMarket.js'

const carmine = 0xa62b29,
  clay = 0xbb4939,
  cream = 0xe1dfd5
function service(f) {
  const end = f.turn(38.993, 0.029, -1),
    left = f.turn(0.038, -8.821, 1)
  const rear = f.turn(39.018, -10.851, 2),
    annex = f.turn(6.042, -8.808, 2)
  wall(end, 0, 10.921, 4.812, plaster)
  wall(left, -0.01, 8.886, 4.826, 0xd3d4d0)
  wall(rear, -0.023, 33.011, 4.769, plaster)
  wall(annex, -0.028, 6.04, 4.747, cream)
  wall(f.turn(6.005, -10.872, 1), 0, 2.078, 4.787, plaster)
  shutter(rear, 26.273, 2.93, 2.862)
  exit(rear, 5.605)
  exit(annex, 3.562)
  pipe(left, 0.834, -0.163, 4.729)
  pipe(end, 10.017, -0.179, 4.741)
  for (let x of [7.132, 19.718, 30.118]) pipe(rear, x, -0.093, 4.643)
  if (!f.detail) return
  ladder(rear, 14.614, 0.969, 4.796)
  for (let x of [7.418, 9.145, 19.265]) louvre(rear, x, 1.61, 1.366, 1.012)
  for (let u of [2.351, 6.978]) louvre(left, u, 2.798, 0.944, 0.662)
  for (let u of [1.667, 3.672]) {
    end.box(u - 0.563, u + 0.553, 3.053, 3.73, 0.072, 0.571, 0x9d9f9e, pale)
    louvre(end, u, 3.134, 1.002, 0.514, 0.571)
    end.bar(u - 0.596, 3.061, 0.075, u + 0.608, 3.061, 0.075, 0.039, zinc, 4)
  }
}
function roof(f) {
  flatRoof(f, 0.009, 39.031, -8.844, 0.08, 4.398, 0x737371)
  flatRoof(f, 5.986, 39.036, -10.895, -8.801, 4.398, 0x737371)
  parapet(f, 0.157, 38.851, -8.663, -0.098, 4.352, 4.743)
  parapet(f, 6.09, 38.899, -10.707, -8.844, 4.369, 4.726)
  for (let x of [6.127, 9.145]) condenser(f, x, -6.899, 4.379, 0.88, 0.713, 1.388)
  for (let x of [15.674, 17.425, 21.687, 23.338, 31.624, 33.483]) condenser(f, x, -5.572, 4.388, 0.841, 1.119, 1.286)
  for (let u of [4.13, 13.7, 30.916, 34.327]) f.pole(u, 4.389, -3.702, 4.883, 0.118, zinc, 6)
}
// The short, separate block outside the construction fence is still trading.
export function pepco(f, setup) {
  if (setup) return
  roof(f)
  service(f)
  f.fill(0.002, 1.738, -1.37, 3.556, cream)
  f.fill(36.179, 39.029, -1.374, 3.532, cream)
  displayFront(f, 1.728, 21.375, 0.027, 3.381, -0.045, 'fashion', 13.106, {
    pitch: 1.923,
    width: 3.231,
    metal: carmine,
    depth: 4.744,
  })
  displayFront(f, 21.363, 36.191, 0.027, 3.381, -0.045, 'home', Infinity, {
    pitch: 1.861,
    metal: carmine,
    depth: 4.071,
  })
  for (let [a, e] of [
    [1.734, 11.476],
    [14.726, 36.17],
  ]) {
    f.block(a, e, -0.991, 0.423, 0.013, 0.081, carmine, clay)
    f.flat(a, e, 0.411, 0.45, 0.089, clay)
    if (f.detail) {
      for (let u = a + 0.311; u < e; u += 1.865) f.flat(u - 0.007, u + 0.009, -0.092, 0.418, 0.085, 0x75332c)
    }
  }
  f.fill(1.718, 36.21, 3.379, 3.592, cream)
  canopy(f, -0.052, 39.067, 3.449, -0.092, 1.373, 0.218, cream, 15)
  f.box(-0.023, 39.031, 3.592, 4.778, 1.049, 1.287, 0x56595c, steel)
  panels(f, -0.018, 39.022, 3.694, 4.802, 1.299, 0x6f7072, 1.16, 3.741)
  f.lip(0, 39.028, 4.763, -0.129, 1.286, zinc)
  for (let u of [0, 39.018]) f.side(u, 3.554, 4.795, -0.038, 1.308, 0x696b6b)
  for (let x of [5.26, 13.073, 30.427]) sign(f, 'pepco', x, 3.732, 1.324, 0.974, true)
  flag(f, 0.904, 2.342, 0.028, '23')
  if (!f.detail) return
  f.g.quad(
    f.p(0.623, 3.422, 1.006),
    f.p(38.373, 3.422, 1.006),
    f.p(38.373, 3.422, 1.081),
    f.p(0.623, 3.422, 1.081),
    -19,
    0xf2dab0,
  )
  for (let [x, w, name] of [
    [20.553, 3.739, 'MODA'],
    [35.477, 3.767, 'DOM'],
  ]) {
    f.box(x - w * 0.5, x + w * 0.5, 3.803, 4.669, 1.339, 1.444, 0x44484b)
    f.flat(x - w * 0.5 + 0.058, x + w * 0.5 - 0.058, 3.853, 4.622, 1.453, 0x27668c)
    f.word(name, x, 4.044, 1.469, 0.381, pale, 2.106, 0.037, -19)
  }
  f.block(37.146, 38.424, 0.562, 2.538, 0.017, 0.106, iron)
  for (let i = 0; i < 5; i++)
    f.flat(37.225, 38.354, 0.676 + i * 0.351, 0.923 + i * 0.351, 0.112, i % 2 ? 0x929591 : 0xc2c3b9)
}
