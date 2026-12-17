import { clamp, lerp } from './util.js'
import { darken } from './fenestraForm.js'

// Stucco profiles inspired by the sequence of historic façades on Dworcowa.
// The same plaster, shade and stone colours run through panel, cornice,
// jambs and consoles so an elevation reads as one built structure.
function bracket(f, x, y, w, h, depth) {
  const s = f.s,
    a = x - w * 0.5,
    e = x + w * 0.5
  f.g.quad(
    f.p(a + 0.021, y - h, 0.073),
    f.p(e - 0.021, y - h, 0.073),
    f.p(e, y - 0.039, depth - 0.011),
    f.p(a, y - 0.039, depth - 0.011),
    19,
    s.line,
  )
  for (const u of [a, e]) {
    f.g.tri(f.p(u, y - h, 0.036), f.p(u, y - 0.023, 0.036), f.p(u, y - 0.023, depth), 19, s.line)
  }
  f.course(a - 0.017, e + 0.017, y - 0.061, y - 0.006, 0.032, depth, s.sash)
}

function rosette(f, x, y, z, r, flower) {
  const s = f.s
  const wedges = flower ? 12 : 8
  let a = f.p(x + r, y, z),
    b = f.p(x + r * 0.71, y, z + 0.031)
  const c = f.p(x, y, z + 0.083)
  for (let j = 1; j <= wedges; j++) {
    const t = (j * Math.PI * 2) / wedges,
      dx = r * Math.cos(t),
      dy = r * Math.sin(t)
    const l = flower && j % 2 ? 0.818 : 1,
      u = f.p(x + dx * l, y + dy * l, z)
    const w = flower && j % 2 ? 0.537 : 0.747,
      v = f.p(x + dx * w, y + dy * w, z + 0.036)
    f.g.quad(a, u, v, b, 19, j % 2 ? s.line : s.sash)
    f.g.tri(b, v, c, 19, j % 2 ? s.sash : s.line)
    a = u
    b = v
  }
}

// Convex segmental heads. Beneath the archivolt the reveal turns inward
// to the same recessed glazing as the lower rectangular sash.
export function segment(f, a, e, Y, depth) {
  const s = f.s,
    c = (a + e) * 0.5,
    w = e - a,
    rise = Math.min(0.203, w * 0.144),
    n = 8
  const h = (t) => Y - 0.056 - rise * (2 * t - 1) ** 2
  for (let j = 0; j < n; j++) {
    const u = j / n,
      v = (j + 1) / n
    const x = lerp(a, e, u),
      X = lerp(a, e, v),
      y = h(u),
      t = h(v)
    const p = f.p(x, y, 0.067),
      q = f.p(X, t, 0.067)
    const p2 = f.p(x, y, -depth + 0.04),
      q2 = f.p(X, t, -depth + 0.04)
    f.g.quad(p, q, f.p(X, Y + 0.117, 0.018), f.p(x, Y + 0.117, 0.018), 19, s.stone)
    f.g.quad(p, q, q2, p2, 19, s.lining)
    const r = f.p(X + (2 * v - 1) * 0.067, t + 0.082, 0.132),
      l = f.p(x + (2 * u - 1) * 0.067, y + 0.082, 0.132)
    f.g.quad(p, q, r, l, 19, s.sash)
    f.g.quad(
      l,
      r,
      f.p(X + (2 * v - 1) * 0.067, t + 0.105, 0.093),
      f.p(x + (2 * u - 1) * 0.067, y + 0.105, 0.093),
      19,
      s.sash,
    )
    f.g.quad(p2, q2, f.p(X, t - 0.052, -depth + 0.073), f.p(x, y - 0.052, -depth + 0.073), 19, s.frame)
  }
  f.g.quad(
    f.p(c - 0.068, Y - 0.086, 0.139),
    f.p(c + 0.068, Y - 0.086, 0.139),
    f.p(c + 0.089, Y + 0.145, 0.183),
    f.p(c - 0.089, Y + 0.145, 0.183),
    19,
    s.sash,
  )
  for (const [u, side] of [
    [a, -1],
    [e, 1],
  ]) {
    f.block(
      u + side * 0.046 - 0.124,
      u + side * 0.046 + 0.124,
      Y - rise - 0.109,
      Y - rise - 0.044,
      0.01,
      0.151,
      s.sash,
    )
  }
}

export function detailLintel(f, a, e, y, Y, head, hero, bay) {
  const s = f.s,
    w = e - a,
    x = (a + e) * 0.5,
    top = Y + Math.min(0.198, head * 0.37)
  if (head < 0.229 || w < 1.064 || s.style === 0) return
  const crest = hero && (s.style === 4 || s.style === 6 || s.style === 5 || s.style === 2)
  if (crest && head > 0.48) {
    const u = top + 0.113
    if (s.style !== 2 || bay % 2 === 0) rosette(f, x, u, 0.099, 0.098, true)
    for (const d of [-1, 1]) {
      const left = x + 0.099 * d,
        right = x + 0.427 * d
      f.g.tri(f.p(left, u - 0.047, 0.119), f.p(right, u - 0.036, 0.087), f.p(left, u + 0.037, 0.156), 19, s.sash)
      f.g.tri(
        f.p(left, u + 0.005, 0.128),
        f.p(x + 0.293 * d, u + 0.069, 0.101),
        f.p(x + 0.165 * d, u - 0.003, 0.156),
        19,
        s.line,
      )
    }
    f.course(a - 0.254, e + 0.254, top - 0.084, top - 0.039, 0.071, 0.233, s.sash, s.line)
  } else if (s.style === 7) {
    f.lip(a - 0.129, e + 0.129, Y + 0.082, 0.106, 0.161, s.line, top - 0.044)
  } else {
    f.lip(a - 0.172, e + 0.172, Y + 0.089, 0.083, 0.194, s.line, top - 0.04)
    f.course(a - 0.219, e + 0.219, top + 0.036, top + 0.074, 0.013, 0.21, s.sash, s.line)
  }
  if (hero || s.style === 4 || s.style === 8) {
    for (const u of [a - 0.072, e + 0.072]) {
      bracket(f, u, top - 0.036, 0.145, 0.215, 0.156)
      if (crest) {
        f.flat(u - 0.013, u + 0.013, y + 0.144, Y - 0.106, 0.087, s.line)
        f.flat(u - 0.046, u + 0.046, y + 0.039, y + 0.172, 0.116, s.sash)
      }
    }
  }
  if (hero && s.style === 4 && w > 1.3) {
    for (const c of [a + 0.142, e - 0.142]) {
      f.flat(c - 0.021, c + 0.021, Y - 0.497, Y - 0.068, -s.depth + 0.081, s.frame)
    }
  }
}

export function border(f, layout, n, first, story) {
  const { s, l, h } = f
  const { cols, width } = layout
  if (!f.front || !s.old || l < 4.4 || n === 1) return
  const enriched = s.style === 2 || s.style === 4 || s.style === 5 || s.style === 6
  // A projecting cornice with shadow lines, modillions and a recessed frieze.
  const band = h - 0.473
  f.flat(0, l, band, h - 0.277, 0.024, s.line)
  f.course(0, l, band - 0.037, band + 0.031, 0.0, 0.137, s.sash)
  f.lip(0, l, h - 0.184, 0.147, 0.297, s.sash, h - 0.102)
  if (enriched) {
    const repeat = clamp(Math.round(l / 0.541), 6, 62)
    for (let j = 0; j < repeat; j++) {
      const x = ((j + 0.5) * l) / repeat
      bracket(f, x, h - 0.115, 0.158, 0.283, 0.247)
    }
    const span = s.style === 5 ? 1 : s.style === 2 ? 3 : 2
    for (let j = span; j < cols; j += span) {
      if (s.style !== 4 && s.style !== 5 && j === cols - 1) continue
      const x = width * j,
        half = s.style === 4 ? 0.167 : 0.128
      const y = first + 0.054,
        Y = band - 0.059
      if (Y - y < 1.35) continue
      f.rail(x - half, x + half, y, Y, 0.0, 0.077, s.sash, s.line)
      f.flat(x - half + 0.043, x + half - 0.043, y + 0.302, Y - 0.274, 0.085, s.line)
      if (s.style === 4) f.flat(x - 0.024, x + 0.024, y + 0.314, Y - 0.321, 0.099, s.sash)
      f.course(x - half - 0.053, x + half + 0.053, y, y + 0.194, 0.0, 0.139, s.sash)
      f.course(x - half - 0.037, x + half + 0.037, y + 0.171, y + 0.241, 0.0, 0.109, s.line)
      f.lip(x - half - 0.027, x + half + 0.027, Y - 0.229, 0.084, 0.173, s.line, Y - 0.096)
      f.block(x - half - 0.064, x + half + 0.064, Y - 0.106, Y + 0.029, 0.0, 0.194, s.sash)
      if (s.style === 6 || s.style === 4) rosette(f, x, Y - 0.214, 0.137, 0.116, true)
    }
  }
  // The belt at the junction of the shops and the first residential floor.
  f.course(0, l, first + 0.027, first + 0.088, 0.047, 0.176, s.sash, s.line)
  f.lip(0, l, first - 0.164, 0.065, 0.201, s.line, first - 0.059)
  if (s.style === 3 || s.style === 7) {
    for (let i = 1; i < n; i++) {
      const Y = first + (i - 1) * story
      if (i > 1) f.course(0, l, Y + 0.478, Y + 0.536, 0.01, 0.085, s.sash)
      for (let j = 1; j < cols; j++) {
        const x = width * j
        if (s.style === 3 && i !== 1) continue
        if (i === 1 && s.style === 7) rosette(f, x, Y + 0.528, 0.021, 0.162, false)
        if (i === 1 && s.style === 3) {
          f.rail(x - 0.103, x + 0.103, Y + 0.581, Y + story - 0.291, 0.0, 0.076, s.line)
          f.g.quad(
            f.p(x - 0.083, Y + 0.41, 0.086),
            f.p(x + 0.083, Y + 0.41, 0.086),
            f.p(x + 0.151, Y + 0.732, 0.115),
            f.p(x - 0.151, Y + 0.732, 0.115),
            19,
            s.sash,
          )
          f.block(x - 0.183, x + 0.183, Y + story - 0.376, Y + story - 0.258, 0.01, 0.118, s.sash)
        }
      }
    }
  }
}

export function planter(f, x, y, v, w, colour) {
  const seed = colour
  const clip = w * 0.45
  f.g.quad(
    f.p(x - clip, y, v - 0.052),
    f.p(x + clip, y, v - 0.052),
    f.p(x + w * 0.5, y + 0.183, v),
    f.p(x - w * 0.5, y + 0.183, v),
    19,
    0x985e41,
  )
  f.course(x - w * 0.5 - 0.026, x + w * 0.5 + 0.026, y + 0.15, y + 0.194, v - 0.187, v + 0.011, 0x71442d, 0x663c28)
  for (let i = 0; i < 8; i++) {
    const t = (i + f.R() * 0.581) / 8,
      u = x - w * 0.5 + w * t,
      leaf = f.R() > 0.511 ? 0x465b34 : 0x536d35
    const h = y + 0.22 + 0.165 * f.R(),
      d = v - 0.103 + f.R() * 0.118
    f.g.tri(
      f.p(u - 0.145, y + 0.172, d - 0.066),
      f.p(u + 0.031, y + 0.171, d + 0.066),
      f.p(u - 0.017, h, d + 0.067),
      19,
      leaf,
    )
    f.g.tri(
      f.p(u - 0.065, y + 0.166, d + 0.011),
      f.p(u + 0.136, y + 0.168, d + 0.053),
      f.p(u + 0.075, h - 0.033, d - 0.062),
      19,
      0x4c6037,
    )
    if (i % 3 === 0) continue
    const c = i % 2 ? seed : darken(seed, 0.777)
    f.g.quad(
      f.p(u - 0.061, h - 0.074, d + 0.065),
      f.p(u + 0.063, h - 0.061, d + 0.073),
      f.p(u + 0.045, h + 0.038, d + 0.018),
      f.p(u - 0.044, h + 0.023, d + 0.063),
      19,
      c,
    )
  }
}
