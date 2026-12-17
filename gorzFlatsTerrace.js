import { stepped } from './gorzFlatsTerraceData.js'
import { ApartmentFront } from './gorzFlatsMaterial.js'
import { face } from './shell.js'
import { contains, near } from './util.js'
import { bush } from './wood.js'
import { aperture } from './gorzFlatsOpening.js'
import { balcony } from './gorzFlatsBalcony.js'

const iron = 0x424850
function unpack(q, b) {
  return q.map((v, j) => v * 0.01 + b[3][j % 2])
}
function slab(g, p, y, k, m) {
  const loop = []
  for (let i = 0; i < p.length; i += 2) loop.push([p[i], y, p[i + 1]])
  face(g, [loop], k, m, 3.8)
}
function guard(f, y, nest) {
  const glass = f.g.panes,
    base = glass?.base
  if (glass) glass.base = f.g.base
  const n = Math.max(1, Math.round(f.l / 1.44)),
    w = f.l / n
  const t = y + 1.084
  f.course(0, f.l, y - 0.118, y + 0.111, -0.184, 0.069, 0xefeee9)
  f.course(0, f.l, t - 0.048, t, -0.112, -0.039, iron)
  if (f.detail) {
    f.flat(0, f.l, y + 0.205, y + 0.239, -0.063, iron)
    for (let j = 0; j <= n; j++) {
      const u = j * w
      f.rail(u - 0.026, u + 0.026, y + 0.086, t - 0.009, -0.092, -0.041, iron)
      if (j === n) continue
      if (glass && !nest) {
        const a = u + 0.043,
          e = u + w - 0.042
        glass.quad(
          f.p(a, y + 0.168, -0.072),
          f.p(e, y + 0.168, -0.072),
          f.p(e, t - 0.063, -0.072),
          f.p(a, t - 0.063, -0.072),
          19,
          0x718992,
        )
      } else {
        const k = Math.max(2, Math.round(w / 0.139))
        for (let i = 1; i < k; i++) {
          const x = u + (w * i) / k
          f.flat(x - 0.013, x + 0.013, y + 0.224, t - 0.034, -0.064, iron)
        }
      }
    }
  }
  if (glass) glass.base = base
}
function accessories(f, y, lower, above, plants, seed) {
  const inside = (u, v) => {
    const [x, , z] = f.p(u, 0, v)
    return contains(x, z, lower) && !contains(x, z, above)
  }
  const v = inside(0.36 * f.l, -0.526) ? -1 : inside(0.36 * f.l, 0.526) ? 1 : 0
  if (!v || f.l < 1.594) return
  const x = f.l * 0.226
  if (inside(x, v * 0.918) && inside(x + 0.96, v * 0.918)) {
    f.block(x, x + 0.95, y + 0.019, y + 0.381, v * 0.241, v * 0.854, 0x524f4d, 0x332e2b)
    if (plants)
      for (let i = 0; i < 2; i++) {
        const [X, , Z] = f.p(x + 0.243 + i * 0.466, 0, v * 0.551)
        bush(plants, X, f.g.base + y + 0.293, Z, 1.04, 0.87 + 0.25 * ((seed + i) % 3), 4, 0xcacbac, seed + i)
      }
  }
  if (
    f.l < 5.481 ||
    !inside(f.l * 0.72, v * 2.166) ||
    !inside(f.l * 0.72 + 0.72, v * 2.1) ||
    !inside(f.l * 0.72 - 0.76, v * 2.131)
  )
    return
  const u = f.l * 0.72
  if (seed % 3 === 0) {
    // A narrow pergola and movable cedar screens above the terrace.
    const a = u - 1.11,
      e = u + 1.11
    for (let x of [a, e])
      for (let t of [0.471, 2.076])
        f.block(x - 0.043, x + 0.043, y, y + 2.335, v * t - 0.047, v * t + 0.048, 0xe5e5e0)
    f.course(a - 0.119, e + 0.119, y + 2.219, y + 2.36, v * 0.383, v * 2.17, 0xebeae4)
    for (let x = a; x < e; x += 0.174) f.side(x, y + 0.014, y + 2.292, v * 2.016, v * 2.078, 0x936e4b, x + 0.105)
  } else {
    const [X, , Z] = f.p(u, 0, v * 1.103)
    f.g.pole(X, Z, y, y + 0.603, 0.063, 0.051, iron, 5)
    f.g.pole(X, Z, y + 0.599, y + 0.663, 0.513, 0.507, 0x96745c, 8)
    for (let pos of [u - 0.802, u + 0.802]) {
      f.block(pos - 0.235, pos + 0.235, y + 0.016, y + 0.381, v * 0.839, v * 1.416, 0x53463f)
      f.block(pos - 0.241, pos + 0.241, y + 0.364, y + 0.467, v * 0.831, v * 1.413, 0xe7dfd1)
      f.block(pos - 0.241, pos + 0.241, y + 0.439, y + 0.804, v * 1.328, v * 1.439, 0xd4cbbc)
    }
  }
}
function exterior(f, lower) {
  const [x, , z] = f.p(f.l * 0.5, 0, 0.456)
  return !contains(x, z, lower)
}
function upper(f, plants, side, lower, y, t, level, count) {
  const b = f.b,
    w = f.l,
    s = f.s
  const timber = b.index === 36527,
    nest = b.index === 69971,
    row = b.index === 67834
  const outside = exterior(f, lower),
    top = level === count - 1
  const wall = timber
    ? 0xffefe3
    : nest || row || s.site === 'garden'
      ? 0xffffff
      : top
        ? 0x67696b
        : outside
          ? 0xf9f8f3
          : 0x9b9b9a
  const tile = timber ? -33 : -37
  const fill = (a, e) => f.fill(a, e, y, t, wall, tile)
  if (w < 1.81) {
    fill(0, w)
    return
  }
  const colCount = Math.max(1, Math.round(w / (nest ? 3.452 : 3.638)))
  const step = w / colCount
  let outerProject = false
  if (outside && !row && !timber && !top && w > 4.12) {
    // Follow a projected ground-floor run vertically while there is still
    // exterior air below it. A setback creates a walk-out terrace instead.
    const [x, , z] = f.p(w * 0.5, 0, 0)
    let best = 1.044,
      wall
    for (let i = 0; i < side.list.length; i++) {
      const [a, c, e, h] = side.list[i]
      const q = near(x, z, a, c, e, h)
      if (q.d < best) {
        best = q.d
        wall = i
      }
    }
    outerProject = !!s.balcs[wall]
  }
  for (let i = 0; i < colCount; i++) {
    const a = i * step,
      e = a + step,
      x = (a + e) * 0.5
    const door = !outside || (outerProject && (i + level) % 2 === 0)
    const width = Math.min(step - 0.49, door ? 2.287 : (i + level) % 3 === 1 ? 0.931 : 1.482)
    if (width < 0.635 || (outside && !door && i % 5 === 1 && row)) {
      fill(a, e)
      continue
    }
    const l = x - width * 0.5,
      r = x + width * 0.5
    const L = y + (door ? 0.129 : row ? 0.338 : 0.692),
      T = t - 0.483
    f.bay(a, e, y, t, l, r, L, T, wall, tile)
    aperture(f, l, r, L, T, level, 0, door, false, timber ? 0x986039 : wall)
    if (f.detail) {
      f.flat(l - 0.018, r + 0.019, L - 0.07, L - 0.026, 0.078, iron)
      if (door) {
        f.rail(l - 0.086, l - 0.024, L - 0.009, T + 0.067, 0, 0.061, iron)
        f.rail(r + 0.024, r + 0.086, L - 0.009, T + 0.067, 0, 0.061, iron)
      }
    }
    if (outerProject && door) {
      balcony(
        f,
        plants,
        { start: a + 0.047, end: e - 0.044, depth: 1.647, flush: true, index: i },
        y,
        t,
        level,
        count,
      )
    }
  }
  f.course(0, w, t - 0.101, t + 0.049, -0.079, 0.077, top ? 0x353639 : 0xf7f7f5)
  if (f.detail && top) f.course(0, w, t + 0.044, t + 0.101, -0.247, 0.088, 0x818385)
}
export function terraces(g, d, b, s, side, detail, plants) {
  const profile = stepped[b.index]
  if (!profile) return null
  const [storeys, initial, levels] = profile
  let y = initial,
    lower = b[3],
    index = 0
  const count = storeys + levels.length
  slab(g, lower, y, 53, 0xbbb5ac)
  for (const [t, p, guards] of levels) {
    const above = unpack(p, b)
    for (let i = 0, j = above.length - 2; i < above.length; j = i, i += 2) {
      const x = above[j],
        z = above[j + 1],
        X = above[i],
        Z = above[i + 1]
      const l = Math.hypot(X - x, Z - z)
      if (l < 0.019) continue
      const f = new ApartmentFront(g, d, b, s, x, z, X, Z, l, t, detail)
      f.face = i * 0.5
      upper(f, plants, side, lower, y, t, storeys + index, count)
    }
    let seed = b.index + index
    for (let path of guards) {
      const q = unpack(path, b)
      for (let i = 2; i < q.length; i += 2) {
        const x = q[i - 2],
          z = q[i - 1],
          X = q[i],
          Z = q[i + 1],
          l = Math.hypot(X - x, Z - z)
        if (l < 0.037) continue
        const f = new ApartmentFront(g, d, b, s, x, z, X, Z, l, t, detail)
        guard(f, y, b.index === 69971)
        if (detail) accessories(f, y, lower, above, plants, seed++)
      }
    }
    index++
    slab(g, above, t, 53, index === levels.length ? 0x99978f : 0xbcb7ae)
    lower = above
    y = t
  }
  return { n: storeys, h: initial }
}
