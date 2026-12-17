import { face } from './shell.js'
import { iron, zinc } from './gorzShopsFrame.js'
import {
  wall,
  pipe,
  exit,
  louvre,
  shutter,
  canopy,
  column,
  photovoltaic,
  condenser,
  flatRoof,
} from './gorzShopsMetal.js'
import { displayFront } from './gorzShopsInside.js'
import { cartBay } from './gorzShopsCarts.js'
import { sign } from './gorzShopsBrand.js'
import { plaster, steel, red, bankomat, board, flag, ladder } from './gorzShopsMarket.js'

const apex = 11.91
const plane = (u) => 8.648 - Math.abs(u - apex) * 0.295
const tin = 0x8c8a83

// Kossaka 17 has a long tiled saddle, with a second low service structure
// at the back. The entrance projects over 6 m beyond the mapped foundation.
function saddle(f) {
  const top = (u, v) => f.p(u, plane(u), v)
  const skin = (a, e, v, V) => face(f.g, [[top(a, v), top(e, v), top(e, V), top(a, V)]], 54, 0xf5eddf, 3.54, 3.216)
  skin(-0.341, 3.988, -43.517, 0.322)
  skin(3.988, apex, -43.517, 6.615)
  skin(apex, 24.817, -43.517, 6.615)
  const flash = (a, e, v) => {
    const y = plane(a),
      Y = plane(e)
    f.g.quad(f.p(a, y - 0.238, v), f.p(e, Y - 0.238, v), f.p(e, Y + 0.028, v), f.p(a, y + 0.028, v), 19, tin)
    if (f.detail) {
      f.bar(a, y + 0.015, v, e, Y + 0.015, v, 0.054, zinc)
      f.bar(a, y - 0.234, v, e, Y - 0.234, v, 0.026, steel, 4)
    }
  }
  for (const v of [-43.515, 6.612]) {
    flash(v > 0 ? 3.99 : -0.34, apex, v)
    flash(apex, 24.812, v)
  }
  flash(-0.341, 3.986, 0.317)
  for (let [x, v] of [
    [-0.342, 0.334],
    [3.992, 6.625],
    [24.816, 6.623],
  ]) {
    const y = plane(x),
      b = x === 3.992 ? 0.311 : -43.537
    if (x !== 3.992) f.lip(x - 0.442, x + 0.46, y - 0.233, b, v, 0x908b82)
    f.side(x, y - 0.231, y + 0.031, b, v, tin)
    f.bar(x, y - 0.204, b, x, y - 0.204, v, 0.097, tin, 6)
  }
  f.bar(apex, 8.617, -43.578, apex, 8.617, 6.692, 0.121, 0x924e37, 8)
  photovoltaic(f, 13.202, -19.693, 7, 13, plane, 1.121, 1.946, 0.016)
  photovoltaic(f, 13.202, -31.121, 7, 2, plane, 1.121, 1.923, 0.016)
  for (let [x, v] of [
    [3.317, -37.76],
    [4.542, -37.776],
    [14.062, -25.819],
  ]) {
    const y = plane(x)
    f.pole(x, y - 0.137, v, y + 0.491, 0.276, zinc, 8)
    f.pole(x, y + 0.417, v, y + 0.572, 0.341, steel, 8)
    f.pole(x, y + 0.561, v, y + 0.632, 0.426, tin, 8)
  }
}
// Gable walls meet beneath the flashing. A narrow recessed return on
// the left separates the old line of the market from the glass extension.
function wedge(f, a, e, y, v) {
  const loop = [
    [a, y],
    [e, y],
    [e, plane(e) - 0.094],
  ]
  if (a < apex && e > apex) loop.push([apex, 8.544])
  loop.push([a, plane(a) - 0.094])
  face(f.g, [loop.map(([x, t]) => f.p(x, t, v))], -37, plaster)
  const z = v + (v < 0 ? -0.293 : 0.445),
    cuts = a < apex && e > apex ? [a, apex, e] : [a, e]
  for (let j = 1; j < cuts.length; j++) {
    const u = cuts[j - 1],
      U = cuts[j]
    f.g.quad(
      f.p(u, plane(u) - 0.223, v),
      f.p(U, plane(U) - 0.223, v),
      f.p(U, plane(U) - 0.223, z),
      f.p(u, plane(u) - 0.223, z),
      19,
      0x7d7a71,
    )
  }
}
function wings(f) {
  // The two lower heights are the cold store and the separate utility room.
  flatRoof(f, -4.982, 0.076, -30.625, -22.118, 4.157, 0x8e8d88)
  flatRoof(f, -6.812, 0.081, -43.294, -30.571, 4.741, 0x9b9790)
  flatRoof(f, -8.676, -4.677, -45.226, -41.782, 3.112, 0x88857e)
  const left = f.turn(-0.037, -43.314, 1),
    right = f.turn(24.514, 6.2, -1)
  const cold = f.turn(-4.961, -30.631, 1),
    rear = f.turn(-6.803, -41.779, 1)
  wall(cold, 0, 8.562, 4.233, 0xccc8be, true)
  wall(rear, 0, 11.169, 4.806, plaster)
  wall(f.turn(-6.802, -30.614), 0, 1.872, 4.811, plaster)
  wall(f.turn(-4.949, -22.147), 0, 4.942, 4.217, plaster)
  shutter(f, -2.551, 3.573, 3.226, -22.117)
  if (f.detail) canopy(f, -4.717, -0.377, 3.555, -22.227, -20.806, 0.136, zinc, 2)
  wall(f.turn(-8.671, -45.24, 1), 0, 3.463, 3.141, steel, true)
  wall(f.turn(-8.671, -41.777), 0, 1.974, 3.139, steel, true)
  wall(f.turn(-4.664, -45.246, 2), 0, 4.046, 3.136, steel, true)
  wall(f.turn(-4.667, -43.249, -1), 0, 2.048, 3.151, steel, true)
  wall(f.turn(-0.029, -43.278, 2), 0, 4.684, 4.797, plaster)
  wedge(f, -0.039, 24.535, -1.37, -43.279)
  wall(left, 0, 43.334, 4.943, plaster)
  wall(right, 0, 49.506, 4.768, plaster)
  const back = f.turn(24.538, -43.291, 2)
  exit(left, 37.83)
  exit(right, 37.334)
  exit(rear, 6.28)
  exit(back, 9.743)
  for (let x of [1.124, 17.274, 30.689, 47.891]) pipe(right, x, -0.08, 4.716)
  for (let x of [23.919, 42.397]) pipe(left, x, -0.08, 4.932)
  if (f.detail) {
    pipe(rear, 10.437, 0, 4.736)
    louvre(rear, 2.278, 1.059, 2.894, 1.381)
    for (let t of [3.123, 6.279]) louvre(cold, t, 0.728, 2.267, 1.544)
    for (let t of [18.798, 21.253]) louvre(back, t, 1.077, 1.865, 1.043)
    for (let t of [11.241, 19.584, 28.219]) louvre(right, t, 3.429, 2.577, 0.357)
    ladder(back, 5.726, 0.948, 4.387)
    condenser(f, -4.735, -38.148, 4.709, 1.37, 0.876, 1.431)
    for (let j = 0; j < 3; j++) board(left, 26.447 + j * 4.203, 1.183, 0.041, 3.643, j)
    for (let j = 0; j < 4; j++) right.flat(3.534 + j * 8, 3.559 + j * 8, 0.397, 4.726, 0.015, 0x908e84)
  }
}
export function kossaka17(f, setup) {
  cartBay(f, 2.548, 1.343, 3, 14, red, setup)
  for (let [u, v] of [
    [1.179, 6.992],
    [24.374, 6.972],
  ])
    column(f, u, v, 3.593, setup, 0.091, tin)
  if (setup) {
    f.barrier(4.204, 6.171, 24.493, 6.171, 0.144, 'mur', 4.316)
    for (let x of [4.191, 24.482]) f.barrier(x, 0, x, 6.206, 0.119, 'mur', 4.831)
    return
  }
  saddle(f)
  wings(f)
  wedge(f, 0, 4.19, -1.331, 0.003)
  wedge(f, 4.14, 24.544, 3.478, 6.166)
  f.side(4.143, -1.491, plane(4.136) - 0.101, 0.007, 6.189, plaster)
  f.side(4.006, plane(4.1) - 0.237, plane(4.1), 0.213, 6.595, tin)
  f.fill(4.143, 7.596, -1.342, 3.514, plaster, -37, 6.188)
  displayFront(f, 7.589, 24.333, 0.023, 3.532, 6.148, 'grocery', 20.715, {
    pitch: 1.817,
    width: 3.532,
    depth: 8.542,
    bankomat: 17.4,
  })
  f.fill(24.258, 24.541, -1.326, 3.527, plaster, -37, 6.181)
  canopy(f, 1.021, 25.391, 3.555, 5.914, 7.299, 0.261, tin, 9)
  canopy(f, 1.023, 4.151, 3.555, -0.023, 5.928, 0.264, tin, 2)
  sign(f, 'market', 13.79, 4.246, 6.186, 1.937, true)
  sign(f.turn(-0.037, -43.314, 1), 'market', 37.718, 2.613, 0.07, 1.671, true)
  if (!f.detail) return
  f.flat(1.039, 25.353, 3.592, 3.725, 7.319, 0xd7d5cb)
  for (const x of [6.031, 13.799, 22.17]) {
    f.bar(x, 4.168, 6.178, x, 3.79, 7.269, 0.027, tin)
    f.bar(x, 4.166, 6.181, x, 4.159, 6.621, 0.042, iron)
  }
  // The surveyed ATM is visible 8 m into the vestibule.
  bankomat(f, 17.399, -2.185, 0.039)
  flag(f, 6.558, 2.181, 6.21, '17')
  f.block(5.02, 6.026, 0.826, 1.931, 6.22, 6.272, steel)
  for (let j = 0; j < 5; j++) f.flat(5.143, 5.933, 1.078 + j * 0.133, 1.133 + j * 0.133, 6.28, 0xb7b9b6)
}
