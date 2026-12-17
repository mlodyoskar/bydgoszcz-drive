import { garageDoor } from './fenestraEntries.js'
import { aperture } from './gorzFlatsOpening.js'
import { entrance, title } from './gorzFlatsLobby.js'
import { code } from './gorzFlatsType.js'

const white = 0xffffff,
  grey = 0x5c5a5a,
  frame = 0x343838
const home = { 0: '55D', 20: '55', 24: '55A', 26: '55B' }
function garage(f, a, e, y, t, entry) {
  const s = f.s,
    w = e - a,
    c = (a + e) * 0.5
  const ground = f.ground(c, 0.125)
  if (ground > t - 1.955 || w < 3.965) {
    f.fill(a, e, y, t, grey, -37)
    if (f.detail) {
      for (let j = 0; j < 2; j++) {
        const u = a + w * (0.26 + 0.48 * j)
        f.flat(u - 0.446, u + 0.446, t - 0.519, t - 0.121, 0.037, 0x303338)
        for (let i = 0; i < 5; i++)
          f.flat(u - 0.435, u + 0.435, t - 0.47 + i * 0.066, t - 0.445 + i * 0.066, 0.048, 0x75797c)
      }
    }
    return
  }
  const l = c - 1.824,
    r = c + 1.823
  f.fill(a, l, y, t, grey, -37)
  f.fill(r, e, y, t, grey, -37)
  f.s = { ...s, blank: -37, wall: grey, tint: 0x403f40 }
  garageDoor(f, l, r, y, t)
  f.s = s
  if (f.detail) {
    f.block(l - 0.311, l - 0.049, ground - 0.186, t - 0.054, -0.02, 0.079, 0x454544)
    f.flat(l - 0.294, l - 0.072, ground + 0.876, ground + 0.99, 0.086, 0x808689)
    f.flat(l - 0.225, l - 0.123, ground + 1.067, ground + 1.115, 0.086, 0xeccf97, -19)
    f.flat(c - 0.38, c + 0.38, t - 0.092, t - 0.062, 0.07, 0xfbe9d2, -19)
    f.block(r + 0.114, r + 0.567, ground + 1.246, ground + 1.553, -0.023, 0.098, 0x303332)
    code(f, entry, r + 0.336, ground + 1.319, 0.11, 0.14, 0xffffff)
  }
}
function front(f, a, e, low, id) {
  const { h } = f,
    w = e - a,
    base = 1.589,
    step = (h - base) * 0.5
  garage(f, a, e, low, base, id)
  for (let j = 0; j < 2; j++) {
    const l = a + w * j * 0.5,
      r = l + w * 0.5,
      x = 0.5 * (l + r) + (j === 0 ? 0.178 : -0.178)
    for (let k = 0; k < 2; k++) {
      const y = base + k * step,
        Y = y + step
      const L = x - 0.494,
        R = x + 0.494,
        b = y + 0.149,
        t = Y - 0.194
      f.bay(l, r, y, Y, L, R, b, t, white, -37)
      aperture(f, L, R, b, t, k + 1, 0, true, false, white)
      f.fill(L, R, y, b, frame, -37, 0.018)
      f.fill(L, R, t, Y, frame, -37, 0.018)
      if (f.detail) {
        for (let u of [L - 0.031, R + 0.034]) f.rail(u - 0.049, u + 0.049, y, Y, -0.003, 0.061, frame)
        f.flat(L, R, b + 0.779, b + 0.821, -0.123, frame)
        f.course(L - 0.083, R + 0.083, t + 0.029, t + 0.078, -0.01, 0.094, 0x444645)
      }
    }
  }
  f.course(a, e, base - 0.119, base + 0.008, -0.064, 0.126, 0xe4e0dc)
  f.course(a, e, h - 0.094, h + 0.019, -0.044, 0.086, 0xefeee8)
  if (f.detail)
    for (let y = base + 0.052; y < h - 0.021; y += 0.883) {
      f.flat(a, a + 0.018, y, Math.min(h, y + 0.862), 0.017, 0xcccac4)
    }
}
function entry(f, low, n) {
  const s = f.s,
    x = f.l * 0.5,
    t = 3.463
  f.s = { ...s, n, number: n }
  entrance(f, { a: 0, e: f.l, index: 0 }, low, t, grey, -37)
  f.s = s
  f.bay(0, f.l, t, f.h, x - 0.503, x + 0.503, t + 0.282, f.h - 0.418, grey, -37)
  aperture(f, x - 0.503, x + 0.503, t + 0.282, f.h - 0.418, 1, 0, false, true, grey)
  f.course(0, f.l, f.h - 0.091, f.h + 0.031, 0, 0.071, frame)
  if (f.detail) {
    for (let y = t + 0.178; y < f.h - 0.119; y += 0.316) f.flat(0, 0.229, y, y + 0.034, 0.028, 0x938e86)
    f.flat(x - 0.438, x + 0.438, t + 1.271, t + 1.345, -0.116, frame)
  }
}
export function strzelecka(f, low) {
  if (f.b.index !== 67834) return false
  const { face, l, h } = f
  if (home[face]) {
    if (face === 26) {
      front(f, 0, l * 0.5, low, '55B')
      front(f, l * 0.5, l, low, '55C')
    } else front(f, 0, l, low, home[face])
    return true
  }
  if (face === 22 || face === 25 || face === 27 || face === 28 || face === 29) {
    entry(f, low, { 22: '55', 25: '55A', 27: '55B', 28: '55C', 29: '55D' }[face])
    return true
  }
  if (face === 1 || face === 19) {
    const tone = face === 19 ? 0xffffff : 0xd9d8d6
    f.fill(0, l, low, 1.581, grey, -37)
    f.fill(0, l, 1.581, h, tone, -37)
    f.course(0, l, 1.472, 1.633, -0.044, 0.074, 0xe2e1da)
    f.course(0, l, h - 0.081, h + 0.017, -0.052, 0.079, 0x656467)
    if (f.detail) {
      for (let u = 2.066; u < l; u += 2.066) f.flat(u - 0.013, u + 0.013, 1.648, h - 0.123, 0.016, 0xb7b5b4)
      if (face === 19) title(f, l * 0.566, h - 1.386, 5.291, 0.352, 'STRZELECKA', '55', 0x535657)
      for (let u of [0.113, l - 0.116]) {
        const [x, , z] = f.p(u, 0.1, 0.104)
        f.g.pole(x, z, f.ground(u) + 0.092, h, 0.055, 0.055, 0x626568, 6)
      }
    }
    return true
  }
  if (face === 21 || face === 23) {
    f.fill(0, l, low, h, white, -37)
    return true
  }
  return false
}
