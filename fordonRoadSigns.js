import { footB, deep, shade, highlight } from './fordonSteel.js'
import { lettering } from './villaText.js'
import { markPart } from './fittings.js'
const black = 0x24252a,
  yellow = 0xf5bd26,
  white = 0xf7f7eb,
  blue = 0x154486
const zinc = 0x989d9a,
  red = 0xb72d27
function chevron(F, s) {
  const W = 0.301
  F.box(0, 0.387, 0, W * 2 + 0.036, 1.387, 0.069, zinc)
  F.panel(0, 0.406, 0.043, W * 2, 1.351, black)
  for (let row = 0; row < 4; row++) {
    const y = 0.051 + row * 0.577
    const p = []
    for (let [x, v] of [
      [-W, y],
      [-W, y + 0.27],
      [W, y + 0.871],
      [W, y + 0.601],
    ])
      p.push([x * s, v])
    const cut = (arr, y, up) => {
      let h = []
      for (let i = 0, j = arr.length - 1; i < arr.length; j = i++) {
        const [a, b] = arr[j],
          [u, v] = arr[i]
        if ((b - y) * (v - y) < 0) h.push([a + ((u - a) * (y - b)) / (v - b), y])
        if (up ? v >= y : v <= y) h.push([u, v])
      }
      return h
    }
    const clipped = cut(cut(p, 0.406, true), 1.757, false)
    if (clipped.length >= 3) F.relief(clipped, 0.045, 0.049, yellow, 19, yellow)
  }
  for (let x of [-0.241, 0.241]) for (let y of [0.443, 1.721]) F.disk(x, y, 0.056, 0.013, zinc, 6)
  F.disk(0, 1.635, 0.058, 0.056, 0xfffcde, 8)
}
function names(M, F) {
  const { d, g } = M
  F.box(0, 2.911, 0, 0.958, 0.647, 0.062, white)
  F.panel(0, 2.931, 0.035, 0.914, 0.607, blue)
  lettering(g, F, 'WISŁA', 0, 3.211, 0.045, 0.17, white, 0.009, white, 19, 0.695)
  for (let k = 0; k < 2; k++) {
    let x = -0.267,
      y = 3.046 + k * 0.064
    for (let j = 0; j < 16; j++) {
      const P = (u, q) => F.P(x + 0.034 * u, y + 0.019 * Math.cos(u * 1.571) + q, 0.053)
      g.quad(P(j, 0), P(j + 1, 0), P(j + 1, 0.014), P(j, 0.014), 19, white)
    }
  }
  const hue = 0x273c5a
  F.box(0, 3.663, 0.014, 1.548, 0.573, 0.073, zinc)
  F.panel(0, 3.675, 0.057, 1.521, 0.548, hue)
  F.panel(0, 3.913, 0.061, 1.275, 0.302, white, d.fordonLabels?.span || 103)
  F.panel(0, 3.692, 0.061, 1.484, 0.235, white, d.fordonLabels?.namesake || 103)
  for (let s of [-1, 1])
    for (let y of [2.979, 3.491, 3.704, 4.192]) {
      const x = s * (y < 3.6 ? 0.419 : 0.708)
      F.disk(x, y, 0.072, 0.012, zinc, 6)
    }
}
function portal(M) {
  const { F, b, near } = M
  const R = F.compose(footB, b - 1.311)
  R.box(0, 0.152, 0, 0.147, 1.711, 0.091, shade)
  chevron(R, 1)
  const S = F.compose(footB, b - 1.074)
  S.pole(0, 0.117, -0.136, 4.093, 0.052, 0.044, zinc, 8)
  S.pole(0, 0.113, -0.136, 0.334, 0.084, 0.085, deep, 8)
  if (near) {
    names(M, S)
    for (let y of [3.157, 3.813, 4.059]) S.box(0, y, -0.101, 0.79, 0.069, 0.094, highlight)
  }
}
function kilometer(M, v, first) {
  const { F, d, g } = M
  const start = g.count
  const A = F.compose(-3.241, v, -Math.PI * 0.5)
  A.box(0, 0.187, 0, 0.273, 0.918, 0.098, 0xe5ddd0)
  A.panel(0, 0.644, 0.058, 0.263, 0.173, red)
  A.panel(0, 0.692, 0.062, 0.171, 0.071, white)
  for (let t of [-1, 1]) {
    const B = A.compose(t * 0.139, 0, -t * Math.PI * 0.5)
    B.panel(0, 0.648, 0, 0.088, 0.173, t < 0 ? white : red)
    B.panel(0, 0.705, 0.003, 0.065, 0.037, t < 0 ? 0xa9a89f : white)
  }
  A.panel(0, 0.371, 0.058, 0.251, 0.139, white, first ? d.fordonLabels?.mileA || 103 : d.fordonLabels?.mileB || 103)
  A.panel(0, 0.939, 0.058, 0.201, 0.111, white, d.fordonLabels?.route || 103)
  markPart(g, start, F, -3.241, v, 'post')
}
function navigation(M, v, x, channel) {
  const { F } = M
  const s = x > 0 ? 1 : -1
  const A = F.compose(x, v, s < 0 ? Math.PI * 0.5 : -Math.PI * 0.5)
  A.box(0, -0.331, -0.131, 0.092, 2.147, 0.082, shade)
  A.box(0, 0.319, 0, 1.247, 1.247, 0.111, black)
  A.panel(0, 0.336, 0.063, 1.216, 1.213, white)
  if (channel)
    A.relief(
      [
        [-0.443, 0.919],
        [0, 1.42],
        [0.443, 0.919],
        [0, 0.469],
      ],
      0.067,
      0.076,
      yellow,
    )
  else {
    A.panel(0, 0.408, 0.067, 1.08, 1.068, red)
    A.panel(0, 0.776, 0.079, 0.862, 0.269, white)
  }
  A.box(0, 1.646, -0.027, 0.438, 0.116, 0.173, deep)
  A.pole(0, 1.719, -0.019, 0.203, 0.103, 0.08, channel ? 0xeabc4b : 0xaf332d, 7, -19)
}
export function markings(M) {
  const { j, near } = M
  // The yellow marker and blue panels stand at the Ostromecko portal.
  // The city entrance carries the utility bracket and lamp arm.
  if (j === 12) portal(M)
  if (j === 2 || j === 3) {
    const x = j === 2 ? -10.69 : 6.042
    for (let [i, v] of (j === 2 ? [217.15, 254.41, 288.75] : [325.54, 349.92, 376.17]).entries())
      navigation(M, v, x, i === 1)
  }
  if (!near) return
  if (j === 0) kilometer(M, 87.021, true)
  if (j === 6) kilometer(M, 591.96, false)
}
