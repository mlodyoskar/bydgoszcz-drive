import { iron, pale, zinc } from './gorzShopsFrame.js'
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
  parapet,
} from './gorzShopsMetal.js'
import { displayFront } from './gorzShopsInside.js'
import { cartBay } from './gorzShopsCarts.js'
import { sign } from './gorzShopsBrand.js'
import { plaster, steel, red, bankomat, board, flag, ladder, eave } from './gorzShopsMarket.js'

const zincGrey = 0x8c8f89,
  concrete = 0xc4c4bf,
  stone = 0xafafa9
function roof(f) {
  const top = (u, v) => 4.287 - 0.0056 * v
  flatRoof(f, 0.047, 12.113, -12.611, 0.013, top, 0x737676)
  flatRoof(f, 12.083, 48.939, -24.647, 0.016, top, 0x747775)
  parapet(f, 0.157, 12.079, -12.399, -0.091, top, 4.708)
  parapet(f, 12.041, 48.802, -24.486, -0.092, top, 4.762)
  f.flat(0.018, 48.946, 4.248, 5.206, -0.098, steel)
  f.side(48.854, 4.256, 5.197, -24.603, 0.147, steel)
  // Dark short east-west runs leave an aisle around the centre of the roof.
  // The inner rear bay has a roof even though it is cut out of the map polygon.
  for (let [x, v, cols, rows] of [
    [1.731, -9.762, 7, 2],
    [9.132, -11.376, 5, 1],
    [1.281, -3.756, 4, 1],
    [13.049, -23.667, 5, 1],
    [13.112, -20.024, 5, 1],
    [17.449, -22.082, 5, 1],
    [12.839, -16.331, 8, 2],
    [16.227, -11.972, 6, 1],
    [16.382, -7.664, 5, 1],
    [24.242, -8.836, 5, 2],
    [22.989, -12.111, 16, 1],
    [29.548, -7.361, 4, 1],
    [35.897, -23.668, 5, 2],
    [41.137, -21.048, 5, 1],
    [39.713, -17.912, 7, 2],
    [35.866, -14.338, 10, 1],
    [41.523, -12.058, 4, 1],
    [42.272, -9.484, 4, 1],
    [42.262, -5.804, 4, 1],
    [10.097, -4.876, 24, 2],
    [34.418, -3.279, 5, 1],
  ]) {
    photovoltaic(f, x, v, cols, rows, top, 1.023, 1.533, 0.139)
  }
  for (let [x, v] of [
    [4.582, -6.527],
    [11.163, -8.28],
    [21.267, -8.089],
    [37.026, -8.314],
    [27.49, -15.094],
  ])
    condenser(f, x, v, top(x, v), 0.974, 0.621, 1.059)
}
function loading(f, setup) {
  const dock = f.turn(12.063, -12.589, 2)
  // Sheltered deliveries occupy the shallow bay off the back service lane.
  for (let u of [4.012, 8.209]) column(dock, u, 3.713, 3.987, setup, 0.078, zinc)
  if (setup) return
  const side = f.turn(0.041, -12.639, 1),
    recess = f.turn(12.091, -24.658, 1)
  const rear = f.turn(48.931, -24.636, 2)
  wall(rear, 0.008, 36.909, 4.731, 0xc0c0b9, true)
  wall(recess, 0, 12.117, 4.726, plaster)
  wall(side, 0, 12.698, 4.714, concrete)
  wall(dock, -0.023, 12.068, 4.718, plaster)
  shutter(dock, 6.118, 3.438, 3.165)
  canopy(dock, 3.768, 8.461, 3.928, -0.144, 4.092, 0.194, zincGrey, 3)
  for (let x of [1.938, 17.711, 34.648]) pipe(rear, x, 0, 4.638)
  pipe(side, 10.962, -0.076, 4.558)
  pipe(recess, 0.766, -0.031, 4.611)
  exit(dock, 1.832)
  exit(rear, 4.618)
  exit(side, 5.331)
  if (f.detail) {
    ladder(recess, 2.117, 0.823, 4.771)
    for (let x of [3.824, 6.193, 8.792]) louvre(recess, x, 0.976, 1.946, 1.544)
    for (let x of [12.971, 15.438, 23.846]) louvre(rear, x, 2.721, 1.914, 0.816)
    for (let u of [4.027, 8.239]) {
      dock.bar(u, 3.917, 2.886, u, 3.03, 3.716, 0.04, steel)
      dock.pole(u, -0.264, 3.706, 0.874, 0.109, 0xd5a83f, 6)
      for (let j = 0; j < 3; j++) dock.pole(u, 0.17 + j * 0.273, 3.706, 0.261 + j * 0.273, 0.114, iron, 6)
    }
  }
}
function frontage(f) {
  const end = f.turn(48.927, 0.016, -1)
  wall(f, 0.013, 28.475, 4.837, plaster)
  pipe(f, 0.799, -0.023, 4.639)
  pipe(f, 13.114, 0, 4.689)
  pipe(f, 27.567, 0, 4.689)
  exit(f, 8.884)
  displayFront(f, 28.431, 47.541, 0.013, 3.473, -0.061, 'grocery', 42.009, { pitch: 1.757, width: 3.708 })
  f.fill(47.452, 48.95, -1.428, 3.564, stone)
  eave(f, 0.011, 48.983, 3.423, 5.241, 0.131, 0x797b76)
  wall(end, 0, 24.713, 4.841, plaster)
  eave(end, 0, 24.772, 3.449, 5.244, 0.123, steel)
  end.fill(0.018, 7.011, 0.133, 3.455, stone, -37, 0.046)
  bankomat(end, 5.426, 0.073)
  canopy(f, 37.093, 50.093, 3.459, -0.013, 2.81, 0.383, steel, 6)
  canopy(end, 0.009, 9.277, 3.458, 0.032, 1.148, 0.387, steel, 4)
  for (let u of [39.123, 41.983, 44.843]) {
    f.bar(u, 3.809, 2.638, u, 5.121, 2.638, 0.056, zinc, 5)
    f.bar(u, 3.801, 1.416, u, 4.987, 2.638, 0.039, steel, 4)
  }
  f.box(38.56, 45.408, 3.79, 5.206, 2.583, 2.717, steel)
  sign(f, 'market', 41.983, 3.799, 2.761, 1.453, true)
  sign(end, 'market', 8.319, 3.83, 0.259, 1.516, true)
  exit(end, 21.072)
  pipe(end, 23.724, -0.121, 4.532)
  flag(f, 48.166, 2.316, 0.088, '1A')
  for (let j = 0; j < 3; j++) {
    board(f, 15.866 + j * 4.227, 1.188, 0.044, 3.699, j)
    board(end, 9.508 + j * 3.788, 1.184, 0.054, 3.169, [1, 0, 2][j])
  }
  if (f.detail) {
    f.word('PIECZYWO', 32.329, 3.981, 0.245, 0.384, pale, 3.616, 0.045, -19)
    f.course(30.503, 34.151, 3.81, 3.871, 0.211, 0.284, 0xc8933d)
    louvre(f, 4.916, 1.289, 1.637, 0.941)
    for (let x of [6.921, 18.007]) end.flat(x - 0.022, x + 0.019, 0.427, 3.428, 0.034, 0x8d8982)
  }
}
export function inowroclawska(f, setup) {
  cartBay(f.turn(38.649, 1.269, 1), 0, 0, 2, 14, red, setup)
  loading(f, setup)
  for (let [u, v] of [
    [37.283, 2.449],
    [49.596, 2.422],
  ])
    column(f, u, v, 3.527, setup, 0.109, zinc)
  if (setup) {
    f.barrier(24.759, -24.558, 36.126, -24.553, 0.135, 'mur', 4.734)
    return
  }
  roof(f)
  frontage(f)
}
