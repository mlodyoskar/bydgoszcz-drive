import { glass, windowUnit } from './fenestraWindows.js'
import { darken } from './fenestraForm.js'
import { clamp } from './util.js'

// A deep stepped reveal and a narrower return on opening leaves. The turn
// of the sill and its folded drip edge remain visible below the glazing.
export function aperture(f, l, r, b, t, level, recess, french, stair, sheet) {
  const s = f.s,
    w = r - l,
    h = t - b
  if (w < 0.19 || h < 0.29) return
  if (!f.detail) {
    glass(f, l, r, b, t, -recess + 0.007, stair ? 1 : 0)
    return
  }
  const deep = s.old ? 0.22 : s.modern ? 0.213 : 0.17
  const a = -recess,
    V = a - deep
  const edge = darken(sheet, 0.84),
    frame = s.frame
  const lower = stair || level < 2
  f.ring(l, r, b, t, a, V + 0.048, 0.023, edge, darken(sheet, 0.6))
  if (lower) f.ring(l + 0.023, r - 0.023, b + 0.023, t - 0.023, V + 0.048, V + 0.039, 0.016, s.stile, 0x313030)
  const offset = lower ? 0.039 : 0.023
  f.ring(
    l + offset,
    r - offset,
    b + offset,
    t - offset,
    lower ? V + 0.039 : V + 0.048,
    V + 0.011,
    0.064,
    frame,
    s.stile,
  )
  const trim = offset + 0.064
  const L = l + trim,
    R = r - trim,
    Y = b + trim,
    T = t - trim
  // The tilt-and-turn casement, or a full height French door, is separate
  // from the fixed light. Wide bays have two leaves and a third fixed pane.
  const divs = w < 1.216 ? 0 : w > 2.33 ? 2 : 1
  const division = (i) => divs === 1 ? l + w * (french ? 0.422 : stair ? 0.5 : 0.566) : l + (w * i) / (divs + 1)
  const tilt = level < 6 && !stair && !french && divs > 0 && h < 1.82
  glass(f, L, R, Y, T, V + 0.011, stair ? 1 : 0, 0, tilt ? division(1) : null)
  for (let i = 1; i <= divs; i++) {
    const u = division(i)
    const mull = 0.037
    if (lower) f.rail(u - mull, u + mull, Y, T, V + 0.007, V + 0.059, frame)
    else f.flat(u - mull, u + mull, Y, T, V + 0.033, frame)
    if (french && i === 1) {
      const m = Math.min(u - 0.112, l + 0.136)
      if (u - m > 0.28) {
        f.flat(L, u - mull, Y, Y + 0.091, V + 0.021, s.stile)
        if (lower) {
          f.block(u - 0.171, u - 0.138, Y + 0.776, Y + 0.989, V + 0.033, V + 0.074, 0xe5e8e4)
          f.flat(u - 0.226, u - 0.124, Y + 0.861, Y + 0.886, V + 0.084, 0xcac8c1)
        }
      }
    }
  }
  if (!s.modern && !french && h > 1.82 && (s.kind === 'period' || stair || s.walk)) {
    f.flat(L, R, T - 0.346, T - 0.303, V + 0.034, frame)
  }
  if (!french && !stair) {
    f.lip(l - 0.041, r + 0.041, b + 0.026, V + 0.051, a + 0.106, 0xc4c5c0, b - 0.019)
    f.flat(l - 0.041, r + 0.041, b - 0.061, b - 0.019, a + 0.106, 0x959993)
    if (lower) f.flat(l - 0.088, r + 0.085, b - 0.107, b - 0.066, a + 0.007, darken(sheet, 0.79))
  } else f.course(l - 0.025, r + 0.025, b - 0.032, b + 0.023, V + 0.011, a + 0.078, s.stile, s.shade)
}
export function cladding(f, k, level, floors, col) {
  const s = f.s,
    j = col.index
  let m = s.wall,
    tile = s.blank
  const end = f.l < 14.5,
    stair = col.door,
    top = level === floors - 1
  const corner = j === 0 || j === col.count - 1
  const lane = col.deck
  switch (s.site) {
    case 'garden':
      if (!level && f.retail) m = s.foot
      else if (lane && !top && j % 3 === 0) {
        m = 0xdfb07f
        tile = -33
      } else if (stair && !top && level > 0) m = 0xdad7d0
      break
    case 'nest':
      if (!level || (stair && !top)) m = 0xd4d3cf
      else m = 0xfdfdfc
      break
    case 'timber':
      if (!level) m = s.foot
      else if (end || corner || (lane && j % 3 !== 1) || (top && j % 2)) {
        m = s.accent
        tile = -33
      }
      break
    case 'jaskolcza':
      if (!level) m = s.foot
      else if (top) {
        m = 0x5e5956
        tile = -37
      } else if (end || f.face === 2 || corner || lane) {
        m = s.accent
        tile = -33
      }
      break
    case 'orla':
      if (top || !level) {
        m = s.foot
        tile = -37
      } else if (f.face === s.primary || (!lane && corner)) {
        m = s.accent
        tile = -35
      } else if (lane) m = 0x554f4b
      break
    case 'glass':
      if (top || !level) m = s.foot
      break
    case 'strzelecka':
      m = top || !level || f.l < 7 || stair ? s.accent : s.wall
      break
    case 'aviary':
      if (!top && level > 0 && !lane && (j + f.face) % 3 === 0) {
        m = s.accent
        tile = -33
      }
      break
    case 'wheat':
      if (!lane && (j % 4 === 0 || corner)) m = s.accent
      break
    case 'pawia':
      if (!level || (top && corner) || stair) m = s.accent
      else if (corner && !lane) {
        m = 0xc6854e
        tile = -33
      }
      break
    case 'taupe':
      if (!level && f.retail) m = s.foot
      else if (!stair && !lane && (end || j % 4 !== 1)) m = s.accent
      break
    case 'zen':
    case 'skarpa':
    case 'orchard':
      if (((j + level) % 4 === 1 && !lane) || stair || (corner && f.l < 7)) m = s.accent
      break
    case 'warm':
    case 'sage':
    case 'szubińska':
      if (stair || (end && corner && f.l < 11)) m = s.accent
      break
    case 'gerson':
    case 'scarlet':
    case 'vintage':
      if (s.mansard) {
        if (stair) m = 0xf5dfcb
        else if (level < (floors >= 5 ? 2 : 1)) m = 0xd58f79
        else if (f.l < 2.64 && corner) m = 0xc98771
        break
      }
      if (stair) m = s.accent
      else if (top && s.attic && f.b.form === 0 && floors > 3) {
        m = 0xa35042
        tile = -32
      } else if (!level && s.site !== 'vintage') {
        m = 0xd49377
        tile = -31
      } else if (!level && s.site === 'vintage') m = 0xf9ebe2
      break
    default:
      if (s.panel && ((!lane && stair) || (end && s.tower) || (corner && (j + f.face) % 2 === 1))) m = s.accent
      if (s.kind === 'infill' && (stair || (corner && f.l < 8.5))) m = s.accent
  }
  return [m, tile]
}
export function opening(f, col, bottom, top, level, count, deck, sheet, tile) {
  const { s } = f,
    a = col.a,
    e = col.e,
    w = e - a,
    c = (a + e) * 0.5
  const stair = col.door && level > 0
  const topCedar =
    f.b.index === 36528 &&
    level === count - 1 &&
    ((f.face === 2 && col.index > 0) || (f.face === 3 && col.index < 3))
  if (topCedar) deck = null
  const height = top - bottom
  const recess =
    deck && s.panel ? Math.min(0.644, deck.setback) : deck && s.modern && f.b.index !== 36528 ? 0.217 : 0
  const style = s.site
  if (height < 1.6 || w < 1.28) {
    f.fill(a, e, bottom, top, sheet, tile)
    return
  }
  let width = stair
    ? s.modern
      ? 1.52
      : 1.04
    : deck
      ? s.modern
        ? 2.54
        : 2.24
      : s.panel
        ? (col.index + f.face) % 4 === 1
          ? 1.24
          : 1.91
        : s.modern
          ? (col.index + f.face) % 3 === 0
            ? 1.19
            : 1.718
          : s.walk
            ? col.index % 3 === 0
              ? 1.217
              : 1.735
            : s.old
              ? 1.303
              : 1.521
  if (style === 'warm' && col.door && w > 2.4) width = 0.655
  if (topCedar) width = col.index === 0 ? 0.73 : 0.91
  width = clamp(width, 0.48, Math.min(w - 0.38, deck ? w * 0.832 : w * 0.769))
  let l = c - width * 0.5,
    r = l + width
  const french = !!deck || (!topCedar && s.modern && ((!stair && col.index % 4 === 0) || style === 'strzelecka'))
  let sill = french ? 0.124 : stair ? 0.52 : s.modern ? 0.552 : 0.854
  let head = Math.min(height - 0.17, s.modern ? 2.48 : s.old ? 2.69 : stair ? 2.116 : 2.266)
  if (height > 3.1 && !s.modern) head += Math.min(0.19, height - 3.1)
  if (stair && style === 'warm') {
    sill = 0.533
    head = 1.177
  }
  if (topCedar) {
    sill = 0.524
    head = 2.58
  }
  if (stair && s.panel) {
    sill = 0.393
    head = Math.min(height - 0.524, 1.87)
  }
  const b = bottom + Math.min(sill, head - 0.561),
    t = Math.min(top - 0.108, bottom + head)
  if (s.old && !recess) {
    f.bay(a, e, bottom, top, l, r, b, t, sheet, tile)
    windowUnit(f, l, r, b, t, level, bottom, top, false, stair, 0)
    return
  }
  if (recess) {
    f.fill(a, l, bottom, top, sheet, tile, -recess)
    f.fill(r, e, bottom, top, sheet, tile, -recess)
    f.fill(l, r, bottom, b, sheet, tile, -recess)
    f.fill(l, r, t, top, sheet, tile, -recess)
    if (deck.start === a) f.side(a, bottom, top, -recess, 0.02, s.line)
    if (deck.end === e) f.side(e, bottom, top, -recess, 0.02, s.line)
    f.lip(a, e, bottom, -recess, 0.021, s.shade)
    f.lip(a, e, top, -recess, 0.021, s.line)
  } else f.bay(a, e, bottom, top, l, r, b, t, sheet, tile)
  aperture(f, l, r, b, t, level, recess, french, stair, sheet)
  if (!f.detail) return
  if (stair && style === 'warm') {
    const u = c + 0.618
    if (u + 0.244 < e) {
      f.flat(u - 0.243, u + 0.244, b - 0.057, t + 0.042, 0.032, 0xf5ebd6)
      glass(f, u - 0.179, u + 0.179, b + 0.007, t - 0.018, 0.046, 1)
    }
  }
  if (style === 'garden' || style === 'nest') {
    f.flat(a, e, bottom + 0.056, bottom + 0.074, 0.009, darken(sheet, 0.84))
  }
  if (
    (style === 'glass' && french && !deck && level > 0) ||
    (s.modern && !deck && level > 0 && french && w < 3.73)
  ) {
    f.block(l - 0.083, r + 0.083, b + 0.908, b + 0.942, 0, 0.123, s.iron)
    f.flat(l - 0.069, r + 0.069, b + 0.099, b + 0.129, 0.107, s.iron)
    for (let u = l - 0.042; u < r + 0.079; u += 0.143)
      f.flat(u - 0.012, u + 0.012, b + 0.1, b + 0.919, 0.108, s.iron)
  }
  if (style === 'orla' && tile === -35 && s.primary === f.face) {
    f.rail(l - 0.086, l - 0.017, b - 0.079, t + 0.087, 0.01, 0.101, s.foot)
    f.rail(r + 0.017, r + 0.086, b - 0.079, t + 0.087, 0.01, 0.101, s.foot)
    f.course(l - 0.086, r + 0.086, t, t + 0.088, 0, 0.098, s.foot)
  }
}
