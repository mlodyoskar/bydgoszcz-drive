import { lerp, contains } from './util.js'
import { windowUnit, balcony } from './fenestraWindows.js'

// Multi-family buildings use vertical structural bays. Real mapped entrances
// keep the stair core clear, and regularly spaced balcony stacks flank it.
export function stacks(f, layout, n) {
  const { s, l } = f,
    { cols, doors } = layout
  const set = new Set()
  if (!s.slab || s.publicHall || n < 2 || cols < 3 || l < 8.23) return set
  const estate = n >= 4 && l > 13
  const spacing = estate ? 3 + (s.style % 3 === 0 ? 1 : 0) : 3 + (s.style % 2)
  const phase = Math.floor(s.seed * spacing)
  if (!estate && s.style === 0) return set
  for (let j = phase; j < cols; j += spacing) {
    let col = j
    if (doors.has(col)) col = j > 0 && !doors.has(j - 1) ? j - 1 : j + 1
    if (col < cols && !doors.has(col) && !set.has(col - 1)) set.add(col)
  }
  if (!set.size && estate) set.add(doors.has(0) ? cols - 1 : 0)
  if (estate && cols >= 5 && set.size === 1) {
    const u = [...set][0],
      v = u > cols * 0.51 ? 0 : cols - 1
    if (!doors.has(v)) set.add(v)
  }
  return set
}
function radiator(f, u, y, v) {
  f.block(u - 0.336, u + 0.336, y, y + 0.444, v, v + 0.234, 0xbbbcb8)
  f.flat(u - 0.286, u + 0.049, y + 0.047, y + 0.381, v + 0.242, 0x777878)
  for (let i = 0; i < 5; i++)
    f.flat(u - 0.281, u + 0.041, y + 0.083 + i * 0.056, y + 0.099 + i * 0.056, v + 0.254, 0xa7a8a4)
  f.flat(u + 0.126, u + 0.283, y + 0.309, y + 0.367, v + 0.255, 0x334f76)
}

export function loggia(f, a, e, y, Y, i, j, m, k) {
  const s = f.s,
    x = (a + e) * 0.5,
    w = e - a
  const l = a + Math.min(0.301, w * 0.076),
    r = e - (l - a)
  const b = y + 0.061,
    t = Y - 0.145
  const depth = Math.min(0.91, w * 0.224)
  const back = -depth
  const u = f.p(x, 0, back)
  if (!contains(u[0], u[2], f.b[3])) return false
  f.bay(a, e, y, Y, l, r, b, t, m, k)
  f.lip(l, r, b, back, 0.074, s.line)
  f.lip(l, r, t, back, 0.027, s.sash)
  for (const x of [l, r]) f.side(x, b, t, back, 0.0, s.sash)
  const L = l + 0.218,
    R = r - 0.242,
    T = t - 0.324
  const oldX = f.x,
    oldZ = f.z
  f.x = oldX - f.uz * back
  f.z = oldZ + f.ux * back
  f.bay(l, r, b, t, L, R, b + 0.078, T, s.line, -37)
  windowUnit(f, L, R, b + 0.078, T, i, b, t, true, false, j)
  f.x = oldX
  f.z = oldZ
  const out = s.style === 8 ? 0.438 : 0.216
  balcony(f, x, y, r - l + 0.083, out, i)
  const panes = f.g.panes
  if (f.front && panes && f.R() < 0.174) {
    const prev = panes.base
    panes.base = f.g.base
    panes.quad(f.p(l, y + 0.937, 0.017), f.p(r, y + 0.937, 0.017), f.p(r, t, 0.017), f.p(l, t, 0.017), 19, 0x7d9196)
    panes.base = prev
    f.course(l, r, y + 0.927, y + 1.031, 0.0, 0.057, s.frame)
    for (let n = 0; n <= 4; n++) {
      const h = lerp(l, r, n * 0.25)
      f.rail(h - 0.027, h + 0.026, y + 0.977, t, -0.012, 0.063, s.frame, s.line)
    }
  } else if (f.front && i <= 5 && f.R() < 0.13) radiator(f, r - 0.454, t - 0.601, back)
  return true
}

export function panelJoints(f, layout, n, first, story) {
  const { s, h, l } = f
  if (!f.front || !s.slab || n < 2 || l < 5.42) return
  const { cols, width, doors } = layout
  if (s.publicHall) {
    for (let i = 1; i < n; i++) {
      const y = first + (i - 1) * story
      f.fill(0, l, y - 0.149, y + 0.321, s.accent, -37, 0.033)
      f.course(0, l, y - 0.184, y - 0.137, 0.0, 0.073, s.tint)
    }
    for (let j = 1; j < cols; j += 2) {
      const x = j * width
      f.rail(x - 0.112, x + 0.112, f.grade + 0.298, h - 0.16, 0, 0.115, s.sash, s.line)
    }
  } else {
    if (s.style === 2 || s.style === 5 || s.style === 8) {
      for (let j = 1; j < cols; j++) {
        const u = j * width
        f.flat(u - 0.012, u + 0.012, f.grade + 0.314, h - 0.162, 0.026, s.line)
      }
    }
    for (const j of doors) {
      const x = (j + 0.5) * width
      if (n < 3 || first - f.grade < 2.6) continue
      const c = s.style % 3 === 0 ? s.sash : s.accent
      f.rail(x - width * 0.43, x - width * 0.388, first - 0.119, h - 0.17, 0, 0.11, c, s.line)
      f.rail(x + width * 0.388, x + width * 0.43, first - 0.119, h - 0.17, 0, 0.11, c, s.line)
      if (n >= 5 && s.style % 2 === 0) {
        for (let i = 1; i < n; i++) {
          const y = first + (i - 1) * story
          f.fill(x - width * 0.405, x + width * 0.405, y - 0.14, y + 0.214, s.tint, -37, 0.082)
        }
      }
    }
  }
}
