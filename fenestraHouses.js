import { clamp, lerp } from './util.js'
import { ink } from './fenestraForm.js'
import { planter } from './fenestraRelief.js'

// Small houses outside the separately surveyed Niemcz group range from
// narrow post-war boxes to rendered houses with timber or clinker infill.
export function infill(f, layout, j, i, m, k) {
  const s = f.s
  if (!s.home || !f.front || s.brick || layout.cols < 2) return [m, k]
  const above = layout.doors.has(j)
  if (above) {
    if (s.style === 0 || s.style === 5) return [0xf8e2c7, -33]
    if (s.style === 1 || s.style === 6) return [0xe3c9b9, -31]
    if (s.style === 4 || s.style === 8) return [0xc1bdad, -37]
  } else if (!i && s.style === 7) return [0xddc9b7, -36]
  else if (s.style === 2 && j === 0) return [0xc8c4ba, -37]
  return [m, k]
}

export function fittings(f, a, e, b, t, i, outdoor) {
  const { s } = f,
    w = e - a,
    x = (a + e) * 0.5
  if (!s.home || !f.front || w < 0.86) return
  const modern = s.style === 0 || s.style === 5
  if (modern && f.R() < 0.48) {
    const y = lerp(t, b, clamp(f.R() * 0.61, 0.13, 0.61))
    f.block(a - 0.054, e + 0.054, t + 0.015, t + 0.142, 0.012, 0.097, s.tint, s.tint, ink)
    f.flat(a + 0.013, e - 0.013, y, t, 0.012, 0x646869)
    for (let z = t - 0.062; z > y; z -= 0.074) f.flat(a + 0.013, e - 0.013, z, z + 0.012, 0.026, 0x484b4d)
    f.course(a + 0.009, e - 0.009, y - 0.024, y + 0.017, 0, 0.043, 0x474948)
  } else if ((s.style === 1 || s.style === 2) && i === 0 && w > 1.381 && f.R() < 0.46) {
    const y = t + 0.053
    f.course(a - 0.129, e + 0.129, y, y + 0.121, 0, 0.101, s.line)
    if (!outdoor && f.R() < 0.59) planter(f, x, b + 0.01, 0.166, Math.min(w * 0.737, 0.778), 0xc7444c)
  }
  if (i > 0 && !outdoor && s.style === 7 && w > 1.36) {
    // Lightweight guards over the upper sill, with real side returns.
    const y = b + 0.024
    f.course(a - 0.047, e + 0.047, y + 0.381, y + 0.42, 0.193, 0.227, s.iron)
    f.flat(a - 0.047, e + 0.047, y + 0.053, y + 0.093, 0.206, s.iron)
    for (let d of [a - 0.033, e + 0.033]) f.side(d, y + 0.379, y + 0.412, 0, 0.22, s.iron)
    const n = clamp(Math.round(w / 0.163), 7, 17)
    for (let k = 0; k <= n; k++) {
      const u = lerp(a - 0.039, e + 0.039, k / n)
      f.flat(u - 0.013, u + 0.013, y + 0.044, y + 0.391, 0.217, s.iron)
    }
  }
  if (!i && w > 1.371 && b - f.grade > 0.732 && s.style === 8) {
    f.flat(x - 0.431, x + 0.431, f.grade + 0.077, f.grade + 0.284, 0.041, ink)
    for (let n = 0; n < 4; n++) {
      const u = x - 0.302 + n * 0.207
      f.flat(u - 0.012, u + 0.012, f.grade + 0.078, f.grade + 0.287, 0.058, s.tint)
    }
  }
}

export function houseLine(f, layout, n, first) {
  const { s, h, l } = f
  if (!s.home || !f.front || l < 4.2) return
  const base = f.grade,
    modern = s.style === 0 || s.style === 5
  const { width: w, doors } = layout
  if (n > 1 && (s.style === 1 || s.style === 3 || s.style === 7)) {
    f.course(0, l, first - 0.074, first + 0.023, 0.0, 0.096, s.sash)
    f.lip(0, l, first - 0.143, 0.027, 0.077, s.line, first - 0.067)
  }
  if (modern && s.style === 0) {
    const u = s.seed < 0.5 ? 0.012 : l - 0.226
    f.rail(u, u + 0.214, base + 0.231, h - 0.119, 0, 0.151, s.tint, s.iron)
    f.course(0, l, h - 0.369, h - 0.129, 0, 0.174, s.tint, s.iron)
  } else {
    f.flat(0, l, h - 0.203, h - 0.126, 0.039, s.line)
    f.course(0, l, h - 0.279, h - 0.241, 0.0, 0.076, s.line)
  }
  for (let j of doors) {
    const a = j * w,
      e = a + w
    if (w > 3.013) {
      const u = a + 0.293,
        m = s.iron,
        y = base + 1.6
      f.block(u - 0.089, u + 0.089, y, y + 0.252, 0.0, 0.178, m)
      f.flat(u - 0.077, u + 0.077, y + 0.067, y + 0.184, 0.188, 0xe4c695, -19)
    }
    if (modern) {
      for (let u of [a + 0.067, e - 0.141]) f.rail(u, u + 0.063, base + 0.256, h - 0.139, 0, 0.082, s.iron)
    } else if (s.style === 4 || s.style === 8) {
      f.course(a + 0.071, e - 0.074, first - 0.114, first - 0.026, 0.0, 0.393, s.tint)
    }
  }
}
