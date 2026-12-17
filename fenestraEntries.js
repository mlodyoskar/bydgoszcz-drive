import { clamp, lerp } from './util.js'
import { ink, darken } from './fenestraForm.js'
import { glass } from './fenestraWindows.js'

// Small enamel door plates. Draw the address as a vector outline for
// arbitrary house numbers, without new texture tiles or browser fonts.
const numbers = {
  0: '021050626759190702',
  1: '123039 1959',
  2: '02105062630969',
  3: '011050626344 24646668591908',
  4: '5059 500666',
  5: '600004446668591908',
  6: '6050200207195967541405',
  7: '006029',
  8: '245463625010020314 145466685919080614',
  9: '1859686250100203145463',
  A: '09206069 1555',
  B: '0900506263440466684909',
  C: '6150100108195968',
  D: '09004062674909',
  E: '60000969 0454',
  F: '090060 0454',
  G: '61501001081959686545',
  H: '0009 6069 0464',
  I: '0060 3039 0969',
  J: '006068590907',
  K: '0009 600469',
  L: '000969',
  M: '0900346069',
  N: '09006960',
  O: '021050626759190702',
  P: '09005062645404',
  R: '09005062645404 3469',
  S: '615010010314546668591908',
  T: '0060 3039',
  U: '000819596860',
  V: '003960',
  W: '0019345960',
  X: '0069 0960',
  Y: '003460 3439',
  Z: '00600969',
}
function write(f, text, x, y, v, h, m) {
  const step = h / 9,
    thickness = h * 0.093
  let start = x - step * (text.length * 8.6 - 2.6) * 0.5
  for (const c of text) {
    const paths = numbers[c]
    if (!paths) return
    for (const path of paths.split(' '))
      for (let i = 2; i < path.length; i += 2) {
        const u = start + +path[i - 2] * step,
          t = y + h - path[i - 1] * step
        const U = start + +path[i] * step,
          T = y + h - path[i + 1] * step
        const l = Math.hypot(U - u, T - t)
        if (l < 0.00001) continue
        const dx = ((U - u) * thickness) / l,
          dy = ((T - t) * thickness) / l
        f.g.quad(
          f.p(u - dy - dx * 0.5, t + dx - dy * 0.5, v),
          f.p(U - dy + dx * 0.5, T + dx + dy * 0.5, v),
          f.p(U + dy + dx * 0.5, T - dx + dy * 0.5, v),
          f.p(u + dy - dx * 0.5, t - dx - dy * 0.5, v),
          19,
          m,
        )
      }
    start += step * 8.6
  }
}

export function address(f, x, y, v = 0.102, w = 0.46) {
  const n = f.s.number
  if (!n || !f.detail || x < w * 0.5 || x > f.l - w * 0.5 || y + 0.42 > f.h) return
  const name = f.d.legend?.get(f.road?.name),
    t = String(n)
  const h = Math.min(0.181, ((w - 0.066) / t.length) * 1.03)
  const old = f.s.old,
    m = old ? 0xf8f2e7 : 0xf9faf8,
    blue = old ? 0x29354a : 0x173b6d
  f.block(x - 0.5 * w, x + 0.5 * w, y, y + 0.302, 0, v, old ? 0xd4cdc1 : blue)
  f.flat(x - w * 0.5 + 0.016, x + w * 0.5 - 0.016, y + 0.016, y + 0.289, v + 0.008, m)
  if (name) f.flat(x - w * 0.5 + 0.023, x + w * 0.5 - 0.023, y + 0.214, y + 0.285, v + 0.014, 0xffffff, name)
  write(f, t, x, y + 0.027 + (0.18 - h) * 0.5, v + 0.024, h, blue)
  f.flat(x - w * 0.5 + 0.026, x + w * 0.5 - 0.026, y + 0.014, y + 0.032, v + 0.018, old ? 0xaa6843 : 0x972737)
}

function bell(f, a, y, v) {
  f.block(a - 0.054, a + 0.054, y, y + 0.208, v, v + 0.031, 0x535553)
  f.flat(a - 0.042, a + 0.042, y + 0.128, y + 0.197, v + 0.035, 0x1e2224)
  f.flat(a - 0.026, a + 0.026, y + 0.03, y + 0.087, v + 0.04, 0xc0b29f)
  f.flat(a - 0.032, a + 0.032, y + 0.104, y + 0.12, v + 0.04, 0xaaa998, -19)
}
function handle(f, x, y, v, col) {
  f.block(x - 0.023, x + 0.023, y, y + 0.31, v + 0.041, v + 0.078, col)
  f.lip(x - 0.026, x + 0.026, y + 0.023, v, v + 0.062, col)
  f.lip(x - 0.026, x + 0.026, y + 0.294, v, v + 0.062, col)
}

function woodLeaf(f, a, e, y, Y, v, door, reverse = false) {
  const l = a + 0.072,
    r = e - 0.072,
    h = Y - y,
    t = y + h * 0.34,
    c = darken(door, 0.66)
  f.fill(a, e, y, Y, 0xd8bea4, -33, v)
  for (const [b, u] of [
    [y + 0.133, t - 0.047],
    [t + 0.053, Y - 0.111],
  ]) {
    f.ring(l, r, b, u, v + 0.028, v + 0.057, 0.058, 0x925c3e, c)
    f.fill(l + 0.057, r - 0.057, b + 0.057, u - 0.057, 0xf9dac2, -33, v + 0.033)
    if (u - b > 0.75) {
      f.ring(l + 0.093, r - 0.093, b + 0.108, u - 0.108, v + 0.038, v + 0.06, 0.026, c, 0xac6e41)
      f.lip(l + 0.087, r - 0.087, b + 0.081, v + 0.037, v + 0.077, 0xb78050, b + 0.133)
    }
  }
  const x = reverse ? a + 0.119 : e - 0.119
  f.flat(x - 0.048, x + 0.048, y + 0.901, y + 1.184, v + 0.072, 0x514636)
  handle(f, x, y + 0.96, v + 0.076, 0xb19a71)
}

function fanlight(f, a, e, y, Y, v, m) {
  const s = f.s,
    c = (a + e) * 0.5,
    r = (e - a) * 0.5
  const a0 = f.p(c, y, v)
  for (let i = 0; i < 10; i++) {
    const p = (Math.PI * i) / 10,
      q = p + Math.PI / 10,
      sg = i % 2 ? s.sash : s.line
    const p1 = c + Math.cos(p) * r,
      y1 = y + Math.sin(p) * (Y - y)
    const p2 = c + Math.cos(q) * r,
      y2 = y + Math.sin(q) * (Y - y)
    const v1 = f.p(p1, y1, v),
      v2 = f.p(p2, y2, v),
      j = f.p(p1, y1, 0.065),
      k = f.p(p2, y2, 0.065)
    f.g.tri(a0, v1, v2, -21, 0x839090)
    f.g.quad(v1, v2, k, j, 19, s.lining)
    const top = f.p(p1, Y + 0.044, 0.013),
      end = f.p(p2, Y + 0.044, 0.013)
    f.g.quad(f.p(p1, y1, 0.013), f.p(p2, y2, 0.013), end, top, 19, s.stone)
    const a1 = f.p(p1 + Math.cos(p) * 0.143, y1 + Math.sin(p) * 0.146, 0.146)
    const a2 = f.p(p2 + Math.cos(q) * 0.143, y2 + Math.sin(q) * 0.146, 0.146)
    f.g.quad(j, k, a2, a1, 19, sg)
    if (i % 2 === 1) {
      f.g.quad(
        f.p(c - 0.022, y, v + 0.034),
        f.p(c + 0.022, y, v + 0.034),
        f.p(p1 + 0.022, y1, v + 0.034),
        f.p(p1 - 0.022, y1, v + 0.034),
        19,
        m,
      )
    }
  }
  f.g.quad(
    f.p(c - 0.084, Y - 0.038, 0.17),
    f.p(c + 0.084, Y - 0.038, 0.17),
    f.p(c + 0.142, Y + 0.181, 0.194),
    f.p(c - 0.142, Y + 0.181, 0.194),
    19,
    s.sash,
  )
}

export function entrance(f, a, e, y, Y, u = null, service = false, trim = null) {
  const s = f.s,
    w = e - a,
    x = u == null ? (a + e) * 0.5 : u
  const old = s.old && !service
  const door = s.door,
    cap = old ? Math.min(f.grade + 3.33, Y - 0.29) : Math.min(f.grade + 2.68, Y - 0.174)
  const home = s.home || service
  const dw = Math.min(w - (old ? 0.71 : 0.55), old ? 1.98 : home ? 1.165 : 1.75)
  let l = clamp(x - dw * 0.5, a + 0.205, e - dw - 0.205),
    r = l + dw
  const ground = clamp(f.ground(x) + 0.093, y + 0.085, Math.min(f.grade + 1.23, cap - 1.86))
  const h = cap - ground,
    v = old ? -0.344 : home ? -0.176 : -0.291
  if (dw < 0.785 || h < 1.6 || cap - f.ground(x) < 1.645) {
    f.fill(a, e, y, Y)
    return
  }
  const fan = old && h > 2.66
  const top = fan ? cap - Math.min(0.67, h * 0.2) : cap
  f.bay(a, e, y, Y, l, r, ground, cap, trim?.[0], trim?.[1])
  const base = f.grade + (old ? 0.44 : s.publicHall ? 0.566 : s.home ? 0.301 : 0.37)
  f.fill(a, l, y, base, s.patina, 53, 0.025)
  f.fill(r, e, y, base, s.patina, 53, 0.025)
  if (old) {
    f.course(a, l, base - 0.067, base + 0.009, 0, 0.097, s.line)
    f.course(r, e, base - 0.067, base + 0.009, 0, 0.097, s.line)
  }
  for (const x of [l, r]) f.side(x, ground, top, v, 0.016, s.lining)
  if (fan) {
    fanlight(f, l, r, top, cap, v, door)
    f.course(l - 0.062, r + 0.062, top - 0.071, top - 0.008, v - 0.027, v + 0.131, 0x8c5a3c, ink)
  } else f.lip(l, r, top, v, 0, s.lining)
  f.lip(l, r, ground, v, 0.208, s.line)
  for (const u of [l, r - 0.068]) f.rail(u, u + 0.068, ground, top, v - 0.018, v + 0.075, door, s.stile)
  f.course(l, r, top - 0.074, top, v - 0.015, v + 0.081, door, s.stile)
  if (old) {
    if (dw > 1.41) {
      woodLeaf(f, l + 0.058, (l + r) * 0.5 - 0.011, ground, top - 0.069, v, door)
      woodLeaf(f, (l + r) * 0.5 + 0.011, r - 0.058, ground, top - 0.069, v, door, true)
      f.rail((l + r) * 0.5 - 0.025, (l + r) * 0.5 + 0.025, ground, top - 0.066, v, v + 0.08, door)
    } else woodLeaf(f, l + 0.052, r - 0.052, ground, top - 0.069, v, door)
    for (const x of [l - 0.128, r]) {
      f.rail(x, x + 0.128, ground - 0.087, top, 0, 0.132, s.sash, s.line)
      f.block(x - 0.025, x + 0.155, top - 0.115, top + 0.018, 0.023, 0.174, s.sash)
      f.block(x - 0.034, x + 0.159, ground - 0.11, ground + 0.272, 0.011, 0.158, s.line)
    }
    if (!fan) f.block(l - 0.16, r + 0.16, top - 0.022, top + 0.157, 0, 0.173, s.sash)
  } else if (home && s.style !== 4) {
    f.fill(l + 0.04, r - 0.04, ground, top - 0.06, 0xf5ebdf, -33, v)
    f.flat(l + 0.057, r - 0.057, ground + 0.021, top - 0.072, v + 0.01, door)
    const offset = l + 0.182
    glass(f, offset, offset + 0.213, ground + 0.345, top - 0.233, v + 0.027, 3)
    for (let i = 0; i < 3; i++)
      f.flat(l + 0.057, r - 0.057, ground + 0.49 + i * 0.422, ground + 0.508 + i * 0.422, v + 0.042, s.stile)
    handle(f, r - 0.196, ground + 0.91, v + 0.019, 0x9b988e)
  } else {
    glass(f, l + 0.045, r - 0.045, ground, top - 0.056, v, 3, 0x42545a)
    const mid = l + Math.min(0.955, dw * 0.58)
    f.rail(mid - 0.048, mid + 0.048, ground, top - 0.042, v, v + 0.074, door)
    f.course(l, r, ground + 0.006, ground + 0.182, v, v + 0.065, door)
    f.flat(l, r, ground + 0.915, ground + 0.994, v + 0.059, door)
    handle(f, mid - 0.095, ground + 0.947, v + 0.057, 0xc9c7bc)
    if (dw > 1.45) handle(f, mid + 0.099, ground + 0.947, v + 0.057, 0xc9c7bc)
  }
  f.block(l - 0.19, r + 0.19, ground - 0.252, ground, v, 0.365, 0xa8a197, 0xc2bcb1)
  if (!old && !service && f.dist > 2.6 && top - ground > 2.1) {
    const roof = top + 0.036
    f.block(l - 0.322, r + 0.322, roof, roof + 0.081, 0.0, 0.842, s.tint, s.tint, 0x646a67)
    f.flat(l - 0.33, r + 0.33, roof + 0.034, roof + 0.078, 0.857, 0xc3c8c8)
    for (const x of [l - 0.181, r + 0.181]) {
      f.g.quad(
        f.p(x, roof - 0.312, 0.0),
        f.p(x, roof - 0.265, 0),
        f.p(x, roof + 0.012, 0.657),
        f.p(x, roof - 0.036, 0.657),
        19,
        ink,
      )
    }
    f.lip(x - 0.196, x + 0.196, roof - 0.012, 0.153, 0.279, 0xf3ebdf)
  }
  let right = e - r > l - a
  const room = right ? e - r : l - a,
    u0 = right ? r : l,
    d = right ? 1 : -1
  if (room > 0.266) {
    const inter = u0 + d * (old ? 0.245 : 0.162)
    bell(f, inter, ground + 1.227, 0.016)
    if (!service && room > 0.425)
      address(f, u0 + d * Math.min(0.463, room * 0.594), ground + 1.91, 0.132, Math.min(0.458, room * 0.687))
  }
  const badge = f.s.use
  if (
    !service &&
    [2, 72, 86, 87, 91, 92, 101, 102, 103, 108, 109, 110, 116].includes(badge) &&
    badge >= 72 &&
    room > 1.147
  ) {
    f.flat(
      u0 + d * 0.167 + (d < 0 ? -1.026 : 0),
      u0 + d * 0.167 + (d > 0 ? 1.026 : 0),
      ground + 1.534,
      ground + 1.785,
      0.073,
      0xffffff,
      badge,
    )
  }
}

export function garageDoor(f, a, e, y, Y, large = false) {
  const s = f.s,
    x = (a + e) * 0.5,
    w = e - a
  const l = a + Math.min(0.36, w * 0.101),
    r = e - (l - a)
  const ground = clamp(f.ground(x) + 0.018, y + 0.073, Math.min(f.grade + 0.899, Y - 1.65)),
    top = Math.min(Y - 0.133, ground + (large ? 4.38 : 2.426))
  const v = large ? -0.255 : -0.152
  if (top - ground < 1.48 || r - l < 1.013) {
    f.fill(a, e, y, Y)
    return
  }
  f.bay(a, e, y, Y, l, r, ground, top)
  f.ring(l, r, ground, top, 0, v, 0.048, s.iron, ink)
  const door = s.shed ? [0x959a98, 0x664638, 0x5c6366, 0x7d7a6d, 0xc1beb6, 0x7b8b8b][Math.floor(f.R() * 6)] : s.tint
  f.fill(l + 0.045, r - 0.045, ground + 0.038, top - 0.04, large ? 0xf9f6f1 : door, large ? 53 : -37, v)
  const steel = large ? 0x606873 : darken(door, 0.7)
  const cnt = Math.max(4, Math.round((top - ground) / 0.38))
  for (let i = 1; i < cnt; i++) {
    const t = lerp(ground, top, i / cnt)
    f.flat(l + 0.051, r - 0.051, t - 0.011, t + 0.012, v + 0.021, steel)
  }
  if (!large) {
    if (s.shed || s.style === 5) f.flat(x - 0.023, x + 0.023, ground + 0.051, top - 0.045, v + 0.032, ink)
    f.flat(x - 0.169, x + 0.169, ground + 0.773, ground + 0.813, v + 0.036, ink)
  } else {
    for (const u of [l - 0.085, r - 0.036]) {
      f.block(u, u + 0.136, ground - 0.03, top, 0, 0.114, 0x202327)
      for (let j = 0; j < 3; j++)
        f.flat(u, u + 0.136, ground + 0.226 + 0.35 * j, ground + 0.365 + 0.35 * j, 0.124, 0xe8a02a)
    }
    if (top - ground > 2.32)
      for (let j = 0; j < 3; j++) {
        const u = lerp(l + 0.48, r - 0.48, j * 0.5)
        f.flat(u - 0.319, u + 0.319, ground + 1.692, ground + 2.041, v + 0.021, ink)
        glass(f, u - 0.287, u + 0.287, ground + 1.728, ground + 2.006, v + 0.037, 1)
      }
  }
}
