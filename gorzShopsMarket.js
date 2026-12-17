import { iron, pale, zinc } from './gorzShopsFrame.js'
import { panels, coping } from './gorzShopsMetal.js'
import { line } from './gorzShopsBrand.js'
import { code } from './gorzFlatsType.js'

export const plaster = 0xe6e1d4,
  steel = 0x575958,
  red = 0xba282f
const gold = 0xefbc43
// Recessed keyboard, lit anti-glare hood, narrow cash shutter and card reader.
export function bankomat(f, x, v = 0, y = 0) {
  const A = x - 0.432,
    E = x + 0.432
  f.block(A - 0.054, E + 0.054, y - 0.113, y + 2.277, v, v + 0.147, iron)
  f.course(A - 0.041, E + 0.041, y + 1.921, y + 2.238, v + 0.158, v + 0.237, 0x275272)
  f.block(A, E, y + 0.11, y + 1.848, v + 0.161, v + 0.299, zinc)
  if (!f.detail) return
  f.word('BANKOMAT', x, y + 2.031, v + 0.249, 0.103, pale, 0.792, 0.009, -19)
  f.block(A - 0.032, E + 0.032, y + 1.734, y + 1.887, v + 0.227, v + 0.47, 0x33404a)
  f.flat(A + 0.097, E - 0.199, y + 1.19, y + 1.694, v + 0.307, iron)
  f.flat(A + 0.151, E - 0.268, y + 1.233, y + 1.618, v + 0.313, 0x377090, -19)
  for (let i = 0; i < 4; i++) {
    const t = y + 1.263 + i * 0.098
    for (let u of [A + 0.127, E - 0.241]) f.flat(u - 0.015, u + 0.016, t, t + 0.035, v + 0.322, pale)
    f.flat(A + 0.186, A + 0.335, t, t + 0.02, v + 0.324, 0xb6ced6, -19)
  }
  f.block(E - 0.166, E - 0.027, y + 1.38, y + 1.448, v + 0.309, v + 0.358, 0x41865c)
  f.flat(E - 0.154, E - 0.044, y + 1.404, y + 1.428, v + 0.364, 0x242827)
  f.block(A + 0.065, E - 0.073, y + 0.948, y + 1.08, v + 0.298, v + 0.543, steel, 0x93958f)
  f.flat(x - 0.17, x + 0.176, y + 0.745, y + 0.821, v + 0.306, iron)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      let u = x - 0.137 + i * 0.071,
        t = v + 0.331 + j * 0.049
      f.lip(u, u + 0.056, y + 1.088, t, t + 0.036, i === 3 ? [red, gold, iron, 0x518550][j] : iron)
    }
  for (let u of [A + 0.037, E - 0.041])
    f.block(u - 0.027, u + 0.027, y + 1.079, y + 1.741, v + 0.284, v + 0.449, 0x626664)
}
// Cladding caps and the orange strip follow the actual stepped sections.
export function eave(f, a, e, y, Y, v, m = steel) {
  panels(f, a, e, y, Y, v, m, 0.618, 2.788)
  coping(f, a, e, Y, v, zinc)
  f.course(a, e, y - 0.011, y + 0.087, v, v + 0.095, red)
  if (f.detail) {
    f.flat(a, e, y + 0.089, y + 0.125, v + 0.069, gold)
    f.flat(a, e, y + 0.13, y + 0.174, v + 0.074, 0x3e403f)
  }
}
export function flag(f, x, y, v, n) {
  if (!f.detail) return
  const w = 0.323 + (n.length - 2) * 0.061
  f.block(x - w, x + w, y, y + 0.434, v, v + 0.046, 0x255675)
  code(f, n, x, y + 0.08, v + 0.055, 0.262, pale, 0.013)
}
export function board(f, x, y, v, w, kind) {
  const a = x - w * 0.5,
    e = x + w * 0.5
  f.block(a, e, y, y + 1.89, v, v + 0.114, steel)
  const col = kind === 0 ? 0x73503b : kind === 1 ? 0x536e40 : 0x9e4443
  f.flat(a + 0.051, e - 0.051, y + 0.073, y + 1.831, v + 0.12, col)
  if (!f.detail) return
  f.flat(a + 0.105, e - 0.108, y + 0.138, y + 0.229, v + 0.127, gold)
  f.word(['PIECZYWO', 'WARZYWA', 'ŚWIEŻO'][kind], x, y + 0.417, v + 0.139, 0.331, pale, w * 0.74, 0.012)
  if (kind === 0) {
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 0.419
      line(f, u - 0.113, y + 0.89, u + 0.058, y + 1.632, v + 0.13, 0.029, gold)
      for (let i = 0; i < 5; i++) {
        const c = u - 0.073 + i * 0.024,
          t = y + 1.089 + i * 0.111
        line(f, c, t, c - 0.145, t + 0.136, v + 0.139, 0.073, gold)
        line(f, c, t, c + 0.173, t + 0.092, v + 0.142, 0.063, gold)
      }
    }
  } else {
    const scale = Math.min(0.418, w * 0.114)
    for (let i = -1; i <= 1; i++) {
      const c = x + i * scale * 1.72,
        b = y + 1.304 + i * 0.045
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI * 0.25,
          A = a + 0.7854
        f.g.tri(
          f.p(c, b, v + 0.145),
          f.p(c + scale * 0.794 * Math.cos(a), b + scale * 0.807 * Math.sin(a), v + 0.145),
          f.p(c + scale * 0.794 * Math.cos(A), b + scale * 0.807 * Math.sin(A), v + 0.145),
          19,
          (i + kind) % 2 ? 0xa9be7f : 0xd9a74b,
        )
      }
      line(f, c, b + 0.25, c + 0.059, b + 0.408, v + 0.151, 0.039, 0x91a36b)
    }
  }
}
export function ladder(f, x, b, t, v = 0) {
  if (!f.detail) return
  for (let u of [x - 0.289, x + 0.289]) {
    f.bar(u, b, v + 0.186, u, t + 0.639, v + 0.186, 0.031, zinc)
    for (let y = b + 0.106; y < t; y += 1.674) f.bar(u, y, v - 0.005, u, y, v + 0.214, 0.025, iron)
    f.bar(u, t + 0.638, v + 0.186, u, t + 0.639, v - 0.232, 0.031, zinc)
    f.bar(u, t + 0.628, v - 0.232, u, t - 0.036, v - 0.232, 0.031, zinc)
  }
  for (let y = b + 0.046; y < t; y += 0.305) f.bar(x - 0.283, y, v + 0.186, x + 0.283, y, v + 0.186, 0.022, zinc, 4)
  for (let y = b + 1.547; y < t + 0.572; y += 0.655) {
    for (let j = 0; j < 8; j++) {
      let a = (j * Math.PI) / 8,
        A = ((j + 1) * Math.PI) / 8
      f.bar(
        x + 0.389 * Math.cos(a),
        y,
        v + 0.198 + 0.661 * Math.sin(a),
        x + 0.389 * Math.cos(A),
        y,
        v + 0.198 + 0.661 * Math.sin(A),
        0.018,
        steel,
        4,
      )
    }
  }
}
