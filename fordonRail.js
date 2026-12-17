import { lerp, rng } from './util.js'
import { deep, paint, shade } from './fordonSteel.js'

// Local track centre over the girders. UIC60 rail heads are 72 mm wide,
// so a 1.435 m clear gauge has their centre axes at ±0.7535 m.
const gauge = 0.7535
const brown = 0x87523b,
  head = 0xb6aca3,
  worn = 0x65463b,
  clip = 0x774632
const timber = [0x86543b, 0x76513e, 0x624234, 0x76523e, 0x795b43, 0x906749]
const trackX = (v, L) => -5.931 - (0.132 * v) / L
export function track(M) {
  const { a, b, near, j, s } = M
  const F = M.F.compose(trackX(a, s.len), a, 0.132 / s.len)
  const len = b - a,
    mid = len * 0.5
  const rand = rng(j + 87112)
  // Twin longitudinal stringers carry closely spaced bridge timbers,
  // running rails and a separate pair of check rails.
  for (let k of [-1, 1]) {
    const x = k * gauge
    F.box(x, -1.011, mid, 0.314, 0.911, len, deep)
    F.box(x, -1.018, mid, 0.474, 0.106, len, paint)
    F.box(x, -0.174, mid, 0.397, 0.077, len, shade)
  }
  const n = Math.max(2, Math.round(len / 0.649))
  if (near) {
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) * (len / n)
      const ink = timber[Math.floor(rand() * timber.length)]
      F.box(0, -0.129, v, 3.237, 0.157, 0.316, ink, -37)
      for (let side of [-1, 1]) {
        const x = side * gauge
        F.box(x, 0.023, v, 0.343, 0.035, 0.224, i % 3 ? clip : worn)
        // The bright edge of a hold-down plate and its clip sit outside
        // the running face. These are separate from the check rail.
        F.panel(x + side * 0.109, 0.052, v + 0.093, 0.076, 0.044, 0x9a6f52)
      }
    }
  } else F.box(0, -0.151, mid, 3.16, 0.183, len, 0x825c48, 53)
  for (let q of [-1, 1]) {
    F.box(q * 0.207, 0.045, mid, 0.402, 0.061, len, 0x946043, 53)
    const x = q * gauge
    F.box(x, 0.042, mid, 0.134, 0.037, len, brown)
    F.box(x, 0.062, mid, 0.049, 0.119, len, 0x6a4835)
    F.box(x, 0.177, mid, 0.072, 0.032, len, head)
    if (near) {
      F.box(x - 0.189 * q, 0.087, mid, 0.067, 0.081, len, 0x8e573d)
      F.box(x - 0.189 * q, 0.165, mid, 0.089, 0.024, len, 0xaa7652)
      F.box(q * 1.328, 0.023, mid, 0.168, 0.104, len, 0x765341)
      F.box(q * 0.405, 0.105, mid, 0.015, 0.008, len, 0x562e20)
    }
  }
  if (j === 1 && near) {
    const A = F.compose(1.953, 153.55 - a, -Math.PI * 0.5)
    A.box(0, 0.026, 0, 0.209, 0.762, 0.112, 0xa9a697)
    A.panel(0, 0.589, 0.063, 0.17, 0.078, 0xfcfcec, M.d.fordonLabels?.rail || 103)
  }
}

// On both banks the old ground mesh drops away under the abutment.
// A short, tapered embankment carries the rails across that gap. Its
// last section ends at the original OSM track nodes on solid ground.
export function railApproach(M, dir) {
  const { g, F, P, d, s, near } = M
  const west = dir < 0,
    z0 = west ? 0 : s.len,
    L = west ? 25.086 : 17.331
  const x0 = trackX(z0, s.len)
  const x = (r) =>
    west
      ? r < 15.767
        ? lerp(x0, -6.274, r / 15.767)
        : lerp(-6.274, -6.433, (r - 15.767) / (L - 15.767))
      : r < 10.279
        ? lerp(x0, -6.001, r / 10.279)
        : lerp(-6.001, -6.073, (r - 10.279) / (L - 10.279))
  const grade = (u, r) => {
    const [X, , Z] = P(u, 0, z0 + dir * r)
    return d.drawY(X, Z) - d.deckY(s, X, Z)
  }
  const h = (u, r) => {
    const t = Math.max(0, Math.min(1, r / L))
    const max = west ? 0.506 : 0.243
    const y = lerp(0.209, max, t * t * (3 - 2 * t)),
      w = Math.max(0, (t - 0.73) / 0.27)
    return lerp(y, grade(u, r) + 0.049, w * w * (3 - 2 * w))
  }
  const p = (u, y, r) => P(x(r) + u, h(x(r) + u, r) + y, z0 + dir * r)
  const steps = Math.ceil(L / (near ? 1.27 : 2.51))
  for (let i = 0; i < steps; i++) {
    const t = (i * L) / steps,
      e = ((i + 1) * L) / steps
    const layer = (u, U, y, Y, k, m) => {
      g.quad(p(u, y, t), p(U, Y, t), p(U, Y, e), p(u, y, e), k, m, (U - u) / 2.97, (e - t) / 2.97, t / 2.97, 0)
    }
    layer(-1.623, 1.623, -0.248, -0.248, 53, 0x9c9081)
    for (let side of [-1, 1]) {
      const u = side * gauge
      const edge = side * 1.95
      layer(side * 1.623, edge, -0.248, -0.354, 53, 0x938776)
      for (let q of [-1, 1]) {
        layer(u + q * 0.036, u + q * 0.036, -0.119, -0.007, 19, q === 1 ? brown : worn)
      }
      layer(u - 0.036, u + 0.036, -0.009, -0.009, 19, head)
      layer(u - 0.087, u + 0.087, -0.121, -0.121, 19, brown)
      const toe = (r) => P(x(r) + edge, grade(x(r) + edge, r) - 0.26, z0 + dir * r)
      g.quad(p(edge, -0.354, t), p(edge, -0.354, e), toe(e), toe(t), 53, 0x898278, 0.512, 0.862)
    }
  }
  if (near) {
    for (let j = 0.365; j < L - 1.719; j += 0.658) {
      const y = h(x(j), j)
      F.box(x(j), y - 0.251, z0 + dir * j, 2.599, 0.149, 0.259, j < 3.41 ? timber[Math.round(j) % 5] : 0x99978c, 53)
      for (let side of [-1, 1]) F.box(x(j) + side * gauge, y - 0.123, z0 + dir * j, 0.283, 0.051, 0.172, worn)
    }
    for (let side of [-1, 1]) {
      const q = side * (gauge - 0.189)
      const beam = (a, e, u, U) =>
        F.tube(
          [x(a) + u, h(x(a) + u, a) - 0.055, z0 + dir * a],
          [x(e) + U, h(x(e) + U, e) - 0.055, z0 + dir * e],
          0.049,
          brown,
          5,
        )
      beam(0, 2.612, q, q)
      beam(2.612, 4.217, q, 0.112 * side)
    }
  }
}
