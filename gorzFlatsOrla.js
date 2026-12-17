import { aperture } from './gorzFlatsOpening.js'
import { entrance, shopwin, title } from './gorzFlatsLobby.js'
import { ApartmentFront } from './gorzFlatsMaterial.js'
import { code } from './gorzFlatsType.js'
import { glass } from './fenestraWindows.js'

// The pre-war shop at the Dąbrowskiego junction has a rounded corner.
// Fit the circle to the three short wall chords in the measured shell.
const radius = 1.874,
  start = 1.1623,
  stop = -0.45991,
  mid = (start + stop) * 0.5
const P = (a, y, r = radius) => [-689.691 + Math.cos(a) * r, y, 833.688 + Math.sin(a) * r]
const rail = 0x323134
function curve(g, a, b, y, t, r, R, m, steps = 14) {
  for (let i = 0; i < steps; i++) {
    const p = a + ((b - a) * i) / steps,
      q = a + ((b - a) * (i + 1)) / steps
    g.quad(P(p, y, r), P(q, y, r), P(q, t, R), P(p, t, R), 19, m)
  }
}
function balcony(g, y, detail) {
  const a = start + 0.022,
    b = stop - 0.022,
    r = 2.966,
    Y = y + 1.019
  curve(g, a, b, y, y, 1.763, r, 0x95918e)
  curve(g, a, b, y - 0.166, y - 0.166, 1.726, r - 0.036, 0x625e61)
  curve(g, a, b, y - 0.171, y, r - 0.036, r, 0xb6a9b5)
  curve(g, a, b, y - 0.192, y - 0.147, r - 0.076, r - 0.034, 0x776b75)
  for (let t of [a, b])
    g.quad(P(t, y - 0.171, 1.742), P(t, y - 0.171, r - 0.036), P(t, y, r), P(t, y, 1.742), 19, 0xa295a3)
  const d = r - 0.087
  for (let h of [y + 0.09, y + 0.19, Y - 0.145, Y]) {
    curve(g, a, b, h - 0.029, h + 0.012, d, d, rail)
    if (detail) curve(g, a, b, h + 0.012, h + 0.012, d - 0.028, d + 0.026, rail)
    for (let t of [a, b]) g.quad(P(t, h - 0.022), P(t, h - 0.022, d), P(t, h + 0.013, d), P(t, h + 0.013), 19, rail)
  }
  if (!detail) return
  const post = (t, r = d) => g.bar(P(t, y + 0.009, r), P(t, Y + 0.016, r), 0.021, rail, 4)
  for (let t of [a, b]) for (let i = 1; i <= 5; i++) post(t, d - i * 0.165)
  for (let i = 0; i <= 6; i++) {
    const t = a + ((b - a) * i) / 6
    post(t)
    if (!i) continue
    const p = t + (a - b) / 6,
      c = (p + t) * 0.5
    g.bar(P(c, y + 0.182, d), P(t, y + 0.537, d + 0.012), 0.013, rail, 4)
    g.bar(P(t, y + 0.537, d + 0.012), P(c, Y - 0.135, d), 0.013, rail, 4)
    g.bar(P(c, Y - 0.135, d), P(p, y + 0.537, d + 0.012), 0.013, rail, 4)
    g.bar(P(p, y + 0.537, d + 0.012), P(c, y + 0.182, d), 0.013, rail, 4)
    for (let j = 1; j <= 3; j++) {
      const h = p + (t - p) * j * 0.25
      g.quad(
        P(h - 0.004, y + 0.184, d),
        P(h + 0.004, y + 0.184, d),
        P(h + 0.004, Y - 0.134, d),
        P(h - 0.004, Y - 0.134, d),
        19,
        rail,
      )
    }
  }
}
function roundShop(f, low) {
  const { g, s, d, b, detail } = f,
    h = 13.31,
    m = s.wall
  for (let k = 0; k < 4; k++) {
    const bottom = 0.176 + k * 3.283,
      y = k ? bottom : low,
      t = k === 3 ? h : bottom + 3.285
    if (k === 3) {
      curve(g, start, stop, y, t, radius, radius, m)
      continue
    }
    const l = mid + 0.308,
      r = mid - 0.308
    const x = P(l, 0),
      e = P(r, 0),
      w = Math.hypot(x[0] - e[0], x[2] - e[2])
    const o = new ApartmentFront(g, d, b, s, x[0], x[2], e[0], e[2], w, t, detail)
    curve(g, start, l, y, t, radius, radius, m, 5)
    curve(g, r, stop, y, t, radius, radius, m, 5)
    const Y = k ? bottom + 0.067 : o.ground(w * 0.5, 0.34) + 0.046,
      T = bottom + 2.627
    o.fill(0, w, y, Y, m, -37)
    o.fill(0, w, T, t, m, -37)
    aperture(o, 0, w, Y, T, k, 0, true, false, m)
    if (detail) {
      o.rail(w * 0.444, w * 0.5, Y, T, -0.136, -0.082, 0xf3eeee)
      o.flat(0.08, w - 0.08, T - 0.448, T - 0.372, -0.089, 0xf1edeb)
    }
    if (k) balcony(g, Y - 0.032, detail)
    else if (detail) {
      o.block(0.044, w - 0.044, Y - 0.096, Y + 0.014, -0.136, 0.302, 0x88827f)
      o.block(0.429, 0.657, T + 0.174, T + 0.407, 0.047, 0.208, 0x44413e)
      o.flat(0.453, 0.639, T + 0.181, T + 0.333, 0.213, 0xf5ebd4, -19)
      o.block(0.107, 0.143, Y + 0.836, Y + 1.183, -0.093, -0.055, 0x444342)
    }
  }
  curve(g, start, stop, h - 0.174, h + 0.06, radius + 0.143, radius + 0.143, rail)
  curve(g, start, stop, h - 0.174, h - 0.174, radius - 0.094, radius + 0.143, 0x6a6066)
  curve(g, start, stop, h + 0.06, h + 0.06, radius - 0.134, radius + 0.143, 0x62615e)
}
function cornerWall(f, low) {
  const { l, h, s } = f,
    m = s.wall
  const front = f.face === 6
  for (let j = 0; j < 3; j++) {
    const a = (l * j) / 3,
      e = (l * (j + 1)) / 3,
      x = (a + e) * 0.5
    for (let k = 0; k < 4; k++) {
      const base = 0.176 + 3.283 * k,
        y = k ? base : low,
        t = k === 3 ? h : base + 3.283
      const shop = k === 0 && (front ? j > 0 : j === 0)
      const width = shop ? 2.585 : front ? 1.883 : 1.923
      const L = x - width * 0.5,
        R = x + width * 0.5
      const b = shop ? 0.507 : base + 0.86,
        T = shop ? base + 2.609 : Math.min(t - 0.141, base + (k === 3 ? 2.955 : 2.601))
      f.bay(a, e, y, t, L, R, b, T, m, -37)
      aperture(f, L, R, b, T, k, 0, false, false, m)
      if (!f.detail) continue
      if (shop) {
        f.flat(L + 0.065, R - 0.064, T - 0.527, T - 0.443, -0.079, 0xe5e4dc)
        f.flat(L + 0.086, R - 0.087, b + 0.11, b + 0.4, -0.085, 0xcac9c0)
      } else {
        f.rail(L + 0.526, L + 0.59, b + 0.06, T - 0.065, -0.151, -0.087, 0xebebe8)
      }
    }
  }
  f.course(0, l, h - 0.167, h + 0.04, -0.055, 0.15, rail)
  if (!f.detail) return
  const u = front ? 0.129 : l - 0.146
  const [x, , z] = f.p(u, 0, 0.117)
  f.g.pole(x, z, 0.117, h - 0.065, 0.062, 0.059, 0x505054, 7)
  for (let t = 1.155; t < h; t += 3.283) f.g.pole(x, z, t, t + 0.042, 0.078, 0.073, 0x343436, 6)
  if (front) {
    const b = l - 0.375
    f.block(b - 0.165, b + 0.165, 1.738, 2.081, 0, 0.051, 0x302937)
    code(f, '32', b, 1.786, 0.063, 0.17, 0xf1efef)
    f.flat(b - 0.086, b + 0.086, 1.975, 2.012, 0.063, 0xf1efef)
  }
}

// Five-bay Orla 37 has three storeys, a stone-gray ground floor,
// tall divided windows and a shallow raised pediment on the middle bay.
function fiveBays(f, low) {
  const { l, h, s } = f
  const tone = 0xf5eadc,
    foot = 0xbeb9b1
  const step = (h - 0.113) / 3
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 3; k++) {
      const base = 0.113 + step * k,
        y = k ? base : low,
        t = k === 2 ? h : base + step
      const a = (l * j) / 5,
        e = (l * (j + 1)) / 5,
        x = (a + e) * 0.5,
        m = k ? s.wall : foot
      if (j === 2 && !k) {
        entrance(f, { a, e, index: j }, low, t, m, -37)
        continue
      }
      const b = base + 0.754,
        T = base + 2.93
      f.bay(a, e, y, t, x - 0.627, x + 0.627, b, T, m, -37)
      aperture(f, x - 0.627, x + 0.627, b, T, k, 0, false, false, m)
      if (f.detail) {
        f.flat(x - 0.534, x + 0.533, T - 0.575, T - 0.506, -0.086, 0xefe9e2)
        f.block(x - 0.703, x + 0.702, b - 0.066, b - 0.015, -0.011, 0.133, 0xd1c7bb)
      }
    }
  const left = l * 0.4,
    right = l * 0.6
  for (let u of [0.261, left, right, l - 0.261]) {
    f.block(u - 0.193, u + 0.193, 0.055, h - 0.086, -0.011, 0.129, tone)
    if (f.detail) {
      f.block(u - 0.236, u + 0.236, step + 0.231, step + 0.37, 0, 0.154, 0xe5dacd)
      f.block(u - 0.241, u + 0.241, h - 0.271, h - 0.116, 0, 0.185, tone)
      f.block(u - 0.204, u + 0.204, 0, 0.36, 0, 0.159, 0xafa79d)
    }
  }
  f.course(0, l, step + 0.068, step + 0.139, 0, 0.146, 0xe8ded0)
  f.course(0, l, h - 0.171, h - 0.069, 0, 0.176, 0xd0c6b8)
  f.course(0, l, h - 0.083, h + 0.067, -0.061, 0.234, 0xf4ebde)
  for (let i = 0; i < 14; i++) {
    const a = left - 0.236 + ((right - left + 0.472) * i) / 14,
      e = left - 0.236 + ((right - left + 0.472) * (i + 1)) / 14
    const y = h + 0.669 * Math.sin((Math.PI * i) / 14),
      Y = h + 0.669 * Math.sin((Math.PI * (i + 1)) / 14)
    f.g.quad(f.p(a, h - 0.052, 0.111), f.p(e, h - 0.052, 0.111), f.p(e, Y, 0.111), f.p(a, y, 0.111), 19, s.wall)
    f.g.quad(
      f.p(a, h - 0.022, -0.078),
      f.p(e, h - 0.022, -0.078),
      f.p(e, Y, -0.078),
      f.p(a, y, -0.078),
      19,
      0xd0c5ba,
    )
    f.g.quad(
      f.p(a, y - 0.014, 0.175),
      f.p(e, Y - 0.014, 0.175),
      f.p(e, Y + 0.084, 0.175),
      f.p(a, y + 0.084, 0.175),
      19,
      tone,
    )
    f.g.quad(
      f.p(a, y + 0.084, -0.086),
      f.p(e, Y + 0.084, -0.086),
      f.p(e, Y + 0.084, 0.186),
      f.p(a, y + 0.084, 0.186),
      19,
      0x73706a,
    )
  }
}
export function orlaWall(f, low) {
  if (f.b.index === 67594 && f.face === 0) {
    orla13(f, low)
    return true
  }
  if (f.b.index === 6586) {
    if (f.face === 2 || f.face === 3) return true
    if (f.face === 5) {
      roundShop(f, low)
      return true
    }
    if (f.face === 1 || f.face === 6) {
      cornerWall(f, low)
      return true
    }
  }
  if (f.b.index === 6489 && f.face === 3) {
    fiveBays(f, low)
    return true
  }
  return false
}

// Contemporary northern elevation. A single glazed stair slot separates
// the two projecting clinker faces, with an inset aluminum top storey.
function orla13(f, low) {
  const { l, h, detail } = f
  const a = 9.76,
    e = 14.831,
    x = (a + e) * 0.5
  const grey = 0x665f5d,
    iron = 0x423e3d,
    brick = 0xf5ebdf
  const storey = 3.282
  entrance(f, { a, e, index: 0 }, low, storey, grey, -37)
  for (const [L, R] of [
    [0, a],
    [e, l],
  ]) {
    const step = (R - L) / 3
    for (let i = 0; i < 3; i++) {
      shopwin(f, { a: L + i * step, e: L + (i + 1) * step, index: i }, low, storey, iron, -37)
    }
    f.course(L, R, storey - 0.339, storey - 0.033, -0.061, 0.429, iron, 0x262625)
    f.course(L, R, storey - 0.064, storey + 0.048, -0.066, 0.502, 0x68504b, 0x241e1b)
  }
  // Two tall bays per brick wing. In each bay the outermost leaf of
  // the aluminum cassette wraps over the masonry spandrel.
  for (let side of [0, 1]) {
    const L = side ? e : 0,
      R = side ? l : a
    for (let j = 0; j < 2; j++) {
      const X = L + (j + 0.5) * (R - L) * 0.5
      const c = side === j,
        span = c ? 1.314 : 1.101
      const l0 = L + j * (R - L) * 0.5,
        r0 = l0 + (R - L) * 0.5
      for (let i = 1; i <= 2; i++) {
        const y = i * storey,
          t = y + storey,
          w = span * 0.5
        const b = y + 0.181,
          T = y + 2.537
        f.bay(l0, r0, y, t, X - w, X + w, b, T, brick, -35)
        aperture(f, X - w, X + w, b, T, i, 0, true, false, iron)
        if (c) {
          const left = side ? X + w : l0,
            right = side ? r0 : X - w
          f.fill(left, right, y, t, grey, -37, 0.071)
          f.fill(X - w, X + w, y, b, grey, -37, 0.071)
          f.fill(X - w, X + w, T, t, grey, -37, 0.071)
          f.flat(left, right, t - 0.186, t - 0.143, 0.083, iron)
          if (detail) {
            f.side(side ? left : right, y, t, 0, 0.074, iron)
            f.course(left, right, t - 0.105, t - 0.084, 0, 0.087, 0xa8a098)
          }
        }
        if (!detail) continue
        f.block(X - w - 0.051, X + w + 0.051, b + 0.949, b + 0.982, -0.026, 0.156, iron)
        f.flat(X - w - 0.052, X + w + 0.052, b + 0.123, b + 0.148, 0.117, iron)
        for (let u = X - w; u < X + w + 0.012; u += 0.118)
          f.flat(u - 0.013, u + 0.013, b + 0.132, b + 0.959, 0.126, iron)
      }
    }
    const top = storey * 3,
      band = top + 1.129
    f.fill(L, R, top, band, brick, -35)
    f.fill(L, R, band, h, grey, -37)
    f.fill(L, R, top - 0.026, band, brick, -35, 0.139)
    f.lip(L, R, top - 0.034, -0.015, 0.145, 0x63433b)
    f.lip(L, R, band, -0.011, 0.173, 0x7d6258)
    for (const u of [L, R]) f.side(u, top, band, -0.019, 0.14, 0x78504a)
  }
  const w = 0.642,
    Y = h - 0.713
  f.bay(a, e, storey, h, x - w, x + w, storey + 0.121, Y, grey, -37)
  f.ring(x - w, x + w, storey + 0.121, Y, 0, -0.21, 0.059, iron)
  glass(f, x - w + 0.059, x + w - 0.059, storey + 0.18, Y - 0.059, -0.208, 1, 0x71818a)
  f.course(a, e, h - 0.061, h + 0.35, -0.67, 0.304, grey)
  f.course(a, e, h + 0.328, h + 0.399, -0.692, 0.376, iron)
  if (!detail) return
  for (let u of [a, e]) f.block(u - 0.123, u + 0.129, storey - 0.054, h + 0.332, -0.173, 0.313, grey)
  f.block(x - 0.031, x + 0.031, storey + 0.177, Y, -0.218, -0.119, iron)
  for (let y = storey + 0.38; y < h - 0.421; y += 1.622) {
    f.block(x - w, x + w, y - 0.052, y + 0.024, -0.211, -0.113, iron)
    f.flat(a, x - w, y - 0.029, y, 0.021, iron)
    f.flat(x + w, e, y - 0.029, y, 0.021, iron)
  }
  title(f, l - 2.914, storey * 3 + 0.206, 3.519, 0.56, 'ORLA', '13', 0xf3eeeb, 0.141)
  for (let u of [a + 0.54, e - 0.54]) {
    f.block(u - 0.037, u + 0.037, storey + 0.21, h - 0.79, 0, 0.127, 0x938982)
    f.block(u - 0.056, u + 0.056, storey + 0.57, storey + 0.719, 0.103, 0.188, 0xcac8c2)
  }
}
