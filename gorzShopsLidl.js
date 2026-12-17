import { iron, pale } from './gorzShopsFrame.js'
import {
  wall,
  panels,
  pipe,
  coping,
  louvre,
  exit,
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
import { code } from './gorzFlatsType.js'

const slate = 0x535a5c,
  mesh = 0x3f454a,
  stone = 0xc6c7bd,
  blue = 0x214f81

function roof(f) {
  const top = (_, v) => 5.822 + 0.0184 * v
  flatRoof(f, 0.024, 58.991, -31.521, -0.021, top, 0xddddda)
  flatRoof(f, -5.815, 0.214, -31.52, -21.19, 3.407, 0x848682)
  // Three fields follow the interruptions for vents and maintenance.
  for (let i = 0; i < 6; i++) photovoltaic(f, 24.033 + i * 2.813, -15.682, 2, 3, top, 1.147, 1.793, 0.168)
  for (let i = 0; i < 6; i++) photovoltaic(f, 24.033 + i * 2.813, -29.474, 2, 5, top, 1.147, 1.817, 0.167)
  for (let [i, n] of [3, 3, 4, 5, 5].entries())
    photovoltaic(f, 8.489 + i * 2.883, -29.442, 2, n, top, 1.137, 1.82, 0.167)
  f.flat(0.016, 58.988, 5.067, 6.042, -31.269, 0x9b9d9a)
  for (let x of [0.109, 58.724]) f.side(x, 5.086, 6.041, -31.479, -0.13, 0x93938f)
  f.flat(0.031, 58.947, 5.569, 6.01, -0.169, 0x83837e)
  for (let x of [-4.258, -2.163]) for (let v of [-27.91, -24.619]) condenser(f, x, v, 3.382, 1.776, 1.361, 2.786)
  for (let [x, v] of [
    [3.977, -15.682],
    [11.637, -7.653],
    [51.184, -23.331],
  ])
    condenser(f, x, v, top(x, v), 1.253, 0.517, 1.43)
}
function delivery(f) {
  const rear = f.turn(58.986, -31.521, 2)
  const east = f.turn(0.073, -21.257, 1)
  wall(rear, 0, 58.97, 6.023, 0xd3d1c7)
  wall(east, 0, 21.338, 6.025, stone, true)
  const side = f.turn(-5.849, -31.528, 1)
  wall(side, 0, 10.366, 3.747, 0x828684, true)
  wall(f.turn(0.073, -31.535, 2), 0, 5.942, 3.747, 0x828684, true)
  wall(f.turn(-5.849, -21.176), 0, 5.962, 3.748, stone)
  shutter(f, -2.916, 3.585, 3.034, -21.165)
  for (let x of [3.371, 21.21, 40.421, 54.882]) pipe(rear, x, 0, 5.91)
  for (let x of [10.735, 42.64]) exit(rear, x)
  exit(east, 18.653)
  if (f.detail) {
    louvre(east, 3.11, 1.281, 3.445, 0.641)
    louvre(east, 8.97, 1.281, 3.445, 0.641)
    for (let x of [1.476, 45.69]) louvre(rear, x, 1.359, 1.952, 1.305)
    f.block(-5.902, -5.682, -0.508, 0.407, -21.267, -5.227, 0x8e8d86, 0xb8b8b2)
    f.bar(-5.79, 0.891, -21.266, -5.79, 0.891, -5.411, 0.033, iron)
    for (let v = -21.174; v < -5; v += 2) f.bar(-5.788, 0.347, v, -5.788, 0.921, v, 0.032, iron)
  }
}
export function lidl(f, setup) {
  const end = f.turn(58.956, 0, -1)
  cartBay(f.turn(46.41, 1.677, 1), 0, 0, 2, 14, blue, setup)
  cartBay(f, 60.693, -18.484, 2, 16, blue, setup)
  for (let [u, v] of [
    [39.789, 2.681],
    [57.162, 2.663],
    [60.729, -6.456],
    [60.736, -20.713],
  ])
    column(f, u, v, 3.854, setup, 0.139, 0x979b9d)
  if (setup) {
    f.barrier(-5.792, -21.141, -5.792, -5.247, 0.118, 'bariera', 0.945)
    return
  }
  roof(f)
  delivery(f)
  wall(f, 0.031, 38.69, 6.028, stone)
  for (let u of [0.842, 20.355, 37.239]) pipe(f, u, 0, 5.935)
  exit(f, 8.02)
  if (f.detail) {
    louvre(f, 4.104, 0.811, 2.173, 1.329)
    // Fine horizontal joinery behind the display boards.
    panels(f, 14.861, 34.339, 1.141, 4.124, 0.024, 0xb4b5ad, 1.02, 4.912)
    for (let j = 0; j < 3; j++) {
      const x = 18.167 + j * 6.459
      f.block(x - 2.772, x + 2.771, 1.356, 3.976, 0.064, 0.167, mesh)
      f.flat(x - 2.658, x + 2.661, 1.466, 3.843, 0.173, [0x315271, 0x965d34, 0x456148][j])
      f.word(['ŚWIEŻO', 'PIECZYWO', 'WARZYWA'][j], x, 2.421, 0.19, 0.484, pale, 3.66, 0.018)
      f.flat(x - 0.631, x + 0.631, 2.042, 2.093, 0.204, 0xe5bd47)
    }
  }
  displayFront(f, 38.677, 58.916, 0.008, 3.697, -0.073, 'lidl', 50.458, { pitch: 1.946, width: 3.734, depth: 5.173 })
  panels(f, 38.572, 58.992, 3.695, 6.036, 0, slate, 0.665, 3.273)
  coping(f, 38.661, 59.036, 6.041, 0.026, mesh)
  wall(end, 0, 5.076, 6.017, slate, true)
  displayFront(end, 5.037, 17.634, 0.02, 3.711, -0.064, 'bread', Infinity, { pitch: 1.867 })
  panels(end, 5.024, 17.717, 3.704, 6.019, 0, slate, 0.691, 3.63)
  coping(end, 5.027, 17.665, 6.048, 0.022, mesh)
  wall(end, 17.6, 31.584, 6.023, stone)
  exit(end, 26.561)
  pipe(end, 30.563, 0, 5.945)
  canopy(f, 38.569, 61.64, 3.827, -0.036, 3.248, 0.627, slate, 9)
  canopy(end, 0.033, 28.015, 3.827, 0.047, 2.653, 0.627, slate, 10)
  if (f.detail) {
    for (let v of [3.952, 4.254]) {
      f.flat(38.57, 61.626, v, v + 0.031, 3.261, mesh)
      end.flat(0.05, 27.977, v, v + 0.031, 2.662, mesh)
    }
    code(f, '21', 56.941, 3.081, 0.067, 0.312, pale, 0.023)
    f.word('PIEKARNIA', 55.667, 4.028, 3.281, 0.231, pale, 2.597, 0.031, -19)
  }
  sign(f, 'lidl', 50.076, 3.94, 3.382, 2.342, true)
  sign(end, 'lidl', 3.216, 3.931, 2.771, 2.33, true)
}
