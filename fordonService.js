import { footB, deep, shade, paint, highlight } from './fordonMetal.js'

const iron = 0x465150,
  zinc = 0x888f89
// A shallow utility tray is visible at about 3.24 m above the DK80
// surface on the outer face of the public-side truss. It crosses the
// expansion joints on sliding saddles above the footway.
export function utilities(M, V) {
  const { F, g, P, j, n, a, b, near } = M
  const l = j === 0 ? 3.92 : a + 0.036,
    r = j === 12 ? 983.28 : b - 0.036
  const x = footB + 0.659,
    mid = (l + r) * 0.5
  F.box(x, 3.126, mid, 0.465, 0.118, r - l, iron, -37)
  F.box(x, 3.234, mid, 0.536, 0.037, r - l, zinc)
  for (let t of [l, r]) F.box(x, 3.097, t, 0.557, 0.174, 0.26, deep)
  if (!near) return
  F.box(x + 0.209, 3.159, mid, 0.063, 0.071, r - l, 0x645044, -37)
  F.box(x - 0.106, 3.27, mid, 0.048, 0.036, r - l, 0x676460)
  F.box(x + 0.154, 3.27, mid, 0.084, 0.026, r - l, 0x72736a)
  const bracket = (v) => {
    F.box(footB + 0.226, 2.569, v, 0.078, 0.592, 0.228, shade)
    F.box(footB + 0.594, 3.079, v, 0.831, 0.081, 0.136, paint)
    F.box(footB + 0.958, 3.114, v, 0.057, 0.188, 0.132, highlight)
    F.tube([footB + 0.251, 2.614, v], [footB + 0.847, 3.102, v], 0.042, deep)
    F.box(footB + 0.242, 2.886, v, 0.102, 0.049, 0.166, highlight)
  }
  for (let i = 1; i < n; i++) {
    let v = V(i)
    if (v > l && v < r) bracket(v)
  }
  if (j === 0) {
    // Terminal cradle and drain at the Bydgoszcz end.
    bracket(l + 0.102)
    for (let u of [-0.137, 0.079]) {
      F.tube([x + u, 3.189, l + 0.164], [x + u, 2.891, l - 0.192], 0.062, iron, 7)
      F.tube([x + u, 2.895, l - 0.186], [footB + 0.237 + u, 0.221, l - 1.742], 0.061, iron, 7)
    }
    F.box(x - 0.132, 2.782, l - 0.194, 0.616, 0.14, 0.181, shade)
  }
  if (j === 12) {
    bracket(r - 0.593)
    F.tube([x, 3.224, r], [x, 2.764, r + 0.418], 0.109, iron, 7)
    F.tube([x, 2.789, r + 0.414], [x, 0.219, r + 0.551], 0.106, iron, 7)
    F.box(x, 0.13, r + 0.551, 0.326, 0.313, 0.272, shade)
  }
  // The expansion sleeve and strap around the tray at each third bay.
  for (let i = 2; i < n; i += 3) {
    let v = V(i)
    if (v < l || v > r) continue
    F.box(x, 3.112, v, 0.55, 0.211, 0.119, 0x85887e)
    const p = (t) => P(x + 0.281, 3.239, v + t)
    g.quad(p(-0.032), p(0.032), P(x + 0.281, 3.192, v + 0.032), P(x + 0.281, 3.192, v - 0.032), 19, deep)
  }
}

// Road luminaires hang from the steel, without freestanding posts in
// the narrow footway. The bottom of each diffuser clears 5.8 m.
export function portalLamp(M, v, h, sign) {
  const { P, g, F, near, s, d } = M
  const u = 1.681,
    depth = v + sign * 0.538
  const Y = h - 0.738
  F.box(u, Y, depth, 0.967, 0.14, 0.321, iron)
  F.box(u, Y - 0.04, depth, 0.842, 0.063, 0.272, 0xffefbf, -24)
  if (!near) return
  const [x, , z] = P(u, 0, depth)
  ;(g.bulbs ??= []).push({ x, z, y: Y + d.deckY(s, x, z) - 0.028, old: false })
  F.box(u, Y + 0.116, depth, 0.647, 0.082, 0.268, zinc)
  for (let x of [-0.293, 0.293]) F.box(u + x, Y - 0.047, depth, 0.025, 0.069, 0.272, iron)
  for (let t of [-1, 1]) F.box(u + t * 0.372, Y + 0.073, depth, 0.044, 0.18, 0.121, zinc)
  F.tube([u + 0.423, Y + 0.088, depth], [footB - 0.841, h - 0.154, v + sign * 0.592], 0.024, iron)
}
