import { iron } from './gorzShopsFrame.js'

// Shop names use our own extruded alphabets, cast light boxes, painted
// metal rails and simple geometric badges. No pictures of shopfronts.
const red = 0xb42232,
  cream = 0xe6d7b1
export function disk(f, x, y, v, r, m, k = 19, n = 20) {
  const center = f.p(x, y, v)
  for (let i = 0; i < n; i++) {
    let a = (i * 6.283185307) / n,
      b = ((i + 1) * 6.283185307) / n
    f.g.tri(
      center,
      f.p(x + r * Math.cos(a), y + r * Math.sin(a), v),
      f.p(x + r * Math.cos(b), y + r * Math.sin(b), v),
      k,
      m,
    )
  }
}
export function line(f, a, b, x, y, v, w, m, k = 19) {
  const l = Math.hypot(x - a, y - b)
  const p = ((b - y) * w * 0.5) / l,
    q = ((x - a) * w * 0.5) / l
  f.g.quad(f.p(a - p, b - q, v), f.p(a + p, b + q, v), f.p(x + p, y + q, v), f.p(x - p, y - q, v), k, m)
}
export function ring(f, x, y, v, r, w, col, k = 19, n = 26) {
  for (let j = 0; j < n; j++) {
    const a = (j * 6.283185307) / n,
      b = ((j + 1) * 6.283185307) / n
    line(f, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, v, w, col, k)
  }
}
export function sign(f, key, x, y, v, h, details = f.detail) {
  const w =
    h *
    ({
      lidl: 1,
      aldi: 0.915,
      market: 4.71,
      sowa: 6.295,
      ross: 4.685,
      action: 2.79,
      pepco: 3.022,
      bella: 4.9,
      serca: 7.676,
      niew: 4.751,
    }[key] || 3.2)
  const left = x - w * 0.5,
    right = x + w * 0.5,
    d = Math.min(0.215, h * 0.134)
  const z = v + d,
    t = z + 0.009
  const board = (back, m, k = 19) => {
    f.block(left, right, y, y + h, v, z, back, back)
    f.flat(left + 0.024, right - 0.024, y + 0.026, y + h - 0.026, t, m, k)
  }
  if (key === 'ross') {
    const tee = h * 0.663
    if (!details) {
      board(iron, red)
      return
    }
    f.course(left, right, y + h * 0.491, y + h * 0.546, v, v + 0.057, iron)
    f.word('ROSSMANN', x, y + h * 0.157, v + 0.055, tee, 0xc4323a, w - 0.173, 0.117, -19, 0x522022)
    return
  }
  if (key === 'market') {
    board(0x832222, 0xefbf32, -19)
    f.flat(left + 0.046, right - 0.046, y + 0.054, y + h - 0.054, t + 0.011, 0xd19325, -19)
    if (!details) return
    f.word(
      'BIEDRONKA',
      x + 0.37 * h,
      y + h * 0.28,
      t + 0.021,
      h * 0.456,
      0xbb2c24,
      w - h * 1.14,
      0.051,
      19,
      0x431c12,
    )
    const c = left + h * 0.489,
      b = y + h * 0.496
    disk(f, c, b, t + 0.026, h * 0.329, 0xba2022)
    for (let [a, q] of [
      [-0.122, 0.102],
      [0.139, 0.043],
      [-0.046, -0.125],
    ])
      disk(f, c + a * h, b + q * h, t + 0.037, h * 0.063, 0x352a25, 19, 9)
    return
  }
  if (key === 'lidl') {
    board(0x1e3455, 0x194f94, -19)
    const r = h * 0.5
    disk(f, x, y + r, t + 0.015, r * 0.891, 0xc33034, -19)
    disk(f, x, y + r, t + 0.029, r * 0.834, 0xecc338, -19)
    if (details) {
      f.word('L', x - h * 0.276, y + h * 0.387, t + 0.033, h * 0.219, 0x1d4377, 0.151 * h, 0.04)
      f.word('DL', x + h * 0.134, y + h * 0.387, t + 0.033, h * 0.219, 0x1d4377, 0.358 * h, 0.04)
      line(f, x - 0.192 * h, y + 0.581 * h, x - 0.063 * h, y + 0.409 * h, t + 0.084, h * 0.066, red)
      disk(f, x - h * 0.119, y + h * 0.615, t + 0.089, 0.037 * h, red, 19, 12)
    }
    return
  }
  if (key === 'aldi') {
    board(0x556079, 0xcf3840, -19)
    const px = h * 0.063
    f.flat(left + px, right - px, y + px, y + h - px, t + 0.011, 0xd4e0e2, -19)
    if (details) {
      for (let [i, c] of [0x104579, 0x1572ad, 0x18a5bf].entries()) {
        let l = x + h * (-0.315 + 0.059 * i)
        line(f, l, y + 0.312 * h, l + 0.252 * h, y + 0.84 * h, t + 0.022, 0.045 * h, c)
        line(f, l - 0.024 * h, y + 0.321 * h, l + 0.279 * h, y + 0.321 * h, t + 0.024, 0.045 * h, c)
        line(
          f,
          x + 0.089 * h + 0.038 * h * i,
          y + 0.713 * h - 0.053 * h * i,
          x + 0.329 * h - 0.061 * i * h,
          y + 0.315 * h,
          t + 0.025,
          0.044 * h,
          c,
        )
      }
      f.word('ALDI', x, y + h * 0.114, t + 0.028, h * 0.147, 0x234a85, h * 0.594, 0.047)
    }
    return
  }
  if (key === 'action') {
    board(0x51565c, 0xdde0de, -19)
    if (details) {
      f.word('ACTION', x + 0.187 * h, y + h * 0.287, t + 0.027, 0.435 * h, 0x233d77, w - h * 0.858, 0.029)
      for (let i = 0; i < 3; i++) {
        let a = left + h * (0.182 + i * 0.091)
        line(f, a, y + h * 0.285, a + 0.136 * h, y + h * 0.725, t + 0.042, h * 0.056, 0x2388ba)
      }
    }
    return
  }
  if (key === 'sowa') {
    board(iron, 0x36393f)
    if (!details) return
    const c = x + 0.563 * h,
      b = y + 0.511 * h
    f.word('CUKIERNIA', x - h * 1.354, y + 0.351 * h, t + 0.017, h * 0.339, cream, h * 2.849, 0.034, -19)
    f.word('SOWA', x + h * 1.997, y + h * 0.325, t + 0.017, h * 0.391, cream, h * 1.703, 0.035, -19)
    ring(f, c, b, t + 0.032, 0.362 * h, 0.015 * h, cream, -19)
    // Gold filigree and an ear of wheat set between two raised words.
    line(f, c - h * 0.089, b - 0.314 * h, c + 0.049 * h, b + 0.257 * h, t + 0.032, 0.024 * h, cream, -19)
    for (let i = 0; i < 5; i++)
      for (let j of [-1, 1]) {
        let u = c + h * (-0.047 + 0.021 * i),
          a = b + h * (-0.185 + i * 0.086)
        line(f, u, a, u + j * 0.104 * h, a + h * (0.059 + 0.023 * j), t + 0.035, 0.039 * h, cream, -19)
      }
    return
  }
  const info = {
    pepco: ['PEPCO', 0x1a4f86, 0xd1dde1, 0.538],
    serca: ['WESOŁE SERDUSZKA', 0x454954, 0xdedbc8, 0.431],
    niew: ['NIEWIEŚCIN', 0x5c2722, 0xe1d6b7, 0.444],
    bella: ['BELLA LINE', 0x353639, 0xd9cdb8, 0.417],
  }[key]
  if (!info) return
  let [title, back, m, r] = info
  board(iron, back)
  if (details) f.word(title, x, y + h * (0.5 - r * 0.5), t + 0.017, h * r, m, w - h * 0.622, 0.052, -19)
}
