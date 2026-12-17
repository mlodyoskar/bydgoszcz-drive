import { iron, pale, zinc } from './gorzShopsFrame.js'
import {
  wall,
  panels,
  apron,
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

const slate = 0x42494d,
  blue = 0x1d5795

function ribbon(f, a, e) {
  panels(f, a, e, 3.994, 6.079, 0.03, slate, 0.182, 7.165)
  coping(f, a, e, 6.065, 0.047, iron)
}
function glazed(f, a, e, t, u) {
  const wood = 0x965c39
  displayFront(f, a, e, 0.026, t, -3.246, 'grocery', u, { pitch: 1.886, width: 3.408, openLeft: true })
  for (let p of [5.301, 10.628, 16.144]) {
    f.block(p - 0.589, p + 0.589, 0.07, t, -3.228, -3.034, wood)
    f.fill(p - 0.557, p + 0.557, 0.135, t - 0.053, 0xb57541, -33, -3.023)
    for (let i = 0; i < 4; i++) {
      let x = p - 0.281 + 0.192 * i
      f.bar(x, 1.572, -3.009, x + 0.161, 2.104 + i * 0.112, -3.008, 0.028, 0xd3984b)
    }
  }
}
function sides(f) {
  const left = f.turn(-0.148, -61.667, 1),
    right = f.turn(28.557, 0, -1),
    rear = f.turn(35.146, -61.667, 2)
  wall(left, 0, 53.629, 6.048, 0x818487, true)
  apron(left, 53.629, 58.451, 0.093)
  displayFront(left, 53.629, 58.451, 0.021, 3.988, -0.013, 'grey')
  panels(left, 53.629, 58.451, 3.982, 6.059, 0, slate, 0.181, 5.691)
  ribbon(left, 58.451, 61.762)
  sign(left, 'aldi', 60.161, 4.104, 0.126, 2.141)
  for (let x of [3.44, 24.091, 48.114]) pipe(left, x, 0, 5.947)
  for (let x of [8.705, 31.065]) exit(left, x)
  if (f.detail) {
    louvre(left, 4.92, 1.331, 2.157, 1.002)
    louvre(left, 11.774, 0.781, 1.79, 1.328)
  }
  wall(right, 3.155, 56.764, 5.321, 0x8c9499, true)
  ribbon(right, -0.052, 3.298)
  for (let x of [6.448, 23.115, 53.118]) pipe(right, x, 0, 5.218)
  for (let x of [18.445, 34.253]) exit(right, x)
  wall(rear, 0, 35.305, 6.048, 0x999e9b, true)
  pipe(rear, 12.531, 0, 5.94)
  pipe(rear, 31.039, 0, 5.94)
  const wing = f.turn(35.154, -56.621, -1)
  wall(wing, 0, 5.272, 5.355, 0x747a7c, true)
  wall(f.turn(28.42, -56.552), 0, 6.773, 5.349, 0x777e81, true)
  shutter(f, 31.886, 3.61, 3.542, -56.535)
}
function solar(f) {
  const roof = (x) => 5.899 - 0.0354 * x
  flatRoof(f, -0.17, 28.641, -61.766, 0.054, roof, 0xd0cdc4)
  flatRoof(f, 28.484, 35.192, -61.844, -56.49, 5.297, 0xaba8a0)
  // The fascia rises above the eastern roof slope.
  f.flat(-0.143, 28.656, 4.826, 6.05, -0.27, 0x828684)
  for (let [v, n] of [
    [-48.443, 6],
    [-35.48, 9],
    [-16.958, 6],
  ]) {
    photovoltaic(f, 9.27, v, 4, n, roof, 1.18, 1.943, 0.109)
  }
  photovoltaic(f, 15.113, -35.591, 6, 6, roof, 1.126, 1.942, 0.114)
  photovoltaic(f, 15.113, -23.754, 4, 3, roof, 1.17, 1.907, 0.114)
  for (let u of [21.994, 24.259, 26.633]) condenser(f, u, -58.455, roof(u) - 0.027, 1.881, 0.702, 1.07)
  condenser(f, 5.846, -52.897, roof(5.846) - 0.038, 1.772, 0.689, 0.919)
}
export function aldi(f, setup) {
  if (setup) return
  cartBay(f.turn(15.519, -1.23, 1), 0, 0, 2, 14, blue, false)
  for (let q of [0.433, 23.123, 28.147]) column(f, q, -0.459, 4.123, false, 0.16, 0x8d8982)
  sides(f)
  solar(f)
  canopy(f, -0.15, 28.697, 3.922, -3.398, 0.109, 0.116, 0x56595c, 12)
  ribbon(f, -0.144, 28.646)
  glazed(f, -0.137, 23.619, 3.961, 20.36)
  f.fill(23.621, 28.669, -1.135, 4.02, 0xae7242, -33, -3.166)
  f.side(28.664, -0.67, 4.028, -3.239, 0, 0x724d29)
  if (f.detail) {
    for (let h = 0.123; h < 3.939; h += 0.226) f.flat(23.629, 28.619, h, h + 0.016, -3.15, 0x734728)
    code(f, '43', 26.75, 2.371, -3.079, 0.458, pale, 0.023)
    f.block(24.111, 25.872, 0.838, 2.801, -3.127, -3.011, iron)
    f.flat(24.194, 25.796, 0.928, 2.721, -2.998, 0xbdd5da)
    f.word('ALDI', 24.995, 2.245, -2.982, 0.226, blue, 1.028, 0.013)
    for (let j = 0; j < 4; j++) f.flat(24.47, 25.626, 1.619 + 0.117 * j, 1.656 + 0.117 * j, -2.987, zinc)
  }
  sign(f, 'aldi', 5.49, 4.09, 0.155, 2.336, true)
}
