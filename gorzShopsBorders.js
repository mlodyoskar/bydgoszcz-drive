import { near, rng, hash } from './util.js'
import { bush, tuft } from './wood.js'

// Short planting beds inside the forecourts. Their low dropped edging
// follows the same terrain used by the tyres and the parking markings.
// Local centre line, width and mature height of the smaller plants.
const strips = {
  67940: [
    [116.714, -26.317, 116.714, -21.918, 1.713, 0.447],
    [116.713, -16.984, 116.713, -1.689, 1.692, 0.461],
    [149.07, -23.631, 149.07, -2.613, 1.116, 0.476],
    [149.061, 8.523, 149.061, 21.816, 1.112, 0.553],
    [133.288, 32.257, 143.504, 32.291, 1.529, 0.562],
    [47.921, 32.572, 62.061, 32.624, 0.877, 0.376],
    [82.816, 33.302, 113.069, 33.368, 0.806, 0.402],
  ],
  62499: [
    [1.407, 14.561, 1.403, 19.914, 0.984, 0.392],
    [1.353, 33.342, 1.348, 37.696, 0.956, 0.398],
  ],
  38339: [
    [-26.197, 13.376, -26.189, 21.147, 1.263, 0.421],
    [57.359, 13.622, 57.368, 20.914, 1.127, 0.489],
    [20.118, 29.064, 44.843, 29.066, 0.917, 0.415],
  ],
  22663: [
    [43.953, 12.722, 43.954, 20.972, 1.114, 0.511],
    [37.085, 35.162, 41.746, 35.156, 0.681, 0.487],
  ],
  25448: [
    [3.961, 18.729, 23.198, 18.694, 0.831, 0.387],
    [33.266, 18.737, 42.331, 18.734, 0.851, 0.387],
  ],
  11800: [[25.839, 16.734, 25.837, 27.163, 0.83, 0.486]],
}
function line(f, plants, q, R) {
  const [x, z, X, Z, width, height] = q
  const dx = X - x,
    dz = Z - z,
    l = Math.hypot(dx, dz),
    w = width * 0.5
  const P = (u, y, v) => f.p(x + (u * dx - v * dz) / l, y, z + (u * dz + v * dx) / l)
  const n = Math.max(2, Math.round(l / 0.732))
  for (let i = 0; i < n; i++) {
    const a = (l * i) / n,
      e = (l * (i + 1)) / n,
      u = (a + e) * 0.5
    const [px, , pz] = P(u, 0, 0),
      d = f.d
    if (d.at(px, pz).r.some((s) => s.cl <= 7 && near(px, pz, s.x, s.z, s.X, s.Z).d < (s.w * 0.5 + w + 0.269) ** 2))
      continue
    const top = 0.141,
      mulch = 0.114
    for (let side of [-1, 1]) {
      const v = w * side,
        V = v - 0.094 * side
      f.g.quad(P(a, 0.034, v), P(e, 0.034, v), P(e, top, v), P(a, top, v), 19, 0x848682)
      f.g.quad(P(a, top, v), P(e, top, v), P(e, top, V), P(a, top, V), 19, i % 3 ? 0xb7b6ac : 0xa6a7a5)
      f.g.quad(P(a, top, V), P(e, top, V), P(e, 0.074, V), P(a, 0.074, V), 19, 0x666762)
      if (!f.detail) continue
      f.g.quad(
        P(a, top + 0.003, V),
        P(a + 0.011, top + 0.003, V),
        P(a + 0.011, top + 0.003, v),
        P(a, top + 0.003, v),
        19,
        0x5e625d,
      )
    }
    f.g.quad(
      P(a, mulch, -w + 0.036),
      P(e, mulch, -w + 0.036),
      P(e, mulch, w - 0.036),
      P(a, mulch, w - 0.036),
      53,
      0x6d604c,
      0.657,
      0.264,
    )
    if (i === 0 || i === n - 1) {
      const u = i === 0 ? a : e,
        U = u + (i === 0 ? 0.092 : -0.092)
      f.g.quad(P(u, 0.028, -w), P(u, 0.028, w), P(u, top, w), P(u, top, -w), 19, 0x858680)
      f.g.quad(P(u, top, -w), P(U, top, -w), P(U, top, w), P(u, top, w), 19, 0xb4b3ad)
    }
    if (!plants) continue
    const H = height * (0.787 + R() * 0.547)
    const [x0, , z0] = P(u, 0, (R() - 0.5) * w * 0.448)
    const y = d.ground(x0, z0)
    bush(
      plants,
      x0,
      y + 0.016,
      z0,
      Math.min(1.37, width * 1.173),
      H + 0.174,
      i % 4 ? 4 : 5,
      i % 6 ? 0xa9bb85 : 0xc2b275,
      i,
    )
    if (!f.detail) continue
    const [gx, , gz] = P(a + 0.066, 0, (R() - 0.5) * w * 1.264)
    tuft(plants, gx, y + 0.067, gz, 0.776, H + 0.115, 6, R() * 6.28, 0xcac88f)
    for (let j = 0; j < 4; j++) {
      let s = a + 0.164 + 0.071 * j,
        t = (R() - 0.5) * (width - 0.181),
        h = H * (0.572 + 0.564 * R())
      let base = P(s, 0.111, t),
        peak = P(s + R() * 0.339 - 0.179, h + 0.122, t + R() * 0.318 - 0.15)
      f.g.tri(base, P(s + 0.052, 0.123, t + 0.044), peak, 19, j % 2 ? 0xa6aa74 : 0x788249)
    }
  }
}
export function borders(f, plants) {
  const beds = strips[f.b.index]
  if (!beds) return
  const { g, d } = f,
    original = g.drape,
    y = g.base
  const R = rng(hash(f.b.index, 183))
  g.base = 0
  g.drape = d.ground
  for (const bed of beds) line(f, plants, bed, R)
  g.drape = original
  g.base = y
}
