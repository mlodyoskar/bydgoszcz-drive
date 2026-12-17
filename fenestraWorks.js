import { clamp, lerp } from './util.js'
import { ink } from './fenestraForm.js'
import { garageDoor, entrance, address } from './fenestraEntries.js'
import { glass } from './fenestraWindows.js'

function panel(f, a, e, y, Y) {
  const s = f.s
  if (s.brick) {
    f.fill(a, e, y, Y)
    return
  }
  f.fill(a, e, y, Y, s.style % 3 === 0 ? 0xc6cbcf : s.wall, -37)
  if (!f.detail) return
  const interval = s.style % 2 ? 0.824 : 1.04
  if (s.style % 3 === 1) {
    for (let u = a + 0.39; u < e; u += 0.486) {
      f.flat(u - 0.009, u + 0.009, y, Y, 0.024, 0x909699)
      if (f.front) f.side(u + 0.012, y, Y, 0.006, 0.047, 0xe0e0de)
    }
  } else {
    for (let v = Math.ceil((y + 0.081) / interval) * interval; v < Y; v += interval) {
      f.flat(a, e, v - 0.013, v + 0.011, 0.024, 0x969da0)
    }
  }
}
function factoryWindow(f, a, e, y, Y) {
  const l = a + 0.227,
    r = e - 0.227
  if (!f.detail) {
    glass(f, l, r, y, Y, 0.078, 1, 0x576a75)
    return
  }
  const s = f.s
  f.ring(l, r, y, Y, 0, -0.116, 0.061, s.iron)
  glass(f, l + 0.06, r - 0.06, y + 0.06, Y - 0.06, -0.116, 1)
  f.fill(a, l, y, Y)
  f.fill(r, e, y, Y)
  const cnt = Math.max(2, Math.round((r - l) / 1.31))
  for (let i = 1; i < cnt; i++) {
    const u = lerp(l, r, i / cnt)
    f.rail(u - 0.028, u + 0.028, y, Y, -0.121, -0.061, s.frame, s.iron)
  }
  if (Y - y > 1.44) f.course(l, r, y + 0.659, y + 0.704, -0.111, -0.051, s.frame, ink)
  f.course(l - 0.044, r + 0.044, y - 0.041, y + 0.038, 0, 0.088, s.tint, ink)
}
export function works(f, y, h) {
  const { l, s, front } = f
  const service = s.shed
  if (service) {
    if (!front || (s.garage === false && (l < 2.71 || l > 16.5 || h < 2.02 || s.style === 5))) {
      f.fill(0, l, y, h)
      if (front && l > 3.7 && h > 1.67) {
        const c = l * 0.51
        f.flat(c - 0.671, c + 0.671, h - 0.941, h - 0.391, 0.031, s.iron)
        for (let i = 0; i < 4; i++)
          f.flat(c - 0.681, c + 0.681, h - 0.91 + i * 0.116, h - 0.86 + i * 0.116, 0.05, s.line)
      }
      return
    }
    const n = clamp(Math.round(l / 3.18), 1, 24)
    for (let j = 0; j < n; j++) garageDoor(f, (l * j) / n, (l * (j + 1)) / n, y, h)
    return
  }
  const count = clamp(Math.round(l / 6.335), 1, 44),
    w = l / count
  const gate = front && l > 4.72 && h > 2.993 && f.base < 0.1 && f.dist > 2.97
  const bay = clamp(Math.floor(count * s.seed), 0, count - 1)
  const observatory = h > 4.8 && l > 4.18
  const top = h - Math.min(0.872, h * 0.127)
  const eye = top - Math.min(h * 0.215, 2.38)
  const dock = gate && h > 4.11
  if (!f.detail) panel(f, 0, l, y, h)
  for (let j = 0; j < count; j++) {
    const a = j * w,
      e = a + w
    const door = gate && (j === bay || (count >= 4 && j % 3 === bay % 3))
    const clerestory = observatory && (!door || eye > 4.701)
    const sill = clerestory ? eye : h
    if (door) {
      const line = Math.min(sill, 4.717)
      if (j === bay && s.use === 112 && w < 4.96) entrance(f, a, e, y, line, null, true)
      else garageDoor(f, a + 0.113, e - 0.113, y, line, dock)
      f.fill(a, a + 0.113, y, line)
      f.fill(e - 0.113, e, y, line)
      if (line < sill) panel(f, a, e, line, sill)
      if (dock && sill > 4.49 && f.dist > 6)
        f.block(a + 0.083, e - 0.083, 4.423, 4.561, 0, 1.083, s.accent, s.iron, ink)
    } else if (f.detail) {
      if (gate && j === 0 && count > 1) {
        const r = a + Math.min(2.42, w * 0.59)
        entrance(f, a, r, y, sill, null, true)
        panel(f, r, e, y, sill)
        if (s.use === 112 || s.use === 115)
          f.flat(r + 0.06, Math.min(e, r + 1.822), 1.63, 2.041, 0.083, 0xffffff, s.use)
      } else panel(f, a, e, y, sill)
    }
    if (clerestory) {
      factoryWindow(f, a, e, eye, top)
      if (f.detail) panel(f, a, e, top, h)
    }
    if (f.detail && a > 0) f.rail(a - 0.056, a + 0.056, 0.026, h, 0, 0.087, s.iron, s.tint)
  }
  if (f.detail) {
    f.course(0, l, h - 0.28, h - 0.068, 0, 0.098, s.accent, ink)
    if (gate && s.number) address(f, 0.387, 1.94, 0.152, 0.39)
  }
}

export function church(f, y, h) {
  const s = f.s,
    l = f.l
  const cnt = clamp(Math.round(l / 5.33), 1, 17),
    w = l / cnt
  for (let j = 0; j < cnt; j++) {
    const a = j * w,
      e = a + w,
      x = (a + e) * 0.5
    const r = Math.min(w * 0.215, 1.147, h * 0.118)
    const lower = y + (h - y) * 0.289,
      t = h - r * 0.97 - 0.878
    if (t - lower < 0.76 || r < 0.37) {
      f.fill(a, e, y, h)
      continue
    }
    f.bay(a, e, y, h, x - r, x + r, lower, t + r)
    if (!f.detail) {
      glass(f, x - r, x + r, lower, t + r, 0.037, 4)
      continue
    }
    glass(f, x - r, x + r, lower, t + r, -0.326, 4)
    f.rail(x - 0.053, x + 0.053, lower, t + r, -0.316, -0.148, s.stone, s.lining)
    for (const u of [x - r, x + r]) f.side(u, lower, t, -0.329, 0.046, s.lining)
    f.lip(x - r, x + r, lower, -0.326, 0.083, s.line)
    for (const side of [-1, 1]) {
      const edge = x + r * side
      for (let i = 0; i < 6; i++) {
        const u = i / 6,
          U = (i + 1) / 6
        const Y = t + r * (1 - u * u),
          T = t + r * (1 - U * U)
        const p = lerp(x, edge, u),
          q = lerp(x, edge, U)
        f.g.quad(f.p(p, Y, 0.033), f.p(q, T, 0.033), f.p(q, t + r, 0.033), f.p(p, t + r, 0.033), 19, s.stone)
        f.g.quad(f.p(p, Y, 0.033), f.p(q, T, 0.033), f.p(q, T, -0.326), f.p(p, Y, -0.326), 19, s.lining)
        f.g.quad(f.p(p, Y, 0.047), f.p(q, T, 0.047), f.p(q, T + 0.139, 0.118), f.p(p, Y + 0.139, 0.118), 19, s.stone)
      }
    }
    if (j > 0) {
      f.block(a - 0.221, a + 0.221, 0.0, h * 0.796, 0, 0.347, s.stone)
      f.block(a - 0.307, a + 0.307, -0.163, lower, 0, 0.583, s.stone)
      f.course(a - 0.32, a + 0.32, lower - 0.087, lower + 0.071, 0.032, 0.653, s.line)
    }
  }
}
