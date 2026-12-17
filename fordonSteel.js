import { lerp } from './util.js'

// Through truss in the local section looking from Ostromecko. The track
// runs on the left. Geometry is measured from the road centreline, not
// from the centre of the structure.
import { footA, footB, deep, shade, paint, highlight, edge, blue, C, stud } from './fordonMetal.js'
export { footA, footB, deep, shade, paint, highlight, edge } from './fordonMetal.js'
import { portal } from './fordonPortal.js'
import { utilities, portalLamp } from './fordonService.js'
function sideMember(M, x, v, y, V, Y, half, depth, solid, ink = paint, terminal = false) {
  const { g, P, near } = M
  const h = Math.hypot(V - v, Y - y)
  const opening = terminal ? 0.287 : half > 0.23 ? 0.316 : 0.376
  const du = (Y - y) / h,
    dv = (v - V) / h
  const p = (u, w, z) => P(x + u, y + w * dv + du * z, v + w * du - dv * z)
  function sheet(u, w, U, W, m) {
    g.quad(p(u, w, 0), p(U, W, 0), p(U, W, h), p(u, w, h), -37, m)
  }
  for (let s of [-1, 1]) {
    const X = half * s,
      D = depth * s
    sheet(X, -depth, X, depth, ink)
    if (solid || !near) sheet(-half, D, half, D, s === 1 ? edge : ink)
    else {
      // Built-up channel sections with open webs. Each side plate curls
      // over the flange. The opposing channels are tied by short battens.
      sheet(X, -depth, X * opening, -depth, blue)
      sheet(X, depth, X * opening, depth, highlight)
      sheet(X * opening, -depth, X * opening, -depth + 0.04, deep)
      sheet(X * opening, depth, X * opening, depth - 0.04, shade)
      const battens = Math.ceil(h / (terminal ? 1.272 : 1.291))
      for (let j = 0; j <= battens; j++) {
        const a = (h * j) / battens
        const spread = terminal ? 0.151 : 0.119
        const l = Math.max(0, a - spread),
          r = Math.min(h, a + spread),
          W = D + s * 0.017
        g.quad(p(-half, W, l), p(half, W, l), p(half, W, r), p(-half, W, r), 19, j % 4 ? blue : paint)
        if (terminal || a < 2.1) {
          g.quad(p(-half, W, l), p(half, W, l), p(half, D, l), p(-half, D, l), 19, shade)
          g.quad(p(-half, W, r), p(half, W, r), p(half, D, r), p(-half, D, r), 19, edge)
          for (let q of [-1, 1]) {
            stud(g, (u, z) => p(u, W + s * 0.017, z), q * half * 0.694, (l + r) * 0.5, 0.024)
            if (terminal) stud(g, (u, z) => p(u, W + s * 0.017, z), q * half * 0.492, (l + r) * 0.5, 0.02)
          }
        }
      }
    }
    if (near) {
      sheet(X * 1.017, -depth, X * 1.017, -depth + 0.039, shade)
      sheet(X * 1.017, depth, X * 1.017, depth - 0.031, edge)
      if (!solid) {
        const W = X * opening
        sheet(W, -depth + 0.04, W, -depth + 0.116, shade)
        sheet(W, depth - 0.116, W, depth - 0.04, shade)
        if (terminal) {
          sheet(X * 0.88, -depth - 0.009, X * 0.81, -depth - 0.009, paint)
          sheet(X * 0.88, depth + 0.009, X * 0.81, depth + 0.009, paint)
        }
      }
    }
  }
  if (!near) return
  if (solid) {
    for (let k of [-1, 1]) {
      const u = k * half
      sheet(u * 0.71, -depth - 0.011, u * 0.76, -depth - 0.011, edge)
      sheet(u * 0.432, -depth - 0.01, u * 0.488, -depth - 0.01, blue)
      for (let j = 0.182; j < h - 0.167; j += 0.343) {
        const t = -depth - 0.013
        stud(g, (x, z) => p(x, t, z), u * 0.815, j, 0.019)
        stud(g, (x, z) => p(x, t, z), u * 0.545, j, 0.018)
      }
    }
    for (let n = 0; n < 2; n++) {
      const t = n ? Math.max(h - 0.229, h * 0.65) : 0.064
      const D = depth + 0.006
      g.quad(
        p(-half - 0.02, D, t),
        p(half + 0.02, D, t),
        p(half + 0.02, D, t + 0.173),
        p(-half - 0.02, D, t + 0.173),
        19,
        highlight,
      )
      for (let j = 0; j < 4; j++) stud(g, (u, z) => p(u, D + 0.012, z), (j - 1.5) * half * 0.484, t + 0.088, 0.019)
    }
  }
}
function lattice(M, u, v, y, U, V, Y, h, w, solid = false) {
  const { g, P, near } = M
  const l = Math.hypot(V - v, U - u),
    ux = (U - u) / l,
    uz = (V - v) / l
  const p = (t, e, o) => P(u + t * ux - o * uz, lerp(y, Y, t / l) + e, v + t * uz + o * ux)
  const skin = (y, z, Y, Z, m) => g.quad(p(0, y, z), p(0, Y, Z), p(l, Y, Z), p(l, y, z), 19, m)
  skin(-h, -w, -h, w, shade)
  skin(h, -w, h, w, highlight)
  if (solid || !near) {
    skin(-h, w, h, w, paint)
    skin(-h, -w, h, -w, paint)
  } else {
    const n = Math.max(3, Math.round(l / 1.047))
    for (let i = 0; i < n; i++) {
      const a = (l * i) / n,
        b = a + 0.152
      g.quad(p(a, -h, 0), p(b, -h, 0), p(b, h, 0), p(a, h, 0), 19, paint)
    }
    for (let s of [-1, 1]) {
      skin(-h, s * w, -h + 0.039, s * w, blue)
      skin(h, s * w, h - 0.047, s * w, edge)
    }
  }
}
// Lap plates follow the turn of each upper chord. A joint on the
// incline has two different flange angles on either side of the post.
function splice(M, x, i, V, H) {
  const { P, g, near, river } = M
  if (!near) return
  const v = V(i),
    y = H(i),
    W = river ? 0.502 : 0.423
  const front = (y - H(i - 1)) / (v - V(i - 1))
  const rear = (H(i + 1) - y) / (V(i + 1) - v)
  const p = (u, z, r) => P(x + u, y + z * (z < 0 ? front : rear) + r, v + z)
  for (let s of [-1, 1]) {
    const L = s * (i % 2 ? 0.439 : 0.517)
    const h = 0.366 * Math.hypot(1, s < 0 ? front : rear)
    const U = 0.373 * Math.hypot(1, front)
    const panel = (l, r, m) => g.quad(p(l, 0, U), p(r, 0, U), p(r, L, h), p(l, L, h), 19, m)
    panel(-W, W, blue)
    for (let k of [-1, 1]) {
      const u = k * W
      g.quad(p(u, 0, U), p(u, L, h), p(u, L, -0.434), p(u, 0, -0.644), 19, paint)
      g.quad(p(u, 0, -0.644), p(u, L, -0.434), p(u * 0.9, L, -0.43), p(u * 0.9, 0, -0.641), 19, shade)
      const fasten = (z, t, d) => p(u + k * d, z, t)
      for (let q of [0.251, 0.719]) for (let t of [0.203, -0.164, -0.347]) stud(g, fasten, q * L, t, 0.025, 0.013)
      const crown = (x, z) => p(x, z, U + (h - U) * (z / L) + 0.016)
      for (let q of [0.32, 0.704]) stud(g, crown, u * 0.784, q * L, 0.024)
    }
    g.quad(p(-W, L, h), p(W, L, h), p(W, L, h - 0.061), p(-W, L, h - 0.061), 19, shade)
  }
}
function connector(M, x, v, y, s, wide) {
  const { P, g, near, F } = M
  if (!near) return
  const h = wide ? 0.724 : 0.528
  F.box(x, y - 0.371, v, 0.493, 0.775, h * 2, paint)
  F.box(x, y - 0.297, v, 0.523, 0.056, h * 2 + 0.03, highlight)
  for (let k of [-1, 1]) {
    const p = (z, t, d) => P(x + k * (0.272 + d), y + t, v + z)
    g.quad(
      p(-h, 0.317, 0),
      p(h, 0.317, 0),
      p(h * 0.747, -0.357, 0),
      p(-h * 0.747, -0.357, 0),
      19,
      s === 1 ? blue : paint,
    )
    for (let j of [-1, 0, 1]) for (let q of [-1, 1]) stud(g, p, j * h * 0.558, q * 0.218, 0.028, 0.007)
  }
}
function tie(M, v, y) {
  const { g, P, near } = M
  for (let k of [-1, 1]) {
    const z = v + k * 0.273
    g.quad(P(footA, y - 0.07, z), P(footB, y - 0.07, z), P(footB, y + 0.07, z), P(footA, y + 0.07, z), 19, paint)
    if (near)
      g.quad(
        P(footA, y - 0.072, z - 0.083),
        P(footB, y - 0.072, z - 0.083),
        P(footB, y - 0.072, z + 0.083),
        P(footA, y - 0.072, z + 0.083),
        19,
        highlight,
      )
  }
}
export function truss(M) {
  const { a, b, n, river, near } = M
  const end = river ? 1 : 0.7
  const slot = (b - a - 2 * end) / n
  const V = (i) => a + end + i * slot
  utilities(M, V)
  // The upper chord follows a polygon, with slope breaks at the
  // panel points. Heights are relative to the DK80 running surface.
  const profile = river
    ? [-1.429, 6.865, 9.337, 11.315, 13.317, 14.315, 15.301, 15.804, 16.291]
    : [-1.454, 6.639, 7.743, 8.877, 9.242, 9.614]
  const H = (i) => profile[Math.min(i, n - i)]
  for (let x of [footA, footB]) {
    for (let i = 0; i < n; i++) {
      let u = V(i),
        v = V(i + 1),
        y = H(i),
        Y = H(i + 1)
      const terminal = i === 0 || i === n - 1
      sideMember(
        M,
        x,
        u,
        y,
        v,
        Y,
        terminal ? (river ? 0.351 : 0.329) : river ? 0.493 : 0.414,
        terminal ? 0.364 : 0.357,
        !terminal,
        blue,
        terminal,
      )
      if (terminal) continue
      const diagonal = i % 2 === 1
      sideMember(
        M,
        x,
        u,
        diagonal ? y : -1.339,
        v,
        diagonal ? -1.339 : Y,
        river ? 0.23 : 0.202,
        river ? 0.226 : 0.189,
        false,
      )
    }
    for (let i = 1; i < n; i++) {
      const v = V(i),
        y = H(i),
        p = i === 1 || i === n - 1
      sideMember(M, x, v, -1.364, v, y, p ? 0.315 : 0.197, p ? 0.257 : 0.163, false, p ? blue : paint)
      connector(M, x, v, -0.211, i % 2, i % 2 === 0)
    }
  }
  for (let i = 1; i < n; i++) {
    const v = V(i),
      h = H(i)
    const end = i === 1 || i === n - 1
    if (end) {
      portal(M, v, h, i === 1 ? -1 : 1, slot / (h - H(0)))
      portalLamp(M, v, h, i === 1 ? -1 : 1)
    } else {
      for (let x of [footA, footB]) splice(M, x, i, V, H)
      const full = i < 4 || i > n - 4
      lattice(M, footA, v, h - 0.085, footB, v, h - 0.085, full ? 0.333 : 0.244, full ? 0.214 : 0.141, full)
    }
    if (i < n - 1) {
      const t = V(i + 1),
        Y = H(i + 1)
      const forward = i >= n * 0.5
      for (let x of [footA, footB])
        lattice(M, x, forward ? v : t, forward ? h : Y, C, forward ? t : v, forward ? Y : h, 0.134, 0.116)
    }
    if (near && i % 2 === 1) {
      tie(M, v, -0.913)
      if (i < n - 1) {
        const t = V(i + 2)
        lattice(M, footA + 0.176, v, -1.306, footB - 0.176, t, -1.306, 0.072, 0.118, true)
        lattice(M, footB - 0.176, v, -1.416, footA + 0.176, t, -1.416, 0.059, 0.125, true)
        M.F.box(C, -1.498, (v + t) / 2, 0.756, 0.071, 0.743, shade)
      }
    }
  }
}
