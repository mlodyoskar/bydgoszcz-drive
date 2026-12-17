import { display } from './fenestraDisplays.js'
import { clamp, lerp, contains } from './util.js'
import { ink, darken } from './fenestraForm.js'
import { glass } from './fenestraWindows.js'
import { address, entrance } from './fenestraEntries.js'

const inktray = [0x2f4d45, 0xcac0ad, 0x344653, 0x60443c, 0x623631, 0x334639, 0x7d5140, 0x39383a, 0x4b514a]
const pick = (f, a) => a[Math.floor(f.R() * a.length)]

// Use a truly transparent secondary batch only for close display windows.
// Test the rear corners of the display against the footprint first so a
// showcase never sticks through the side of a narrow or bevelled shop.
function shopGlass(f, a, e, y, Y, v, code) {
  const panes = f.g.panes
  if (!panes || e - a < 1.17 || Y - y < 1.53) {
    glass(f, a, e, y, Y, v, 2)
    return
  }
  let back = v - (f.s.old ? 1.433 : 1.877)
  const valid = (u, v) => {
    const p = f.p(u, 0, v)
    return contains(p[0], p[2], f.b[3]) && !f.b[4]?.some((r) => contains(p[0], p[2], r))
  }
  while (back < v - 0.55 && (!valid(a, back) || !valid(e, back))) back += 0.317
  if (back > v - 0.55) {
    glass(f, a, e, y, Y, v, 2)
    return
  }
  display(f, a, e, y, Y, v, back, code)
  const prev = panes.base
  panes.base = f.g.base
  panes.quad(f.p(a, y, v), f.p(e, y, v), f.p(e, Y, v), f.p(a, Y, v), 19, 0x66808a)
  panes.base = prev
}

function awning(f, a, e, t, m) {
  const w = e - a,
    n = clamp(Math.round(w / 0.339), 5, 17)
  const shade = t - 0.323,
    v = 0.962 + Math.min(0.31, w * 0.065),
    y = shade - 0.143
  const striped = f.s.style === 2 || f.s.style === 8 || f.s.style === 5 || (f.s.style === 4 && f.R() < 0.47)
  for (let j = 0; j < (striped ? n : 1); j++) {
    const l = striped ? lerp(a, e, j / n) : a,
      r = striped ? lerp(a, e, (j + 1) / n) : e
    const c = j % 2 ? 0xede1ca : m
    f.lip(l, r, t, 0.078, v, c, shade)
    f.flat(l, r, y, shade, v, c)
    f.flat(l, r, y + 0.016, y + 0.036, v + 0.009, striped ? darken(c, 0.77) : 0xcfaf82)
  }
  f.lip(a, e, shade + 0.003, v - 0.062, v, 0x3a3c39)
  for (const u of [a, e]) f.g.tri(f.p(u, t, 0.078), f.p(u, shade, 0.078), f.p(u, shade, v), 19, darken(m, 0.72))
  for (const u of [a + 0.062, e - 0.062]) {
    f.g.quad(
      f.p(u, t - 0.672, 0.06),
      f.p(u, t - 0.619, 0.06),
      f.p(u, shade + 0.014, v - 0.041),
      f.p(u, shade - 0.032, v - 0.041),
      19,
      ink,
    )
    f.side(u, t - 0.316, t, 0.052, 0.072, ink)
  }
}
function glassDoor(f, a, e, y, Y, v, m) {
  const height = Math.min(Y - y, 2.38)
  glass(f, a, e, y, Y, v, 3, 0x43484d)
  f.course(a, e, y, y + 0.156, v, v + 0.078, m)
  f.flat(a, e, y + 0.841, y + 0.938, v + 0.028, m)
  if (height < Y - y - 0.07) f.course(a, e, y + height - 0.073, y + height, v, v + 0.088, m, ink)
  for (const u of [a, e - 0.057]) f.rail(u, u + 0.057, y, Y, v, v + 0.072, m, ink)
  f.rail(e - 0.164, e - 0.125, y + 0.798, y + 1.401, v + 0.083, v + 0.118, 0xac9f87, 0x756f64)
  f.lip(e - 0.164, e - 0.125, y + 1.39, v, v + 0.11, 0xac9f87)
  f.lip(e - 0.164, e - 0.125, y + 0.811, v, v + 0.11, 0xac9f87)
  f.flat(a + 0.156, e - 0.158, y + 1.456, y + 1.662, v + 0.036, 0xd7c6a9)
  f.flat(a + 0.19, e - 0.19, y + 1.583, y + 1.607, v + 0.048, ink)
  f.flat(a + 0.22, e - 0.224, y + 1.521, y + 1.543, v + 0.048, ink)
}
function blade(f, x, y, m, code) {
  if (!code || f.dist < 4 || x > f.l - 0.54 || x < 0.3) return
  const front = 0.911
  f.block(x - 0.03, x + 0.03, y + 0.016, y + 0.066, 0, front + 0.028, ink, ink, ink)
  f.block(x - 0.022, x + 0.022, y - 0.335, y + 0.024, 0.191, front, m, m, m)
  if (code === 76) {
    for (const u of [x - 0.032, x + 0.032]) {
      f.side(u, y - 0.203, y - 0.111, 0.374, 0.721, 0x5ebd7c)
      f.side(u, y - 0.298, y - 0.018, 0.504, 0.591, 0x5ebd7c)
    }
  } else {
    for (const dir of [-1, 1]) {
      const u = x + dir * 0.03,
        v = 0.222,
        V = front - 0.021
      const l = dir < 0 ? v : V,
        r = dir < 0 ? V : v
      f.g.quad(
        f.p(u, y - 0.253, l),
        f.p(u, y - 0.253, r),
        f.p(u, y - 0.074, r),
        f.p(u, y - 0.074, l),
        code,
        0xffffff,
      )
    }
  }
}
function storefront(f, a, e, y, Y, code, sign, access, m, shade) {
  const s = f.s,
    x = (a + e) * 0.5,
    w = e - a
  const ground = clamp(f.ground(x) + 0.103, y + 0.093, Math.min(f.grade + 1.318, Y - 2.33))
  const l = a + Math.min(0.213, w * 0.065),
    r = e - (l - a)
  const height = Y - ground
  const t = Math.min(Y - 0.554, ground + 3.26),
    b = ground + (s.old ? 0.397 : 0.184),
    v = s.old ? -0.205 : -0.108
  if (t - ground < 1.81 || w < 1.526) {
    f.fill(a, e, y, Y)
    return
  }
  f.bay(a, e, y, Y, l, r, ground, t)
  f.ring(l, r, ground, t, 0.041, v, 0.061, m, ink)
  for (const u of [l - 0.104, r]) f.rail(u, u + 0.104, ground - 0.131, t + 0.095, 0.002, 0.107, m)
  let left = l + 0.047,
    right = r - 0.047
  const dw = Math.min(1.126, (right - left) * 0.428)
  if (access && dw > 0.734) {
    const doorLeft = s.seed < 0.5 ? left : right - dw
    const doorRight = doorLeft + dw
    glassDoor(f, doorLeft, doorRight, ground + 0.036, t - 0.043, v - 0.093, m)
    f.lip(doorLeft, doorRight, ground + 0.041, v - 0.101, 0.284, s.line)
    f.flat(doorLeft, doorRight, ground - 0.14, ground + 0.041, 0.284, 0x887f73)
    if (s.seed < 0.5) left = doorRight
    else right = doorLeft
  }
  f.flat(left, right, ground + 0.04, b, v, m)
  if (s.old) {
    const n = Math.max(1, Math.round((right - left) / 1.287))
    for (let j = 0; j < n; j++) {
      const L = lerp(left, right, j / n) + 0.078,
        R = lerp(left, right, (j + 1) / n) - 0.078
      if (R - L > 0.21) f.ring(L, R, ground + 0.102, b - 0.083, v + 0.016, v + 0.062, 0.04, m, darken(m, 0.71))
    }
  }
  shopGlass(f, left, right, b, t - 0.041, v, code)
  f.block(left - 0.032, right + 0.032, b - 0.059, b + 0.018, v, 0.076, m, m, ink)
  for (const u of [left - 0.047, right - 0.047]) f.rail(u, u + 0.093, ground + 0.036, t, v - 0.099, 0.047, m, ink)
  if (t - b > 1.774) f.course(left, right, t - 0.431, t - 0.368, v, -0.014, m, ink)
  if (right - left > 2.66) {
    const n = Math.ceil((right - left) / 2.413)
    for (let j = 1; j < n; j++) {
      const u = lerp(left, right, j / n)
      f.rail(u - 0.031, u + 0.031, b, t, v, v + 0.106, m, ink)
    }
  }
  const top = t + 0.438
  f.block(l - 0.118, r + 0.118, t - 0.031, top, 0.0, 0.115, m, m, ink)
  f.course(l - 0.142, r + 0.142, top - 0.021, top + 0.033, 0.037, 0.157, s.old ? s.sash : m, s.line)
  if (sign) {
    const width = Math.min((r - l) * 0.86, code === 91 ? 2.16 : code === 74 ? 1.098 : 1.691)
    const edge = s.old ? 0xba9b70 : 0x9e9d99
    f.block(x - width * 0.5 - 0.057, x + width * 0.5 + 0.057, t + 0.005, top - 0.013, 0.117, 0.148, edge, edge, ink)
    f.flat(x - width * 0.5 - 0.031, x + width * 0.5 + 0.031, t + 0.026, top - 0.036, 0.162, 0xffffff, code)
    if (s.old) {
      for (const u of [x - width * 0.5 - 0.05, x + width * 0.5 + 0.05])
        f.flat(u - 0.013, u + 0.013, t + 0.069, top - 0.068, 0.166, 0xf7cd85, -19)
    }
    if (code === 76 || (s.style === 5 && height > 3.32)) blade(f, r + 0.073, t, m, code)
  }
  if (s.old) {
    f.flat(l - 0.089, r + 0.09, t - 0.02, t + 0.009, 0.135, s.line)
    f.flat(l - 0.089, r + 0.09, top - 0.031, top - 0.011, 0.159, s.line)
  }
  if (shade && t - ground > 2.455 && f.dist > 3.6) awning(f, l - 0.073, r + 0.073, t + 0.008, s.awning)
}

// A grouped merchant occupies several display bays. One sign and one door
// belong to a shop, independent of how many windows its wall happens to fit.
export function shops(f, y, Y) {
  const s = f.s,
    members = f.stores.filter((q) => q.code === 1 || (q.code >= 72 && q.code !== 110)).sort((a, b) => a.u - b.u)
  const lobby = s.old && f.l > 9.86 && (s.seed > 0.31 || f.entry.length)
  let a = 0,
    e = f.l
  if (lobby) {
    const width = clamp(f.l * 0.177, 2.784, 3.763)
    if (f.entry.length ? f.entry[0].u < f.l * 0.5 : s.seed < 0.661) {
      entrance(f, 0, width, y, Y)
      a = width
    } else {
      entrance(f, e - width, e, y, Y)
      e -= width
    }
  }
  const count = clamp(Math.round((e - a) / (s.old ? 4.71 : 5.72)), 1, 21),
    width = (e - a) / count
  const group = clamp(members.length || Math.ceil((e - a) / 16), 1, count)
  const defaults = [0, 0, 0, 79, 83, 85, 0, 82, 0, 77, 0, 81, 75, 0, 118, 0, 74, 0, 132, 0]
  for (let j = 0; j < group; j++) {
    const start = Math.round((count * j) / group),
      end = Math.round((count * (j + 1)) / group)
    const fallback = s.use >= 72 ? s.use : s.old ? pick(f, defaults) : 0
    const code = members[j]?.code ?? fallback
    const sign = code >= 72 && code !== 109 && code !== 108 && code !== 92
    const colour = s.old ? pick(f, inktray) : s.iron
    const shade = s.old && f.R() < (sign ? 0.37 : 0.16)
    const door = members[j]
      ? clamp(Math.floor((members[j].u - a) / width), start, end - 1)
      : f.R() < 0.5
        ? start
        : end - 1
    for (let n = start; n < end; n++) {
      const x = a + n * width
      storefront(
        f,
        x,
        x + width,
        y,
        Y,
        code,
        sign && n === Math.floor((start + end - 1) * 0.5),
        n === door,
        colour,
        shade,
      )
    }
  }
  if (!lobby && f.l > 5) address(f, 0.214, Math.min(Y - 0.658, f.grade + 2.162), 0.142, 0.374)
}
