import { footA, footB, deep, shade, paint, highlight, edge, seam, blue, dark, C, stud } from './fordonMetal.js'

// At each end of a through truss the knee plate grazes the inclined
// member. Two circular openings run through the fascia into the hollow
// channel. The underside is boxed back to the vertical post.
function knee(M, x, a, H, s, sgn, slope) {
  const { P, g, near, river } = M
  const r = river ? 0.435 : 0.387
  const front = (u, y) => 0.532 - y * slope + 0.032 * Math.min(1, 1.726 - u)
  const p = (u, y, d = 0) => P(x + u * s, H + y, a + sgn * (front(u, y) + d))
  const back = (u, y) => P(x + u * s, H + y, a - sgn * 0.332)
  const corner = [
    [-r, -1.343],
    [-r, 0.379],
    [0.431, 0.379],
    [0.881, 0.242],
    [1.726, 0.242],
    [1.726, -0.537],
    [1.322, -0.537],
    [0.431, -1.478],
    [-r + 0.108, -1.478],
  ]
  const draw = (pts, m = blue) => {
    for (let i = 1; i < pts.length - 1; i++) g.tri(pts[0], pts[i], pts[i + 1], -37, m)
  }
  const facing = (i) => p(...corner[i]),
    rear = (i) => back(...corner[i])
  for (let i = 0, j = corner.length - 1; i < corner.length; j = i++) {
    g.quad(
      facing(i),
      facing(j),
      rear(j),
      rear(i),
      19,
      i === 2 || i === 3 ? highlight : i === 0 || i > 4 ? shade : paint,
    )
  }
  draw([rear(2), rear(3), rear(4), rear(5), rear(6), rear(7), rear(8), rear(0), rear(1)], shade)
  if (!near) {
    draw([facing(2), facing(3), facing(4), facing(5), facing(6), facing(7), facing(8), facing(0), facing(1)])
    return
  }
  const plate = (l, t, R, b, m = blue, D = 0) => g.quad(p(l, t, D), p(R, t, D), p(R, b, D), p(l, b, D), -37, m)
  const L = -r,
    R = 0.431,
    u = 0.011
  plate(L, 0.379, R, 0)
  plate(L, 0, R, -0.247)
  // The dark rear face sits a hand's breadth behind the punched plate.
  function punched(y, T, B) {
    const radius = river ? 0.098 : 0.088
    const D = 0.133
    plate(L, T, u - D, B)
    plate(u + D, T, R, B)
    plate(u - D, T, u + D, y + D)
    plate(u - D, y - D, u + D, B)
    const point = (i, k, d = 0) => {
      let a = ((i + 0.5) * Math.PI) / 6,
        X = Math.cos(a),
        Y = Math.sin(a)
      const w = k === 0 ? D / Math.max(Math.abs(X), Math.abs(Y)) : radius + (k === 1 ? 0.013 : 0)
      return p(u + X * w, y + Y * w, d)
    }
    for (let i = 0; i < 12; i++) {
      const j = i + 1
      g.quad(point(i, 0), point(j, 0), point(j, 1), point(i, 1), 19, blue)
      g.quad(point(i, 1), point(j, 1), point(j, 2, -0.019), point(i, 2, -0.019), 19, i < 6 ? seam : edge)
      g.quad(point(i, 2, -0.019), point(j, 2, -0.019), point(j, 2, -0.056), point(i, 2, -0.056), 19, deep)
      g.tri(p(u, y, -0.056), point(i, 2, -0.056), point(j, 2, -0.056), 19, dark)
    }
  }
  punched(-0.516, -0.247, -0.756)
  punched(-1.014, -0.756, -1.276)
  plate(L, -1.276, R, -1.343)
  draw([facing(0), p(0.431, -1.343), facing(7), facing(8)])
  draw([facing(2), facing(3), facing(4), p(1.726, 0), p(0.431, 0)])
  draw([p(0.431, 0), p(1.726, 0), facing(5), facing(6), facing(7)])
  for (let j = 0; j < 13; j++) {
    const y = 0.272 - j * 0.129
    for (let u of [-r + 0.076, -r + 0.17, 0.219, 0.337]) stud(g, p, u, y, 0.02, 0.018)
  }
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 8; k++) stud(g, p, 0.513 + 0.152 * k + 0.034 * (j % 2), 0.155 - 0.145 * j, 0.023, 0.024)
  for (let j = 0; j < 6; j++) {
    const x = 0.522 + 0.126 * j,
      y = -1.263 + 0.131 * j
    for (let i = 0; i < 2; i++) stud(g, p, x, y + 0.136 * i, 0.022, 0.035)
  }
  // Fold at the haunch and narrow lip along its bottom edge.
  let A = p(0.431, -1.441, 0.012),
    B = p(1.333, -0.502, 0.022)
  g.quad(A, B, p(1.315, -0.461, 0.028), p(0.431, -1.386, 0.021), 19, edge)
  plate(-r + 0.091, -1.457, R, -1.413, highlight, 0.021)
}
export function portal(M, v, y, sign, slope) {
  const { g, F, P, near } = M
  const width = footB - footA
  const p = (u, h, t = 0) => P(u, h, v + sign * (0.532 - (h - y) * slope + t))
  const A = (u, h) => P(u, h, v - sign * 0.371)
  const a = footA + 0.537,
    b = footB - 0.537,
    c = y - 0.537,
    d = y + 0.242
  g.quad(p(a, c), p(b, c), p(b, d), p(a, d), -37, blue)
  g.quad(A(a, c), A(b, c), A(b, d), A(a, d), 19, shade)
  g.quad(p(a, c), p(b, c), A(b, c), A(a, c), 19, deep)
  g.quad(p(a, d), p(b, d), A(b, d), A(a, d), 19, deep)
  F.box(C, y - 0.561, v + sign * 0.271, width - 2.497, 0.067, 1.352, edge)
  F.box(C, y + 0.302, v, width + 0.144, 0.074, 0.843, edge)
  F.box(C, y + 0.216, v + sign * 0.349, width, 0.103, 0.057, shade)
  for (let side of [-1, 1]) knee(M, side < 0 ? footB : footA, v, y, side, sign, slope)
  if (!near) return
  // Rivets on the plate and three laminated straps over its top flange.
  for (let k = 0; k < 63; k++) {
    const u = C + (k - 31) * 0.132
    for (let j = 0; j < 5; j++) {
      stud(g, p, u + 0.048 * (j % 2), y - 0.426 + 0.141 * j, 0.019, 0.011)
    }
  }
  for (let k of [-1, 0, 1]) {
    const u = C + k * 2.888
    F.box(u, y + 0.109, v + sign * 0.406, 0.206, 0.304, 0.112, paint)
    F.box(u, y + 0.368, v, 0.211, 0.047, 0.916, edge)
    for (let x of [-0.059, 0.059]) stud(g, p, u + x, y + 0.19, 0.019, 0.094)
  }
  for (let side of [-1, 1]) {
    const u = C + side * 2.156
    g.quad(
      p(u - 0.099, y - 0.486, 0.019),
      p(u + 0.099, y - 0.486, 0.019),
      p(u + 0.099, y + 0.185, 0.019),
      p(u - 0.099, y + 0.185, 0.019),
      19,
      paint,
    )
    for (let k = 0; k < 6; k++) for (let x of [-0.062, 0.062]) stud(g, p, u + x, y - 0.449 + k * 0.115, 0.021, 0.036)
  }
}
