import { iron, pale, zinc } from './gorzShopsFrame.js'
import { disk } from './gorzShopsBrand.js'

const wood = 0x9c6d45,
  bronze = 0xad8751,
  cocoa = 0x57392c,
  ivory = 0xe6c99c
function cake(f, x, y, v, k) {
  const glaze = [0xb28770, 0xd9b690, 0x964f42, 0x745143][k % 4]
  f.pole(x, y, v, y + 0.018, 0.161, 0xcfac71, 9, 19, 0.151)
  f.pole(x, y + 0.017, v, y + 0.139, 0.143, glaze, 9)
  f.pole(x, y + 0.138, v, y + 0.143, 0.146, k % 2 ? ivory : cocoa, 9, 19, 0.001)
  f.pole(x, y + 0.092, v, y + 0.115, 0.146, pale, 9)
  for (let j = 0; j < 4; j++) {
    const a = j * 1.571
    f.pole(
      x + Math.cos(a) * 0.091,
      y + 0.142,
      v + Math.sin(a) * 0.091,
      y + 0.197,
      0.028,
      j % 2 ? 0xa73c37 : 0x892428,
      4,
      19,
      0.007,
    )
  }
}
function glassCase(f, a, e, y, v, full) {
  f.box(a, e, y, y + 0.543, v - 0.919, v, wood, 0xdec89e)
  f.fill(a + 0.026, e - 0.026, y + 0.108, y + 0.518, 0xad7245, -33, v + 0.008)
  f.flat(a, e, y + 0.484, y + 0.523, v + 0.014, bronze, -19)
  f.box(a - 0.011, e + 0.011, y + 0.543, y + 0.591, v - 0.883, v + 0.066, zinc, pale)
  const n = Math.max(2, Math.floor((e - a) / 0.471))
  for (let i = 0; i < 2; i++) {
    const t = y + 0.591 + i * 0.323
    f.lip(a, e, t, v - 0.79, v - 0.029, 0xdbc69e)
    f.course(a, e, t - 0.034, t + 0.018, v - 0.671, v - 0.038, bronze)
    for (let j = 0; j < n; j++) {
      const x = a + ((j + 0.5) * (e - a)) / n
      if (full && !(i === 1 && j % 2)) cake(f, x, t + 0.019, v - 0.218, j + i)
      else {
        for (let q = 0; q < 2; q++) {
          const u = x - 0.091 + q * 0.196
          f.box(
            u - 0.078,
            u + 0.078,
            t + 0.027,
            t + 0.178,
            v - 0.302,
            v - 0.123,
            q % 2 ? 0xb3905d : 0x7b4c37,
            0xf2daac,
          )
          f.flat(u - 0.071, u + 0.071, t + 0.092, t + 0.117, v - 0.119, 0xddd0b4)
        }
      }
      f.flat(x - 0.067, x + 0.067, t + 0.02, t + 0.078, v - 0.045, ivory, -19)
    }
    f.pane(a + 0.023, e - 0.023, t + 0.024, t + 0.311, v + 0.017, 0x546363)
  }
  for (let x of [a, e]) f.rail(x - 0.021, x + 0.021, y + 0.555, y + 1.273, v - 0.836, v + 0.025, bronze)
  f.course(a, e, y + 1.22, y + 1.267, v - 0.821, v + 0.056, 0xae915c)
  f.lip(a - 0.012, e + 0.012, y + 1.273, v - 0.831, v + 0.036, 0xe3cec1)
}
function bread(f, a, e, y, v) {
  const n = Math.max(3, Math.floor((e - a) / 0.221))
  f.flat(a, e, y + 0.21, y + 2.065, v, cocoa)
  for (let j = 0; j < 4; j++) {
    const b = y + 0.339 + j * 0.394,
      offset = v + 0.412
    f.course(a, e, b, b + 0.046, v, offset, wood)
    f.flat(a, e, b + 0.041, b + 0.071, offset + 0.009, 0xe1b678, -19)
    for (let k = 0; k < n; k++) {
      let x = a + ((k + 0.5) * (e - a)) / n
      const c = [0xc78d46, 0xa96732, 0xc78845, 0xc89055][(j + k) % 4]
      const top = b + 0.172 + f.R() * 0.189
      f.bar(x, b + 0.104, offset - 0.074, x + 0.033, top, v + 0.142, 0.081, c, 5)
      f.flat(x - 0.026, x + 0.057, b + 0.094, b + 0.108, offset + 0.014, 0x765034)
    }
  }
  for (let x of [a, e]) f.rail(x - 0.046, x + 0.046, y + 0.16, y + 2.09, v - 0.024, v + 0.424, 0x976646)
}
function coffee(f, x, y, v) {
  f.box(x - 0.559, x + 0.562, y, y + 0.764, v - 0.521, v + 0.104, 0x665144)
  f.box(x - 0.631, x + 0.636, y + 0.76, y + 0.832, v - 0.702, v + 0.186, pale)
  f.block(x - 0.413, x + 0.413, y + 0.833, y + 1.267, v - 0.497, v + 0.033, iron, zinc)
  f.block(x - 0.428, x + 0.428, y + 1.174, y + 1.313, v - 0.456, v + 0.132, zinc, pale)
  for (let j of [-1, 1]) {
    const u = x + j * 0.196
    f.pole(u, y + 1.099, v + 0.077, y + 1.172, 0.044, iron)
    f.pole(u, y + 0.842, v + 0.092, y + 0.977, 0.063, 0xe3dcce, 6, 19, 0.081)
    f.bar(u - 0.124, y + 1.114, v + 0.131, u + 0.015, y + 1.119, v + 0.11, 0.017, iron)
  }
}
function place(f, x, y, v) {
  f.pole(x, y, v, y + 0.686, 0.049, iron, 7)
  f.pole(x, y + 0.684, v, y + 0.734, 0.364, wood, 10)
  f.pole(x, y + 0.735, v, y + 0.737, 0.364, 0xaf8055, 10, 19, 0.002)
  for (let j of [-1, 1]) {
    const X = x + j * 0.566
    f.box(X - 0.188, X + 0.188, y + 0.392, y + 0.467, v - 0.174, v + 0.17, 0x9a784e)
    for (let q of [-1, 1]) f.bar(X + q * 0.157, y, v + 0.071, X + q * 0.139, y + 0.414, v + 0.003, 0.021, iron)
    f.box(X + j * 0.152 - 0.021, X + j * 0.152 + 0.021, y + 0.427, y + 0.81, v - 0.161, v + 0.153, 0x836342)
  }
}
export function bakery(f, a, e, b, t, v, V, door, full) {
  const mid = (a + e) * 0.5
  const stock = Math.min(5.347, (e - a) * 0.53)
  bread(f, a + 0.207, a + stock, b, V + 0.137)
  if (full) {
    coffee(f, e - 0.882, b, V + 1.319)
    const X = e - 1.742
    f.block(X - 1.246, X + 1.246, b + 1.65, b + 2.37, V + 0.041, V + 0.129, 0x493627)
    for (let x of [X - 0.742, X, X + 0.742]) {
      disk(f, x, b + 2.068, V + 0.141, 0.123, ivory)
      for (let j = 0; j < 2; j++)
        f.flat(x - 0.219, x + 0.192, b + 1.766 + 0.084 * j, b + 1.779 + 0.084 * j, V + 0.149, bronze)
    }
  }
  const l = a + 0.234,
    r = Math.min(e - 0.199, l + (full ? 3.633 : 2.188))
  glassCase(f, l, r, b + 0.027, v - 1.188, full)
  if (full && e - mid > 2.42) {
    place(f, e - 1.228, b + 0.013, v - 1.014)
    place(f, e - 2.707, b + 0.013, v - 1.221)
  }
  for (let j = 0; j < 3; j++) {
    const x = a + ((e - a) * (j + 0.5)) / 3,
      V = v - 1.746
    const t0 = t - 0.761 - (j % 2) * 0.18
    f.pole(x, t0, V, t, 0.013, bronze, 4)
    f.pole(x, t0 - 0.192, V, t0, 0.204, bronze, 8, 19, 0.079)
    f.pole(x, t0 - 0.203, V, t0 - 0.191, 0.193, pale, 8, -19, 0.001)
  }
}
