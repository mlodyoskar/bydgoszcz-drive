import { soffit, privacy, geraniums } from './gorzFlatsRelief.js'
import { estateAwning } from './gorzFlatsEstate.js'
import { balconyLife } from './fenestraDomestic.js'
import { bush } from './wood.js'
import { cedarCorner } from './gorzFlatsCorner.js'
import { darken } from './fenestraForm.js'
import { clamp } from './util.js'
const covers = [0x8c433c, 0x535f41, 0xb7b2a1, 0x7d695b, 0x415944, 0x856c44, 0x928879, 0x755249, 0x4c5858]
const flowers = [0xc75c54, 0xc3b36a, 0xe9ddd5, 0xb53652, 0xab312b]
function clear(f, l, r, y, Y, d, col, side = false) {
  const panes = f.g.panes
  if (!panes) {
    if (!side) f.flat(l, r, y, Y, d, col)
    else f.side(l, y, Y, r, d, col)
    return
  }
  const b = panes.base
  panes.base = f.g.base
  if (side) panes.quad(f.p(l, y, r), f.p(l, y, d), f.p(l, Y, d), f.p(l, Y, r), 19, col)
  else panes.quad(f.p(l, y, d), f.p(r, y, d), f.p(r, Y, d), f.p(l, Y, d), 19, col)
  panes.base = b
}
function slant(f, a, e, y, Y, d, w, m) {
  const l = Math.hypot(e - a, Y - y),
    u = (w * (Y - y)) / l,
    v = (w * (e - a)) / l
  f.g.quad(f.p(a - u, y + v, d), f.p(a + u, y - v, d), f.p(e + u, Y - v, d), f.p(e - u, Y + v, d), 19, m)
}
function furniture(f, plants, l, r, y, d, seed) {
  const x = l + 0.58,
    s = f.s
  if ((seed % 8 === 1 || seed % 9 === 6) && r - l > 1.3) {
    const count = r - l > 2.92 && seed % 3 === 0 ? 2 : 1
    for (let i = 0; i < count; i++) {
      const u = (seed % 2 ? l + 0.58 : r - 0.58) + (seed % 2 ? i : -i) * 0.81
      geraniums(f, plants, u, y, d, seed + i, flowers[seed % flowers.length])
    }
  } else if (seed % 7 === 0 && d > 1.15 && r - l > 1.37 && plants) {
    const u = r - 0.42,
      v = d - 0.364
    f.block(u - 0.164, u + 0.164, y, y + 0.312, v - 0.171, v + 0.171, s.modern ? 0x595852 : 0x9f6251)
    const [X, , Z] = f.p(u, y, v)
    bush(plants, X, f.g.base + y + 0.242, Z, 0.742, 0.888, 4, 0xcfd2af, seed)
  } else if (seed % 9 === 4 && d > 1.12 && r - l > 2.065) {
    const v = d - 0.419
    const p = f.p(x, y, v)
    f.g.pole(p[0], p[2], y, y + 0.671, 0.057, 0.032, 0x6a645c, 5)
    f.g.pole(p[0], p[2], y + 0.671, y + 0.711, 0.318, 0.32, 0xc39c6f, 8)
    const j = x + 0.661
    f.block(j - 0.18, j + 0.18, y + 0.368, y + 0.429, v - 0.15, v + 0.173, 0xb5a991)
    f.side(j + 0.153, y + 0.42, y + 0.853, v - 0.166, v + 0.176, 0xd3cdbf, j + 0.256)
    f.side(j - 0.146, y, y + 0.394, v - 0.15, v + 0.155, 0x625e56)
    f.side(j + 0.141, y, y + 0.394, v - 0.15, v + 0.155, 0x625e56)
  } else if (seed % 17 === 2 && !s.modern && d > 0.82) {
    f.block(l + 0.069, l + 0.782, y + 0.119, y + 0.627, 0.117, 0.448, 0xddd9cd)
    f.flat(l + 0.141, l + 0.534, y + 0.168, y + 0.572, 0.454, 0x625f56)
    for (let j = 0; j < 5; j++)
      f.flat(l + 0.16, l + 0.516, y + 0.198 + j * 0.076, y + 0.224 + j * 0.076, 0.463, 0xc8c6b7)
    f.flat(l + 0.601, l + 0.73, y + 0.473, y + 0.561, 0.462, 0x3e6081)
  }
}
export function balcony(f, plants, span, bottom, top, level, count, shade) {
  const s = f.s,
    seed = (f.b.index * 41 + f.face * 31 + level * 13 + Math.floor(span.start * 17)) % 1723
  if (f.b.index === 36528 && (f.face === 2 || (f.face === 3 && span.index === 0))) {
    cedarCorner(f, span, bottom, top, level, count)
    return
  }
  const raw = span.depth
  const d = clamp(raw - (s.panel ? span.setback : 0), 0.568, 2.25)
  const inset = span.flush ? 0.024 : s.panel ? 0.057 : 0.118
  const a = span.start + inset,
    e = span.end - inset,
    w = e - a
  if (w < 1.035) return
  const l = a + 0.071,
    r = e - 0.071,
    y = bottom + 0.065,
    t = y + 1.046,
    edge = d - 0.069
  const theme = s.rail
  const line = s.iron,
    light = s.modern ? 0xf9f8f6 : 0xddd9cd
  const canopy = theme === 'box' && (level + span.index) % 2 === 1
  const opaque = theme === 'wood' && level > 0 && level < count - 1 && (s.site !== 'timber' || f.face === 0)
  const boxed = s.estate ? s.estate.style === 'box' : s.panel && w > 2.98 && theme !== 'iron'
  const under = s.site === 'gerson' ? 0xb9a382 : darken(light, 0.67)
  const slab = s.site === 'orla' ? 0x454244 : opaque ? 0xc68a62 : s.panel ? darken(s.accent, 0.94) : light
  f.block(a, e, bottom - 0.148, y, -0.021, d, slab, light, under)
  f.flat(a, e, bottom - 0.192, bottom - 0.151, d - 0.012, 0x5d5b59)
  if (f.detail && shade && !span.setback) soffit(f, shade, a, e, bottom, d)
  if (opaque) {
    const div = s.site === 'jaskolcza' && w > 5.5 ? e - w * 0.286 : e
    f.fill(a, div, bottom - 0.148, t, s.accent, -33, d + 0.024)
    f.boards(0.012, d + 0.019, bottom - 0.147, t, a, true)
    f.boards(0.012, d + 0.019, bottom - 0.147, t, e, true)
    if (div < e) f.flat(div, e, y + 0.035, t - 0.046, d, 0xd4d8d1)
    f.course(a, e, t - 0.021, t + 0.014, d - 0.121, d + 0.035, 0x6c5a4b)
    return
  }
  if (!f.detail) {
    if (theme === 'smoke' || theme === 'carbon') f.flat(l, r, y + 0.041, t - 0.039, edge, 0x526065)
    else if (theme !== 'steel')
      f.flat(l, r, y + 0.083, t - 0.129, edge, s.modern ? 0xacb9bc : darken(s.accent, 0.71))
    f.flat(l, r, t - 0.051, t, edge + 0.014, line)
    f.side(l, y, t, 0.02, edge, line)
    f.side(r, y, t, 0.02, edge, line)
    return
  }
  const smoked = theme === 'smoke' || theme === 'carbon'
  const glass = smoked || theme === 'box' || theme === 'clear'
  const frosted = theme === 'frosted'
  const cross = theme === 'cross'
  if (s.estate && level === count - 1 && s.estate.style !== 'crest') estateAwning(f, a, e, top, d)
  if (canopy) {
    f.block(a - 0.01, a + 0.153, y, top, 0.02, d + 0.019, light)
    f.block(e - 0.153, e + 0.01, y, top, 0.02, d + 0.019, light)
    f.block(a, e, top - 0.187, top, -0.02, d + 0.028, light)
  }
  if (boxed) {
    f.side(a, bottom - 0.125, top - 0.032, -0.023, d - 0.064, s.accent)
    f.side(e, bottom - 0.125, top - 0.032, -0.023, d - 0.064, s.accent)
    f.flat(a - 0.042, a + 0.071, y, top - 0.028, d - 0.058, s.accent)
    f.flat(e - 0.071, e + 0.042, y, top - 0.028, d - 0.058, s.accent)
    if (level === count - 1) f.block(a, e, top - 0.167, top - 0.039, 0, d - 0.031, s.accent)
  } else {
    for (const u of [l, r]) {
      f.side(u, t - 0.043, t, 0.007, edge + 0.024, line)
      f.side(u, y + 0.08, y + 0.113, 0.015, edge, line)
      if (glass) clear(f, u, 0.08, y + 0.107, t - 0.061, edge - 0.025, smoked ? 0x384551 : 0x849b9f, true)
      else if (frosted) f.side(u, y + 0.105, t - 0.084, 0.05, edge - 0.03, 0xb8c1be)
      else if (theme === 'horiz') {
        for (let i = 1; i <= 5; i++) f.side(u, y + 0.092 + i * 0.142, y + 0.126 + i * 0.142, 0.02, edge, line)
      } else {
        for (let v = 0.127; v < edge - 0.064; v += 0.145) f.side(u, y + 0.091, t - 0.019, v, v + 0.025, line)
      }
    }
  }
  if (s.site === 'strzelecka' && canopy) {
    const u = (span.index + level) % 4 === 1 ? l : r
    const side = u === l ? a - 0.015 : e + 0.015
    for (let b = y + 0.061; b < top - 0.224; b += 0.116) {
      f.side(side, b, b + 0.078, 0.052, d - 0.089, 0xc29d71, side + 0.013)
      f.flat(side - 0.027, side + 0.027, b, b + 0.078, d - 0.082, 0x9e7547)
    }
    for (let v of [0.137, d - 0.146]) f.side(side, y + 0.018, top - 0.212, v - 0.015, v + 0.018, 0x68524a)
    f.block(a + 0.054, e - 0.054, top - 0.198, top - 0.156, 0.478, d - 0.081, 0xebe6d9)
  }
  if (s.site === 'garden' && f.retail && w > 5.213) {
    const u = span.index % 2 ? a : e - 0.562
    const color = 0xfcfbf8
    f.block(u, u + 0.567, y - 0.102, top - 0.104, -0.082, d + 0.016, color, color, 0xb6b0a7)
    f.flat(u, u + 0.568, y + 0.099, y + 0.138, d + 0.021, 0xa9a89f)
    if (level > 1) f.flat(u, u + 0.568, top - 0.303, top - 0.278, d + 0.029, 0xd1cdc9)
    if (span.index % 3 === 0) {
      const l = span.start + 0.313,
        r = l + 0.299
      f.fill(l, r, y + 0.014, top - 0.129, 0x866548, -33, d - 0.098)
      f.side(l, y + 0.018, top - 0.126, -0.038, d - 0.064, 0x8f684c)
      f.side(r, y + 0.018, top - 0.126, -0.038, d - 0.064, 0x765540)
    }
  }
  // Main rail, welded balusters and clipped glass panels.
  f.course(l - 0.029, r + 0.029, t - 0.046, t, edge - 0.027, edge + 0.031, line)
  f.flat(l, r, y + 0.064, y + 0.094, edge, line)
  const pieces = Math.max(1, Math.round((r - l) / (smoked ? 1.54 : cross ? 1.16 : 1.41)))
  for (let j = 0; j <= pieces; j++) {
    const u = l + ((r - l) * j) / pieces
    f.flat(u - 0.022, u + 0.022, y, t, edge + 0.028, line)
    f.side(u + 0.018, y, t, edge - 0.022, edge + 0.026, darken(line, 0.78))
    if (j === pieces) break
    const L = u + 0.019,
      R = u + (r - l) / pieces - 0.019
    if (glass) {
      clear(f, L, R, y + 0.078, t - 0.05, edge - 0.019, smoked ? 0x3a4855 : 0x90a7ac)
      if (smoked) f.flat(L, R, y + 0.107, t - 0.034, edge - 0.028, 0x48515a)
    } else if (s.estate && theme === 'panel') {
      if (s.estate.style === 'box' && (span.index % 2 ? j < pieces / 2 : j >= pieces / 2)) {
        const bars = Math.max(2, Math.floor((R - L) / 0.146))
        for (let k = 1; k < bars; k++) {
          const u = L + ((R - L) * k) / bars
          f.flat(u - 0.012, u + 0.012, y + 0.088, t - 0.04, edge, line)
        }
      } else {
        const paint = f.b.index === 4751 && span.index % 3 === 2 ? 0xb33832 : s.estate.rail
        f.fill(L, R, y + 0.073, t - 0.103, paint, -37, edge + 0.038)
        f.course(L, R, t - 0.105, t - 0.074, edge, edge + 0.052, line)
      }
    } else if (frosted || theme === 'panel') {
      f.flat(
        L,
        R,
        y + 0.095,
        t - 0.125,
        edge - 0.02,
        frosted ? 0xd4dbd8 : seed % 4 === 0 ? 0xc4c6bf : darken(s.accent, 0.89),
      )
    } else if (cross) {
      f.flat(L, R, y + 0.063, t - 0.157, edge - 0.023, 0xb89678)
      slant(f, L, R, y + 0.094, t - 0.129, edge + 0.017, 0.023, line)
      slant(f, L, R, t - 0.129, y + 0.094, edge + 0.017, 0.023, line)
      f.flat(L, R, t - 0.131, t - 0.084, edge + 0.018, line)
    } else if (theme === 'iron' && j % 2 === 0 && s.walk) {
      f.flat(L, R, y + 0.084, t - 0.131, edge - 0.022, seed % 3 === 0 ? 0xa48970 : 0x8d9394)
    } else if (theme === 'horiz') {
      for (let b = 1; b <= 5; b++) f.flat(L, R, y + 0.14 + b * 0.138, y + 0.173 + b * 0.138, edge + 0.012, line)
    } else {
      const rods = Math.round((R - L) / 0.137)
      for (let k = 1; k < rods; k++) {
        const x = L + ((R - L) * k) / rods
        f.flat(x - 0.011, x + 0.011, y + 0.087, t - 0.044, edge + 0.014, line)
      }
    }
  }
  if (theme === 'canvas' && seed % 5 < 3) {
    const color = covers[seed % covers.length],
      high = t - 0.116 - 0.178 * (seed % 3)
    f.flat(l + 0.034, r - 0.032, y + 0.071, high, edge + 0.037, color)
    f.flat(l + 0.029, r - 0.024, high, high + 0.022, edge + 0.042, darken(color, 0.76))
    for (let a = l + 0.083; a < r - 0.04; a += 0.39)
      f.flat(a - 0.009, a + 0.009, high - 0.036, high + 0.016, edge + 0.047, 0xcecbb8)
  }
  if (theme === 'horiz' && s.site === 'taupe') {
    f.flat(l, r, y + 0.036, t - 0.064, edge - 0.023, (span.index + level) % 3 === 1 ? 0xa8b579 : 0x9aa095)
  }
  if (s.site === 'aviary' && (level + span.index) % 3 === 1) {
    const u = level % 2 ? 0.34 : 0.66,
      x = l + (r - l) * u
    f.fill(x - 0.531, x + 0.531, y, top - 0.119, s.accent, -33, d + 0.046)
    for (let z = y + 0.137; z < top - 0.161; z += 0.163)
      f.flat(x - 0.531, x + 0.531, z, z + 0.016, d + 0.051, 0x77523c)
  }
  if (w > 1.68 && level <= 5) {
    privacy(f, l, r, y, edge, seed)
    furniture(f, plants, l, r, y, edge, seed)
    if (level && !canopy) balconyLife(f, l, r, y, edge, seed)
  }
}
