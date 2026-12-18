import { joinery } from './fenestraDistant.js'
import { tiltSash } from './fenestraDomestic.js'
import { clamp, lerp } from './util.js'
import { detailLintel, segment, planter } from './fenestraRelief.js'
import { ink, darken } from './fenestraForm.js'
const cool = [0x495963, 0x354956, 0x415159, 0x516166, 0x424e5b, 0x37434d, 0x556061, 0x5c686d]
const warm = [0x544d46, 0x444342, 0x515254, 0x545353, 0x464b4f, 0x394244, 0x3a4245, 0x6a685f]
const mirror = [0x58788b, 0x456877, 0x67818f, 0x4c6676, 0x546a76, 0x445861]
const from = (colors, f) => colors[Math.floor(f.R() * colors.length)]
const pickGlass = (f, kind) => from(kind === 1 || kind === 4 ? mirror : f.R() < 0.61 ? cool : warm, f)

// The pane index is stable across re-streams. Specular reflection, room
// lighting and parallax all operate in glazing coordinates, not wall space.
export function glass(f, a, e, y, Y, v, kind = 0, col = 0, pivot = null) {
  let profile = 0
  if (!f.detail && kind < 2) {
    const {s} = f, w = e - a
    const columns = w > 2.44 || (s.old && w > 1.58 && s.style === 2) || (s.slab && w > 1.94 && s.style !== 4)
      ? 3 : w > 1.03 ? 2 : 1
    profile = joinery(columns, (s.old && Y-y > 1.5) || s.publicHall, s.frame)
  }
  const seed = f.phase++,
    u = 256 + 128 * kind + (seed & 127) + profile,
    t = (seed >> 1) + Math.floor(Math.abs(a * 3 + y * 7))
  const tint = col || pickGlass(f, kind)
  if (pivot != null && tiltSash(f, a, e, y, Y, v, pivot, tint, u + 0.002, t + 0.002)) return
  f.flat(a, e, y, Y, v, tint, kind === 4 ? -22 : -21, 0.996, 0.996, t + 0.002, u + 0.002)
}

function bandSlopes(f, a, e, y, Y, v, w, m, shade) {
  const c = (a + e) * 0.5
  for (const x of [a, e]) {
    f.g.quad(f.p(x, y, v), f.p(c, Y, v), f.p(c, Y + w, v), f.p(x, y + w, v), 19, m)
    f.g.quad(f.p(x, y, 0.032), f.p(c, Y, 0.032), f.p(c, Y, v), f.p(x, y, v), 19, shade)
    f.g.quad(f.p(x, y + w, 0.032), f.p(c, Y + w, 0.032), f.p(c, Y + w, v), f.p(x, y + w, v), 19, m)
  }
}

function hood(f, a, e, y, head, hero) {
  const s = f.s,
    center = (a + e) * 0.5
  if (head < 0.23 || (s.style === 0 && !hero)) return
  const top = y + Math.min(0.198, head * 0.37)
  if (hero && (s.style === 2 || s.style === 5 || s.style === 6) && head > 0.49) {
    // Broken and triangular hoods over the piano nobile.
    const peak = top + Math.min((e - a) * 0.203, head * 0.44)
    f.g.tri(f.p(a - 0.135, top, 0.061), f.p(e + 0.135, top, 0.061), f.p(center, peak, 0.061), 19, s.line)
    bandSlopes(f, a - 0.235, e + 0.235, top, peak, 0.189, 0.078, s.sash, s.shade)
    f.course(a - 0.24, e + 0.24, top - 0.066, top + 0.011, 0.019, 0.213, s.sash)
  } else if (hero && s.style === 4 && head > 0.41) {
    const w = (e - a) * 0.5 + 0.18,
      r = Math.min(0.38, head * 0.56)
    let u = center - w
    for (let i = 1; i <= 8; i++) {
      const x = center + ((i - 4) / 4) * w
      const y0 = top + r * (1 - ((i - 5) / 4) ** 2),
        y1 = top + r * (1 - ((i - 4) / 4) ** 2)
      f.g.quad(
        f.p(u, top - 0.035, 0.056),
        f.p(x, top - 0.035, 0.056),
        f.p(x, y1, 0.056),
        f.p(u, y0, 0.056),
        19,
        s.line,
      )
      f.g.quad(
        f.p(u, y0, 0.174),
        f.p(x, y1, 0.174),
        f.p(x, y1 + 0.076, 0.174),
        f.p(u, y0 + 0.076, 0.174),
        19,
        s.sash,
      )
      f.g.quad(f.p(u, y0, 0.041), f.p(x, y1, 0.041), f.p(x, y1, 0.174), f.p(u, y0, 0.174), 19, s.shade)
      u = x
    }
    f.course(a - 0.21, e + 0.21, top - 0.037, top + 0.02, 0.034, 0.17, s.sash)
  } else if (s.style !== 7 || hero) {
    f.course(a - 0.205, e + 0.205, top - 0.038, top + 0.048, 0.015, 0.175, s.sash)
    if (hero || s.style === 1) {
      f.lip(a - 0.182, e + 0.182, top - 0.138, 0.052, 0.154, s.line, top - 0.036)
      for (let x of [a - 0.062, e + 0.062]) {
        f.g.quad(
          f.p(x - 0.037, top - 0.196, 0.071),
          f.p(x + 0.037, top - 0.196, 0.071),
          f.p(x + 0.069, top - 0.038, 0.17),
          f.p(x - 0.069, top - 0.038, 0.17),
          19,
          s.sash,
        )
      }
    }
  }
  if ((s.style === 3 || s.style === 8 || (hero && s.style === 7)) && head > 0.36) {
    f.g.quad(
      f.p(center - 0.073, y - 0.032, 0.119),
      f.p(center + 0.073, y - 0.032, 0.119),
      f.p(center + 0.119, top + 0.053, 0.226),
      f.p(center - 0.119, top + 0.053, 0.226),
      19,
      s.sash,
    )
    f.lip(center - 0.121, center + 0.121, top + 0.052, 0.034, 0.226, s.line)
  }
}
function apron(f, a, e, y, room) {
  if (room < 0.54) return
  const s = f.s,
    x = (a + e) * 0.5,
    w = (e - a) * 0.455
  const b = y - Math.min(0.58, room - 0.084),
    t = y - 0.145
  if (s.style === 2 || s.style === 7) {
    f.flat(x - w, x + w, b, t, 0.028, s.line)
    f.ring(x - w, x + w, b, t, 0.034, 0.069, 0.061, s.sash, s.line)
  } else if (s.style === 4 || s.style === 6) {
    f.course(a - 0.085, e + 0.085, b, b + 0.055, 0.014, 0.134, s.sash, s.line)
    for (const u of [a + 0.018, e - 0.018]) {
      f.g.quad(
        f.p(u - 0.063, b, 0.071),
        f.p(u + 0.063, b, 0.071),
        f.p(u + 0.106, t + 0.052, 0.177),
        f.p(u - 0.106, t + 0.052, 0.177),
        19,
        s.sash,
      )
    }
  } else if (s.style === 8) {
    f.flat(x - w, x + w, b, t, 0.023, s.sash)
    f.flat(x - w + 0.066, x + w - 0.066, b + 0.057, t - 0.057, 0.04, s.stone)
  }
}

// Reveal first, then the sash. The opening is intentionally unfilled by
// masonry, so the inset remains visible at grazing angles and in shadow.
export function windowUnit(f, a, e, y, Y, i, base, top, balcony = false, stair = false, bay = 0) {
  const { s, front } = f,
    w = e - a,
    h = Y - y
  if (!f.detail) {
    glass(f, a, e, y, Y, 0.064, s.office ? 1 : 0, s.glass ? 0x597080 : 0x546068)
    return
  }
  const rich = front && (i < 5 || s.old || s.publicHall)
  const feature = s.old && rich && w > 1.085 && h > 1.36
  const depth = s.depth + (s.old && s.style > 4 ? 0.042 : 0)
  const thick = s.old ? 0.066 : s.office ? 0.047 : 0.06
  let outer = 0
  if (feature && s.style !== 0) {
    outer = 0.061
    f.ring(a - 0.114, e + 0.114, y - 0.114, Y + 0.114, 0.002, outer, 0.114, s.sash, s.line)
    if (s.style === 1 || s.style === 4 || s.style === 5 || s.style === 8)
      f.ring(a - 0.149, e + 0.149, y - 0.149, Y + 0.149, 0.004, 0.046, 0.039, s.line, s.shade)
  } else if (rich && !s.office && ((s.home && s.style === 2) || (s.slab && s.style === 5))) {
    outer = 0.042
    f.ring(a - 0.108, e + 0.108, y - 0.108, Y + 0.108, 0.004, outer, 0.108, s.sash, s.sash)
  }
  let rim = rich ? 0.021 : thick + 0.013
  f.ring(a, e, y, Y, outer, -depth + 0.023, rim, rich ? s.lining : s.frame, rich ? darken(s.lining, 0.74) : s.stile)
  if (rich) {
    f.ring(a + rim, e - rim, y + rim, Y - rim, -depth + 0.022, -depth, thick, s.frame, s.stile)
    rim += thick
  }
  const l = a + rim,
    r = e - rim,
    b = y + rim,
    t = Y - rim
  const transom = (s.old && h > 1.5) || (s.publicHall && h > 1.7) || (s.home && s.style === 3 && h > 1.5)
  const cross = t - (s.old ? 0.284 : 0.24) * (t - b)
  const triple = w > 2.44 || (s.old && w > 1.58 && s.style === 2) || (s.slab && w > 1.94 && s.style !== 4)
  const count = stair ? 2 : triple ? 3 : w > 1.03 ? 2 : 1,
    bar = s.old ? 0.037 : s.office ? 0.021 : 0.035
  const division = (j) => lerp(l, r, count === 2 ? (balcony ? 0.388 : s.home && s.style > 4 ? 0.323 : 0.5) : j / count)
  const office = s.office || s.publicHall
  const tilt = rich && i < 5 && !office && !transom && !stair && !balcony && count > 1
  glass(f, l, r, b, t, -depth, office ? 1 : 0, stair ? 0x53646e : 0, tilt ? division(1) : null)
  for (let j = 1; j < count; j++) {
    const u = division(j)
    const y1 = transom && s.old && s.style === 0 ? cross : t + 0.016
    if (rich && (!s.office || i <= 1)) f.rail(u - bar, u + bar, b - 0.009, y1, -depth, -depth + 0.038, s.frame)
    else f.flat(u - bar, u + bar, b, y1, -depth + 0.023, s.frame)
  }
  if (transom) {
    if (rich) f.course(l - 0.016, r + 0.016, cross - 0.046, cross + 0.046, -depth, -depth + 0.048, s.frame, s.stile)
    else f.flat(l, r, cross - 0.044, cross + 0.044, -depth + 0.034, s.frame)
  }
  if (stair) f.flat(l, r, lerp(b, t, 0.48), lerp(b, t, 0.48) + 0.066, -depth + 0.046, s.frame)
  if (feature) {
    const hero = i === 1 || (i === 0 && s.style === 5)
    const arched = ((hero && (s.style === 7 || s.style === 1)) || (!hero && i <= 2 && s.style === 5)) && h > 1.653
    if (arched) segment(f, a, e, Y, depth)
    else {
      hood(f, a, e, Y, top - Y, hero)
      detailLintel(f, a, e, y, Y, top - Y, hero, bay)
    }
    if (!balcony && (hero || s.style === 2 || s.style === 8)) apron(f, a, e, y, y - base)
  }
  if (!balcony && !s.glass) {
    const ext = feature ? 0.17 : 0.064,
      depthOut = feature ? 0.197 : s.home ? 0.117 : 0.088
    const sill = s.old ? s.sash : s.home ? s.tint : s.frame
    if (rich) {
      f.block(a - ext, e + ext, y - (feature ? 0.092 : 0.046), y + 0.008, -0.017, depthOut, sill, sill, s.shade)
      if (feature && i < 3) {
        f.lip(a - 0.12, e + 0.12, y - 0.145, 0.005, 0.16, s.line, y - 0.089)
        if ((s.style === 1 || s.style === 2 || s.style === 6) && i === 1) {
          for (const u of [a + 0.083, e - 0.083])
            f.block(u - 0.069, u + 0.069, y - 0.274, y - 0.116, 0.013, 0.147, s.sash)
        }
      }
      if ((s.old || s.slab || s.home) && i < 4 && f.R() < 0.088)
        planter(
          f,
          (a + e) * 0.5,
          y + 0.022,
          depthOut + 0.046,
          Math.min(w * 0.75, 0.859),
          f.R() > 0.46 ? 0xb63245 : 0xd68151,
        )
    } else if (!s.office) {
      f.lip(a - ext, e + ext, y, 0, depthOut, sill)
      f.flat(a - ext, e + ext, y - 0.06, y, depthOut, sill)
    }
  }
}

export function balcony(f, x, y, w, depth, i) {
  const { s } = f,
    a = x - w * 0.5,
    e = x + w * 0.5,
    b = y + 0.061,
    t = y + 1.013,
    v = depth - 0.044
  const hand = s.old ? 0x292c2d : s.iron
  if (!f.detail) {
    f.course(a, e, y - 0.096, b, 0.0, depth, s.sash)
    f.flat(a, e, b, t, v, s.old ? hand : s.accent)
    return
  }
  f.block(a, e, y - 0.127, b, -0.016, depth, s.sash, s.line, s.shade)
  const lattice = s.old || (s.home && s.style > 5)
  if (lattice) {
    f.course(a - 0.026, e + 0.026, b + 0.081, b + 0.122, v - 0.015, v + 0.02, hand, ink)
    f.flat(a, e, t - 0.22, t - 0.183, v, hand)
    const n = clamp(Math.round(w / 0.17), 6, 21)
    for (let j = 0; j <= n; j++) {
      const u = lerp(a + 0.022, e - 0.022, j / n)
      f.flat(u - 0.018, u + 0.018, b + 0.02, t, v + 0.016, hand)
      if (j < n && s.style > 2 && i <= 2) {
        const c = u + (w - 0.044) / (n * 2)
        f.g.quad(
          f.p(c - 0.013, t - 0.188, v),
          f.p(c + 0.013, t - 0.188, v),
          f.p(c + 0.094, t - 0.105, v),
          f.p(c + 0.073, t - 0.095, v),
          19,
          hand,
        )
        f.g.quad(
          f.p(c - 0.077, t - 0.095, v),
          f.p(c - 0.053, t - 0.105, v),
          f.p(c + 0.006, t - 0.028, v),
          f.p(c - 0.017, t - 0.03, v),
          19,
          hand,
        )
      }
    }
    for (const u of [a + 0.022, e - 0.022]) {
      f.side(u, b + 0.096, b + 0.129, 0.0, v, hand)
      for (let d = 0.13; d < depth; d += 0.17) f.side(u, b, t, d, d + 0.03, hand)
      f.g.tri(f.p(u, y - 0.61, 0.0), f.p(u, y - 0.108, 0.0), f.p(u, y - 0.116, depth * 0.76), 19, s.line)
    }
    f.course(a - 0.042, e + 0.042, y - 0.134, y - 0.057, 0.022, depth + 0.045, s.sash, s.line)
  } else {
    const face = s.style < 2 ? s.frame : s.style === 6 ? s.tint : s.accent
    const k = s.style === 4 ? -22 : 19
    f.flat(a + 0.023, e - 0.023, b + 0.071, t - 0.145, v, face, k)
    f.flat(a + 0.023, e - 0.023, t - 0.171, t - 0.126, v + 0.023, s.line)
    for (const u of [a + 0.024, x, e - 0.024]) f.flat(u - 0.024, u + 0.024, b, t, v + 0.031, hand)
    for (const u of [a + 0.025, e - 0.025]) f.side(u, b + 0.083, t - 0.156, 0, v, face)
    if (s.slab && s.style >= 3 && s.style < 7) {
      f.side(a + 0.019, b, t + 0.94, 0, v, s.sash)
      f.flat(a - 0.017, a + 0.066, b, t + 0.94, v + 0.011, s.sash)
    }
  }
  f.course(a, e, t - 0.046, t + 0.016, v - 0.033, v + 0.036, hand, hand)
  for (const u of [a + 0.024, e - 0.024]) f.side(u, t - 0.046, t + 0.016, 0.0, v + 0.028, hand)
  if (f.front && i <= 5 && f.R() < 0.32)
    planter(
      f,
      x + (f.R() - 0.5) * w * 0.53,
      t - 0.09,
      v + 0.118,
      Math.min(0.86, w * 0.47),
      f.R() > 0.5 ? 0xcf3442 : 0xec7d41,
    )
}
