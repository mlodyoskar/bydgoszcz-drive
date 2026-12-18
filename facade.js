import { portCorner } from './portCorner.js'
import { portFront, portVerge } from './portFront.js'
import { marketWall, fronts } from './rowhouses.js'
import { clamp } from './util.js'
import { theme, Front, ink, darken } from './fenestraForm.js'
import { windowUnit, balcony } from './fenestraWindows.js'
import { entrance, garageDoor } from './fenestraEntries.js'
import { shops } from './fenestraShop.js'
import { stacks, loggia, panelJoints } from './fenestraBlocks.js'
import { infill, fittings, houseLine } from './fenestraHouses.js'
import { border } from './fenestraRelief.js'
import { works, church } from './fenestraWorks.js'

export { theme }

function foundation(f, shade) {
  const { s, l, g } = f
  const a = f.ground(0, 0),
    b = f.ground(l, 0),
    c = f.ground(l * 0.5, 0)
  const low = Math.min(a, b, c)
  // A measured datum often belongs to a lower courtyard or cellar on sloping
  // ground. Keep the eave fixed and establish each frontage from its pavement.
  f.grade = clamp(0.24 * (a + b) + 0.52 * c, -2.83, Math.max(0, f.h - 1.9))
  const floor = Math.min(-0.21, low - 0.39)
  f.fill(0, l, Math.min(floor - 0.102, low - 1.6), floor + 0.013, s.patina, 53, -0.022)
  if (f.detail && !f.blocked && l > 1.3 && !g.drape && Math.abs(f.ground(l * 0.5, 0)) < 2.8) {
    shade.quad(
      f.p(0, 0.039, -0.71),
      f.p(l, 0.039, -0.71),
      f.p(l, 0.039, 1.43),
      f.p(0, 0.039, 1.43),
      19,
      0xe1e1e1,
      0.49,
      0.51,
      0.31,
      0.255,
    )
  }
  return floor
}

function pipe(f, u) {
  const { s, h, g } = f
  const o = s.old ? 0.181 : 0.123,
    pt = f.p(u, 0, o),
    x = pt[0],
    z = pt[2]
  const col = s.old && s.style === 5 ? 0x68564a : s.tint
  const grade = f.ground(u)
  g.pole(x, z, grade + 0.146, h - 0.071, 0.062, 0.054, col, 6)
  const lower = f.p(u, grade + 0.041, o + 0.115)
  g.bar(f.p(u, grade + 0.231, o), lower, 0.057, col, 5)
  for (let y = grade + 0.47; y < h - 0.25; y += 3.067) g.pole(x, z, y, y + 0.069, 0.077, 0.074, ink, 5)
}
function cornice(f, bottom, count, story) {
  const { s, l, h } = f
  if (l < 1.38 || h < 1.566 || !f.detail || f.blocked) return
  if (s.old) {
    f.course(0, l, h - 0.145, h + 0.013, 0, 0.261, s.sash)
    f.lip(0, l, h - 0.258, 0.084, 0.219, s.line, h - 0.144)
    f.course(0, l, h - 0.305, h - 0.246, 0, 0.121, s.sash)
    if (f.front && s.style % 3 === 2 && l > 5 && l < 45) {
      for (let a = 0.214; a < l - 0.168; a += 0.376)
        f.rail(a, a + 0.134, h - 0.407, h - 0.267, 0.01, 0.078, s.line, s.shade)
    }
    if (f.front && l > 3.64) {
      for (let i = 1; i < count; i++) {
        const y = bottom + (i - 1) * story
        if (i === 1 || s.style % 3 === 0) {
          f.course(0, l, y - 0.058, y + 0.041, 0, i === 1 ? 0.217 : 0.113, s.sash)
          if (i === 1) f.course(0, l, y - 0.218, y - 0.151, 0, 0.105, s.line)
        } else f.course(0, l, y - 0.033, y + 0.028, 0, 0.067, s.line)
      }
      for (const u of [0, l - 0.241]) {
        f.rail(u, u + 0.241, f.grade + 0.042, h - 0.195, 0, 0.068, s.sash, s.line)
        if (!f.base)
          for (let y = f.grade + 0.267; y < bottom - 0.24; y += 0.41) {
            f.rail(u - 0.016, u + 0.267, y, y + 0.291, 0.04, 0.113, s.sash, s.line)
          }
      }
    }
  } else {
    const roof = s.slab || s.office ? 0.224 : 0.132
    f.course(0, l, h - roof, h + 0.014, 0, s.home ? 0.214 : 0.121, s.tint, ink)
    if (s.slab || s.office) f.flat(0, l, h - 0.058, h - 0.017, 0.147, s.line)
    if (s.slab && s.style % 2 === 0 && f.front) {
      for (let i = 1; i < count; i++) {
        const y = bottom + (i - 1) * story
        f.course(0, l, y - 0.047, y + 0.071, 0, 0.071, s.sash, s.line)
      }
    }
  }
  if (!f.base && f.front && l > 4.18 && !s.glass && !s.shed) {
    pipe(f, s.old ? 0.162 : 0.134)
    if (l > 22.1) pipe(f, l - 0.153)
  }
}

function party(f, y, h) {
  const { s, l } = f
  f.fill(0, l, y, h)
  if (f.detail && l > 3.91 && h - y > 2.66) {
    f.fill(0, l, y, Math.min(h, 0.506), s.patina, 53, 0.025)
    if (s.old || s.slab || s.plant) f.course(0, l, h - 0.136, h + 0.011, 0, 0.137, s.tint, ink)
    if (f.front && !f.base && l > 4.9) pipe(f, 0.143)
  }
}

function floors(f) {
  const { s, b, h, base, grade } = f
  const usable = h - grade
  let n = Math.max(1, (b[2] || 1) - (base > 0 ? 1 : 0))
  if (usable / n < 2.34 || usable / n > (s.old ? 4.6 : 4.15))
    n = Math.max(1, Math.round(usable / (s.old ? 3.723 : s.office ? 3.62 : 3.083)))
  if ((s.retail && h < 6.11) || usable < 4.53) n = 1
  const single = n === 1
  const first =
    grade +
    (single
      ? usable
      : base > 0
        ? usable / n
        : clamp(
            (usable / n) * (s.old || s.shop || s.office ? 1.12 : 1.021),
            Math.min(2.84, usable * 0.51),
            Math.min(4.41, usable * 0.534),
          ))
  return { n, first, story: single ? usable : (h - first) / (n - 1) }
}
function plan(f, n, first) {
  const { s, l, front } = f
  const prime = front && (f.facing > 0.573 || f.entry.length || f.dist < 14.5)
  const row = prime && f.road && f.road.cl !== 5
  const busy = row && (f.road.cl < 4 || f.road.cl === 7)
  const actual = f.stores.some(
    (q) => q.code === 1 || (q.code >= 72 && q.code < 90) || (q.code >= 114 && q.code < 121),
  )
  const retail =
    prime &&
    !f.base &&
    first - f.grade > 2.641 &&
    l > 3.137 &&
    !s.publicHall &&
    (s.shop || actual || (s.old && row && f.R() < (busy ? 0.693 : 0.311)))
  const office = s.office && s.glass
  const module = s.old
    ? [3.05, 3.54, 3.328, 2.978, 3.223, 3.419, 3.382, 3.138, 3.221][s.style]
    : office
      ? 2.667
      : s.office
        ? 3.531
        : s.home
          ? 4.159
          : s.publicHall
            ? 3.523
            : 3.933
  const cols = clamp(Math.round(l / module), 1, 68),
    width = l / cols
  const doors = new Set(),
    garage = new Set()
  if (prime && !f.base && !retail && l > 2.556) {
    for (const q of f.entry) {
      const j = clamp(Math.floor(q.u / width), 0, cols - 1)
      if (q.code === -2 && width > 2.663) garage.add(j)
      else doors.add(j)
    }
    if (!doors.size && f.facing > 0.584 && (!s.home || l > 4.76)) {
      const index = clamp(Math.floor((cols > 4 ? 0.205 + 0.59 * s.seed : s.seed) * cols), 0, cols - 1)
      if (f.dist < 21.4 || s.office || s.slab || s.old || s.number) doors.add(index)
    }
    if (s.slab && !s.publicHall && l > 31 && doors.size === 1) {
      const j = [...doors][0]
      for (let u = j - 5; u >= 0; u -= 5) doors.add(u)
      for (let u = j + 5; u < cols; u += 5) doors.add(u)
    }
    if (s.home && cols > 2 && width > 3.104 && s.style % 3 === 1) {
      const j = doors.has(0) ? cols - 1 : 0
      if (!doors.has(j)) garage.add(j)
    }
  }
  return { cols, width, doors, garage, retail, prime }
}

function plinth(f, a, e, y, h) {
  const s = f.s
  const height = Math.min(h - 0.126, f.grade + (s.old ? 0.44 : s.publicHall ? 0.566 : s.home ? 0.301 : 0.37))
  if (height < y + 0.018) return
  f.fill(a, e, y, height, s.patina, 53, 0.027)
  if (s.old && f.front) f.course(a, e, height - 0.054, height + 0.021, 0.009, 0.113, s.line)
}
function streetBay(f, y, Y, a, e, x, i, j, layout, n) {
  const { s, front } = f,
    { cols, width: w, doors } = layout
  const first = i === 0 && !f.base
  const ground = first && front ? f.ground(x) : 0
  const height = Y - (first ? f.grade : y),
    level = first ? clamp(0.64 * (ground - f.grade), -0.261, 0.442) : 0
  const stair = s.slab && doors.has(j) && n >= 3 && !s.publicHall
  const oldBal =
    s.old &&
    front &&
    i > 0 &&
    i <= (s.style % 3 === 0 ? 2 : 1) &&
    s.seed > 0.353 &&
    cols >= 3 &&
    (j === Math.floor((cols - 1) * 0.5) || (cols >= 7 && j === cols - 2 && s.style % 2 === 0))
  const modernBal = i > 0 && layout.stacks.has(j)
  const privateBal =
    s.home && front && (s.style === 3 || s.style === 4 || s.style === 8) && i === 1 && doors.has(j) && w > 2.91
  const outdoor = (oldBal || modernBal || privateBal) && y > 2.277 && f.dist > 3.24 && w > 2.316
  const accent = s.slab && !s.publicHall && (stair || (s.style > 0 && (j + Math.floor(s.seed * 3)) % 5 === 1))
  let m = accent ? s.accent : s.wall,
    k = accent ? -37 : s.blank
  if (s.home && f.detail) [m, k] = infill(f, layout, j, i, m, k)
  let win = s.old
    ? Math.min(w * 0.539, 1.408 + (s.style % 3) * 0.131)
    : s.glass
      ? w - 0.157
      : s.office
        ? Math.min(w * 0.803, 3.155)
        : s.home
          ? Math.min(w * (s.style % 2 ? 0.525 : 0.615), 2.217)
          : s.publicHall
            ? Math.min(w * 0.77, 2.791)
            : Math.min(w * 0.642, 2.381)
  if (outdoor) win = Math.min(w * 0.725, win + 0.243)
  if (stair) win = Math.min(w * 0.522, 1.556)
  const Y0 = first ? f.grade : y
  const sill = s.old
    ? outdoor
      ? 0.049
      : 0.227
    : s.glass
      ? 0.123
      : stair
        ? 0.131
        : s.home
          ? 0.292
          : s.office
            ? 0.248
            : 0.294
  const lintel = s.old ? 0.797 : s.glass ? 0.889 : stair ? 0.872 : s.home ? 0.812 : s.slab ? 0.799 : 0.827
  const b = Y0 + (outdoor ? 0.107 : Math.max(0.187, height * sill + level)),
    t = Y0 + height * lintel
  const a0 = x - win * 0.5,
    e0 = x + win * 0.5
  if (t - b < 0.431 || win < 0.633) {
    f.fill(a, e, y, Y, m, k)
    return
  }
  if (f.detail) {
    if (
      outdoor &&
      modernBal &&
      n >= 4 &&
      (s.style === 0 || s.style === 3 || s.style === 4 || s.style === 8) &&
      loggia(f, a, e, y, Y, i, j, m, k)
    )
      return
    f.bay(a, e, y, Y, a0, e0, b, t, m, k)
    if (first) plinth(f, a, e, y, b)
    if (s.glass) {
      f.fill(a, e, y, b, s.tint, -37, 0.062)
      f.fill(a, e, t, Y, s.tint, -37, 0.062)
      f.rail(a, a + 0.104, y, Y, 0, 0.158, s.iron, s.tint)
      if (j === cols - 1) f.rail(e - 0.092, e, y, Y, 0, 0.121, s.iron, s.tint)
    } else if (s.old && front && first && height > 2.773) {
      for (let t0 = f.grade + 0.631; t0 < Y - 0.22; t0 += 0.482) {
        const c = darken(s.wall, 0.737)
        if (t0 < b - 0.032 || t0 > t + 0.041) f.flat(a, e, t0, t0 + 0.023, 0.016, c)
        else {
          f.flat(a, a0 - 0.121, t0, t0 + 0.023, 0.016, c)
          f.flat(e0 + 0.121, e, t0, t0 + 0.023, 0.016, c)
        }
      }
    }
  }
  windowUnit(f, a0, e0, b, t, i, Y0, Y, outdoor, stair, j)
  if (s.home && f.detail) fittings(f, a0, e0, b, t, i, outdoor)
  if (outdoor) {
    const wid = Math.min(w * 0.932, win + (s.old ? 0.584 : 0.882))
    balcony(f, x, y, wid, s.old ? 0.89 : s.home ? 1.157 : 1.265, i)
  }
}

// One geometry recipe serves the surveyed solids and estimated footprints.
// The intermediate LOD retains the same cadence of openings and balconies,
// while the near batch cuts the wall and constructs reveals and joinery.
export function wall(g, shade, d, b, skin, x, z, X, Z, h, detail, _entranceHint = false, blank = false) {
  if (b.index >= 1874 && b.index <= 46744 && fronts.has(b.index) && marketWall(g, d, b, x, z, X, Z, h, detail))
    return
  const l = Math.hypot(X - x, Z - z)
  if (l < 0.065 || h < 0.02) return
  const f = new Front(g, d, b, skin, x, z, X, Z, l, h, detail)
  const small = blank || l < (skin.church ? 3.386 : skin.old ? 1.901 : 1.857) || h - f.base < 1.853
  if (!small && (detail || skin.old)) f.survey()
  const start = f.base || foundation(f, shade)
  if (b.index === 2562 && portCorner(f,start)) return
  if (small || f.blocked || h - start < 1.953) {
    party(f, start, h)
    return
  }
  if (skin.shed || skin.plant) {
    works(f, start, h)
    cornice(f, h, 1, h)
    return
  }
  if (skin.church) {
    church(f, start, h)
    cornice(f, h, 1, h)
    return
  }
  const { n, first, story } = floors(f)
  const layout = plan(f, n, first)
  // These two south-facing gables sit beside the sector boundary. The
  // bridge sees them at close range even in the middle-distance batch.
  if ((b.index === 2561 || b.index === 2565) && X - x > 15 && Z - z > 5) {
    portVerge(f)
    if (!detail) return portFront(f, start, n, first, story, layout)
  }
  layout.stacks = stacks(f, layout, n)
  const { cols, width, doors, garage, retail } = layout
  if (!detail) f.fill(0, l, start, h)
  if (retail) shops(f, start, first)
  for (let i = retail ? 1 : 0; i < n; i++) {
    const lower = i === 0 ? start : first + (i - 1) * story,
      upper = i === 0 ? first : first + i * story
    for (let j = 0; j < cols; j++) {
      const a = j * width,
        e = a + width,
        mid = (a + e) * 0.5
      if (i === 0 && garage.has(j)) {
        garageDoor(f, a, e, lower, upper)
        continue
      }
      if (i === 0 && doors.has(j)) {
        const pin = f.entry.find((p) => p.u >= a && p.u < e && p.code !== -2)
        const trim = skin.home ? infill(f, layout, j, 0, skin.wall, skin.blank) : null
        entrance(f, a, e, lower, upper, pin?.u, pin?.code === -3, trim)
        continue
      }
      streetBay(f, lower, upper, a, e, mid, i, j, layout, n)
    }
  }
  cornice(f, first, n, story)
  if (detail) {
    border(f, layout, n, first, story)
    panelJoints(f, layout, n, first, story)
    houseLine(f, layout, n, first)
  }
}
