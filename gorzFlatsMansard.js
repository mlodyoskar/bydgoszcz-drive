import { ApartmentFront } from './gorzFlatsMaterial.js'
import { aperture } from './gorzFlatsOpening.js'

// The Gersona dormers spring from a pitched red apron. Project the window
// on a second plane so that there is a real sill under the overhanging cap.
export function roofWindow(f, col, y, t, k) {
  if (!f.s.mansard || f.b.form || col.door || col.deck || k < 3 || t - y < 2.291) return false
  const { g, s } = f,
    { a, e } = col,
    w = e - a,
    x = (a + e) * 0.5
  if (w < 1.735) return false
  const light = 0xb65a49,
    apron = 0x944f45,
    shade = 0x653d35,
    board = 0x743c35
  const base = y - 0.092,
    peak = t + 0.093,
    D = 0.536,
    V = 0.027
  const front = 0.682
  const d = (h) => D + ((V - D) * (h - base)) / (peak - base)
  const L = x - Math.min(0.846, w * 0.439),
    R = 2 * x - L
  const B = y + 0.563,
    T = Math.min(t - 0.407, y + 2.301)
  const band = (l, r, b, Y) => {
    if (r - l < 0.014 || Y - b < 0.03) return
    g.quad(
      f.p(l, b, d(b)),
      f.p(r, b, d(b)),
      f.p(r, Y, d(Y)),
      f.p(l, Y, d(Y)),
      -37,
      apron,
      (r - l) * 0.47,
      (Y - b) * 0.42,
      b * 0.42,
      l * 0.47,
    )
    if (!f.detail) return
    for (let h = base + 0.178; h < peak; h += 0.216) {
      if (h < b || h + 0.017 > Y) continue
      f.lip(l, r, h, d(h) + 0.009, d(h + 0.018) + 0.011, 0x823a34, h + 0.018)
    }
  }
  band(a, L, base, peak)
  band(R, e, base, peak)
  band(L, R, base, B)
  band(L, R, T, peak)
  f.course(a, e, base - 0.107, base - 0.032, 0, D + 0.122, shade)
  f.course(a, e, base - 0.033, base + 0.033, 0, D + 0.073, board)
  f.course(a, e, peak - 0.083, peak + 0.017, -0.094, V + 0.066, 0x594442)
  for (let u of [L, R]) g.quad(f.p(u, B, d(B)), f.p(u, B, front), f.p(u, T, front), f.p(u, T, d(T)), 19, shade)
  f.lip(L, R, B, d(B), front, shade)
  f.lip(L, R, T, d(T), front, 0x652e27)
  if (a < 0.03) g.tri(f.p(a, base, -0.043), f.p(a, base, D), f.p(a, peak, V), 19, apron)
  if (e > f.l - 0.03) g.tri(f.p(e, base, -0.043), f.p(e, base, D), f.p(e, peak, V), 19, apron)
  const p = f.p(L, 0, front),
    q = f.p(R, 0, front)
  const o = new ApartmentFront(g, f.d, f.b, s, p[0], p[2], q[0], q[2], R - L, t, f.detail)
  o.bay(0, R - L, B, T, 0.181, R - L - 0.181, B + 0.159, T - 0.115, light, -37)
  aperture(o, 0.181, R - L - 0.181, B + 0.159, T - 0.115, k, 0, false, false, board)
  const ridge = Math.min(t + 0.109, T + 0.405)
  g.tri(f.p(L, T, front), f.p(R, T, front), f.p(x, ridge, front), 19, board)
  for (let u of [L - 0.135, R + 0.135]) {
    g.quad(
      f.p(u, T, front + 0.16),
      f.p(x, ridge + 0.093, front + 0.16),
      f.p(x, ridge + 0.093, -0.059),
      f.p(u, T, -0.059),
      -37,
      0x923c35,
      0.44,
      0.49,
    )
    g.quad(
      f.p(u, T - 0.083, front + 0.164),
      f.p(x, ridge + 0.01, front + 0.164),
      f.p(x, ridge + 0.093, front + 0.164),
      f.p(u, T, front + 0.164),
      19,
      shade,
    )
  }
  if (!f.detail) return true
  for (let u of [L + 0.073, R - 0.073]) f.rail(u - 0.071, u + 0.071, B, T, front - 0.1, front + 0.042, 0x7d4237)
  f.course(L - 0.068, R + 0.068, B - 0.037, B + 0.036, d(B), front + 0.111, 0x814135)
  return true
}
function arch(f, x, y, r, w, d, m) {
  const point = (a, v, z) => f.p(x + v * Math.cos(a), y + v * Math.sin(a), z)
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 14,
      b = ((i + 1) * Math.PI) / 14
    f.g.quad(point(a, r, d), point(b, r, d), point(b, r + w, d), point(a, r + w, d), 19, m)
    f.g.quad(point(a, r, d), point(b, r, d), point(b, r, 0.036), point(a, r, 0.036), 19, 0x88564a)
  }
}
export function staircase(f, q, base, n, step) {
  const { a, e } = q,
    x = (a + e) * 0.5,
    w = e - a
  if (!f.s.mansard || q.deck || n < 3 || w < 2.048) return false
  const width = Math.min(w * 0.474, 1.31),
    y = f.h - 0.17
  const c = 0xffebdc,
    salmon = 0xc9806f
  for (const sign of [-1, 1]) {
    const u = x + sign * width
    const p = x + sign * 0.634
    f.block(u - 0.121, u + 0.121, base - 0.035, y + 0.264, 0, 0.238, c)
    f.block(u - 0.146, u + 0.146, Math.min(base - 0.088, f.ground(u) - 0.095), base + 0.032, 0, 0.247, 0xb37969)
    f.block(p - 0.061, p + 0.061, base + step, y - 0.567, 0, 0.15, salmon)
    f.g.tri(f.p(u, y + 0.216, 0.222), f.p(x, y + 1.069, 0.222), f.p(x, y - 0.067, 0.222), 19, c)
    f.g.quad(
      f.p(u, y + 0.216, 0.234),
      f.p(x, y + 1.069, 0.234),
      f.p(x, y + 1.069, -0.476),
      f.p(u, y + 0.216, -0.476),
      19,
      0x78504a,
    )
    f.g.quad(
      f.p(u, y + 0.216, -0.461),
      f.p(x, y + 1.069, -0.461),
      f.p(x, y - 0.067, -0.461),
      f.p(u, y - 0.067, -0.461),
      19,
      0xb27666,
    )
  }
  for (let u of [x - width, x + width]) f.side(u, y - 0.047, y + 0.252, -0.467, 0.226, c)
  f.fill(x - width, x + width, y - 0.04, y + 0.224, c, -37, 0.174)
  f.fill(x - width, x + width, base + step, base + step + 0.228, c, -37, 0.064)
  arch(f, x, y - 0.676, 0.558, 0.139, 0.214, 0xc17b69)
  return true
}
export function cheek(f, base, n, step) {
  if (!f.s.mansard || n < 3) return
  const tone = 0xa96050
  const y = base + (n >= 5 ? 2 : 1) * step
  f.course(0, f.l, y - 0.207, y - 0.071, 0, 0.102, tone)
  f.course(0, f.l, y - 0.064, y + 0.046, -0.015, 0.145, 0xeaccb8)
  if (n >= 5) {
    const t = base + step
    f.fill(0, f.l, t - 0.112, t - 0.018, 0xa96655, -37, 0.031)
  }
}
