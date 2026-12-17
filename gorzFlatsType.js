import { lettering } from './villaText.js'
import { face } from './shell.js'

// Numbering on entrance surrounds and on the end walls of housing blocks.
// Like the lettering, the digits have actual outlines and counters.
const digits = {
  0: [
    '0,3 0,7 .55,8.9 1.8,9.82 3.2,10.1 4.65,9.82 5.85,8.9 6.4,7 6.4,3 5.85,1.1 4.65,.18 3.2,-.1 1.8,.18 .55,1.1',
    '1.65,3 2,1.99 3.2,1.44 4.4,1.99 4.75,3 4.75,7 4.4,8 3.2,8.56 2,8 1.65,7',
  ],
  1: ['1,7.6 3.5,10 5,10 5,0 3.2,0 3.2,7.98 1,6.12'],
  2: [
    '0,0 0,1.4 4.22,5.97 4.75,7.14 4.42,8.1 3.35,8.58 2.26,8.36 1.74,7.35 .08,7.35 .39,8.7 1.6,9.8 3.25,10.1 5.03,9.72 6.13,8.67 6.48,7.34 6.15,5.92 5.4,4.87 2.24,1.59 6.54,1.59 6.54,0',
  ],
  3: [
    '.19,7.42 .63,8.89 1.82,9.81 3.27,10.1 5.02,9.74 6.14,8.61 6.36,7.45 6.07,6.14 4.98,5.21 6.18,4.32 6.6,2.95 6.24,1.43 5.07,.23 3.3,-.13 1.58,.15 .42,1.07 .04,2.59 1.74,2.59 2.18,1.76 3.3,1.4 4.42,1.75 4.91,2.94 4.47,4.06 3.42,4.43 2.34,4.43 2.34,5.92 3.26,5.92 4.3,6.22 4.7,7.36 4.29,8.27 3.25,8.61 2.21,8.29 1.85,7.42',
  ],
  4: [
    '0,3.54 3.82,10 5.91,10 5.91,3.48 7.03,3.48 7.03,1.93 5.91,1.93 5.91,0 4.24,0 4.24,1.93 0,1.93',
    '1.78,3.48 4.24,3.48 4.24,7.77',
  ],
  5: [
    '.55,10 6.22,10 6.22,8.4 2.13,8.4 2.02,6.05 3.48,6.46 5.29,6.06 6.27,4.92 6.47,3.07 6.07,1.26 4.93,.16 3.33,-.12 1.68,.16 .47,1.13 .05,2.59 1.8,2.59 2.24,1.77 3.34,1.42 4.42,1.77 4.8,3.17 4.48,4.53 3.38,4.97 2.39,4.8 1.81,4.23 .26,4.36',
  ],
  6: [
    '.13,3.4 .42,5 3.27,10 5.24,10 2.98,6.17 4.3,6.24 5.61,5.65 6.47,4.31 6.5,2.51 5.94,1.02 4.7,.1 3.28,-.12 1.71,.19 .48,1.32',
    '1.81,3.29 2.17,1.99 3.28,1.39 4.41,1.83 4.87,3.24 4.45,4.37 3.28,4.81 2.17,4.38',
  ],
}
digits[9] = digits[6].map((t) =>
  t
    .split(' ')
    .map((uv) => {
      let [x, y] = uv.split(',')
      return 6.6 - x + ',' + (10 - y)
    })
    .join(' '),
)
for (let key in digits) digits[key] = digits[key].map((r) => r.split(' ').map((v) => v.split(',').map(Number)))
function glyph(f, rings, v, V, m, k, side) {
  const cap = rings.map((r) => r.map(([x, y]) => f.p(x, y, V)))
  face(f.g, cap, k, m)
  if (V !== v)
    for (let ring of rings)
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [a, y] = ring[j],
          [e, Y] = ring[i]
        f.g.quad(f.p(a, y, v), f.p(e, Y, v), f.p(e, Y, V), f.p(a, y, V), 19, side)
      }
}
export function inscription(f, name, x, y, v, h, m, depth = 0, width = 0) {
  const F = {
    P: (u, t, r) => f.p(u, t, r),
    box: (u, t, r, w, H, d, col) =>
      f.block(u - w * 0.5, u + w * 0.5, t - H * 0.5, t + H * 0.5, r - d * 0.5, r + d * 0.5, col),
    relief: (a, r, R, c, k, side) => glyph(f, [a], r, R, c, k, side),
  }
  lettering(f.g, F, name, x, y, v, h, m, depth, 0x353639, 19, width)
}
export function code(f, n, x, y, v, h, m, depth = 0) {
  if (!n || n === '?') return
  const text = String(n).toUpperCase(),
    s = h * 0.1
  let a = x - h * (0.42 * text.length - 0.09)
  for (const c of text) {
    const digit = digits[c]
    if (digit)
      glyph(
        f,
        digit.map((r) => r.map(([u, t]) => [a + s * u, y + s * t])),
        v,
        v + depth,
        m,
        19,
        0x3d3e40,
      )
    else if (c === '-') f.flat(a + 0.05 * h, a + 0.59 * h, y + h * 0.45, y + h * 0.56, v + depth, m)
    else if (c === '/')
      glyph(
        f,
        [
          [
            [a, y],
            [a + 1.6 * s, y],
            [a + 6.6 * s, y + h],
            [a + 5 * s, y + h],
          ],
        ],
        v,
        v + depth,
        m,
        19,
        0x3d3e40,
      )
    else inscription(f, c, a + h * 0.33, y, v, h, m, depth, h * 0.66)
    a += 0.84 * h
  }
}
