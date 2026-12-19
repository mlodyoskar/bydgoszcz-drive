import { clamp } from './util.js'

// A long balcony can serve several flats. Keep the concrete continuous,
// but split its frontage at the glazed privacy screens.
function terrace(out, l, r, depth, s, flush = false) {
  if (r - l < 1.46) return
  const size = s.site === 'garden' ? 9.6 : s.panel ? 6.92 : s.site === 'jaskolcza' || s.site === 'timber' ? 18 : 7.84
  const count = Math.max(1, Math.round((r - l) / size))
  for (let i = 0; i < count; i++) {
    const start = l + ((r - l) * i) / count,
      end = l + ((r - l) * (i + 1)) / count
    out.push({
      start,
      end,
      depth,
      setback: s.panel ? Math.min(0.566, depth * 0.316) : 0,
      flush: flush || count > 1,
      index: out.length,
      divider: i > 0,
    })
  }
}
function spans(f) {
  const { s, l, face } = f,
    id = f.b.index
  const out = []
  if (f.blocked || l < 1.811 || f.h - f.base < 4.207 || s.estate?.clear.includes(face)) return out
  // Surveyed balcony runs, with corner profiles resolved from the
  // street inclinations and the returns on the two adjoining elevations.
  let points = s.balcs[face]
  if (id === 69971 && face === 3) points = [0, 37, 19]
  if (id === 69971 && (face === 0 || (face === 30 && s.entranceEdge === face))) return out
  if (id === 67834 && face < 19 && l > 4.26) points = [4, Math.min(49, Math.round((l - 0.23) * 10)), 15]
  if (id === 36528 && face === 2) points = [0, 137, 16]
  if (id === 37270 && face === 2) points = [0, 41, 14, 93, 134, 14]
  if (id === 37270 && face === 0) points = [0, 45, 14, 88, 133, 14]
  if (id === 36527 && face === 0) points = [0, 49, 17, 113, 152, 16]
  if (id === 36527 && face === 6) points = [0, 57, 15, 99, 179, 15, 192, 250, 16]
  if (id === 36527 && face === 7) points = [0, 58, 17, 112, 187, 18, 323, 388, 17]
  if (id === 67594 && face === 0) return out
  if (id === 67594 && face === 1 && !points) points = [19, 101, 15, 132, 205, 15, 262, 349, 15, 396, 477, 15]
  if (id === 67594 && face === 3 && !points) points = [31, 110, 15, 194, 263, 15, 318, 421, 14]
  if (id === 6043 && face === 12) points = [16, 68, 13, 157, 221, 13]
  if (id === 15154 && l > 31 && !points) points = [15, 37, 10, 142, 163, 10, 261, 283, 10, 398, 421, 10]
  if (s.walk && l < 11) return out
  if (points) {
    for (let j = 0; j < points.length; j += 3) {
      const l0 = clamp(points[j] * 0.1, 0, l),
        r0 = clamp(points[j + 1] * 0.1, 0, l)
      if (r0 - l0 < 1.456 || f.obstruction((l0 + r0) * 0.5, 1.43)) continue
      const radius = clamp(
        points[j + 2] * 0.1,
        s.panel ? 1.12 : 0.9,
        s.walk ? 1.18 : s.panel ? 1.59 : s.modern ? 1.946 : 1.591,
      )
      terrace(out, l0, r0, radius, s, l0 < 0.12 || r0 > l - 0.13)
    }
  }
  // Where the laser misses a side, use the local estate's construction
  // module. Avoid extending across an adjoining building or a stair core.
  if (!out.length && !Object.keys(s.balcs).length) {
    if (
      (s.panel && l > 14) ||
      (s.walk && l > 21 && face === s.entranceEdge) ||
      (s.modern && l > 8) ||
      (s.attic && l > 17)
    ) {
      const assemblies = Math.max(1, Math.round(l / (s.panel ? 12.4 : s.modern ? 8.7 : 14.6)))
      const width = l / assemblies
      for (let i = 0; i < assemblies; i++) {
        const x = width * (i + 0.48),
          w = Math.min(width * 0.735, s.modern ? 4.26 : s.walk ? 2.16 : s.panel ? 6.12 : 3.74)
        if (!f.obstruction(x, 1.48)) terrace(out, x - 0.5 * w, x + 0.5 * w, s.walk ? 1.02 : s.panel ? 1.45 : 1.52, s)
      }
    }
  }
  return out
}
export function layout(f) {
  const { s, l, face } = f,
    balconies = spans(f)
  const cols = []
  function cut(a, e, deck = null) {
    const n = Math.max(1, Math.round((e - a) / (deck && s.modern ? 3.932 : s.pitch)))
    for (let i = 0; i < n; i++)
      cols.push({ a: a + ((e - a) * i) / n, e: a + ((e - a) * (i + 1)) / n, deck, index: cols.length })
  }
  let x = 0
  // The six projecting vestibules on Kossaka 51 are not centred on an
  // evenly spaced window grid. Reserve their stair bays before dividing
  // the remaining light into rooms. Pins use decimetres along each wing.
  if (f.b.index === 4771 && s.entries[face] && !f.base) {
    for (const pin of s.entries[face]) {
      const centre = pin * .1, left = centre - 1.53
      if (left - x > .01) cut(x, left)
      x = centre + 1.53
      cols.push({ a: left, e: x, deck: null, index: cols.length, vestibule: true })
    }
  }
  for (const span of balconies) {
    if (span.start - x > 1.16) cut(x, span.start)
    else span.start = x
    cut(span.start, span.end, span)
    x = span.end
  }
  if (l - x > 1.16 || !cols.length) cut(x, l)
  else {
    cols.at(-1).e = l
    cols.at(-1).deck.end = l
  }
  for (let col of cols) col.count = cols.length
  const pins = [...(s.entries[face] || [])]
  const step = f.b.index === 15154 ? 13.52 : s.walk ? 16.8 : s.panel ? 17.26 : 26.8
  if (face === s.entranceEdge && !pins.some((t) => t > 0) && !f.base && l >= 2.8) {
    const count = Math.max(1, Math.round(l / step))
    for (let i = 0; i < count; i++) pins.push(Math.round((10 * l * (i + 0.5)) / count))
  }
  if (face === s.primary && !f.base && s.site === 'timber' && !pins.some((t) => t < 0)) pins.push(-37)
  if (face === s.primary && !f.base && s.site === 'glass' && !pins.some((t) => t < 0)) pins.push(-84)
  if (!f.base)
    for (let t of pins) {
      const garage = t < 0,
        u = Math.abs(t) * 0.1
      let best = Infinity,
        cell
      for (let col of cols) {
        const width = col.e - col.a
        if (width < (garage ? 2.427 : 1.861) || col.door || col.garage) continue
        const diff = Math.abs(u - (col.a + col.e) * 0.5)
        const score = diff + (col.deck && s.panel ? 2.4 : 0)
        if (score < best) {
          best = score
          cell = col
        }
      }
      if (!cell) continue
      const c = (cell.a + cell.e) * 0.5
      cell.u = clamp(u, cell.a + 0.9, cell.e - 0.9)
      if (Math.abs(cell.u - c) > 0.68) cell.u = c
      if (garage) cell.garage = true
      else cell.door = true
    }
  return { cols, balconies }
}
export function storeys(f) {
  const s = f.s,
    base = f.base
  const raised = s.panel ? 0.824 : s.walk ? 0.73 : s.old ? 0.323 : s.attic ? 0.385 : s.modern ? 0.134 : 0.395
  const bottom =
    base ||
    (s.site === 'garden'
      ? clamp(f.grade * 0.76, -1.64, 1.43) + 0.129
      : Math.max(-0.31, Math.min(0.56, f.grade)) * 0.57 + raised)
  const h = f.h - bottom
  const ideal = s.panel ? 2.85 : s.walk ? 3.015 : s.modern ? 3.087 : s.old ? 3.37 : 3.005
  let n = Math.max(1, f.b[2] - (base ? 1 : 0))
  if ((n > 1 && h / n < 2.508) || h / n > 3.574) n = Math.max(1, Math.round(h / ideal))
  if (f.b.index === 37270 || ([14931, 14932, 14935].includes(f.b.index) && f.h > 13.47)) n = 5
  if (f.b.index === 6043 && f.h > 9) n = 4
  if (s.site === 'garden') n = f.b[2]
  if (f.levels) n = f.levels
  return { bottom, n, step: h / n }
}
