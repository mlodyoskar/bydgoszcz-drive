import { aperture } from './gorzFlatsOpening.js'
import { code } from './gorzFlatsType.js'

// Original perforated botanical screen for Gołębia 67. Merge opaque runs
// into strips. Every cut-out opens onto a separate illuminated backing.
const leaves = [
  [0.16, 0.073, -0.16, 0.128, 0.045],
  [0.249, 0.121, 0.113, 0.146, 0.069],
  [0.48, 0.046, 0.289, 0.091, 0.053],
  [0.66, 0.111, 0.197, -0.072, 0.053],
  [0.323, 0.39, -0.317, 0.048, 0.077],
  [0.274, 0.419, -0.065, 0.194, 0.047],
  [0.298, 0.413, 0.023, 0.228, 0.029],
  [0.333, 0.387, 0.085, 0.244, 0.048],
  [0.42, 0.442, 0.166, 0.146, 0.058],
  [0.453, 0.368, 0.249, 0.038, 0.057],
  [0.64, 0.541, 0.058, 0.112, 0.031],
  [0.675, 0.579, 0.286, 0.029, 0.048],
  [0.487, 0.703, -0.248, 0.159, 0.05],
  [0.564, 0.755, 0.034, 0.137, 0.057],
  [0.69, 0.808, 0.228, -0.091, 0.066],
  [0.384, 0.89, -0.308, 0.054, 0.045],
  [0.388, 0.905, -0.072, 0.114, 0.037],
  [0.548, 0.907, -0.028, 0.105, 0.052],
  [0.566, 0.874, 0.187, 0.035, 0.058],
  [0.74, 0.911, 0.217, 0.044, 0.058],
].map(([x, y, u, v, r]) => ({ x, y, u, v, r, len: Math.hypot(u, v) }))
function perforation(x, y) {
  let stem = Math.abs(y - (0.643 - x * 0.431)) < 0.012 && x < 0.829
  stem ||= Math.abs(y - (0.101 + 0.167 * x - 0.153 * x * x)) < 0.009 && x > 0.13 && x < 0.883
  stem ||= Math.abs(x - (0.478 - 0.75 * y)) < 0.009 && y > 0.11 && y < 0.419
  stem ||= Math.abs(x - (0.255 + 0.494 * y + 0.088 * Math.cos(21 * y))) < 0.009 && y > 0.258
  stem ||= Math.abs(y - (0.817 + 0.121 * Math.sin(x * 5.236))) < 0.009 && x > 0.316
  if (stem) return 1
  for (const q of leaves) {
    const u = x - q.x,
      v = y - q.y
    const p = (u * q.u + v * q.v) / (q.len * q.len)
    if (p < 0 || p > 1) continue
    const h = (v * q.u - u * q.v) / q.len
    const w = Math.sin(p * Math.PI) * q.r
    if (Math.abs(h) < w) {
      const rib = Math.abs(Math.sin(p * 17.81 + Math.abs(h) * 32.4))
      return Math.abs(h) < 0.006 || rib > 0.68 || Math.abs(h) > 0.76 * w ? 1 : 0
    }
  }
  return 0
}
function grille(f, l, r, y, t) {
  const dark = 0x414348,
    v = 0.188
  const w = r - l,
    h = t - y
  if (!f.detail) {
    f.flat(l, r, y, t, v, dark)
    return
  }
  f.flat(l, r, y, t, 0.139, 0xe6e1d4, -19)
  f.side(l, y, t, -0.03, v + 0.026, dark)
  f.side(r, y, t, -0.033, v + 0.026, dark)
  const cols = 65,
    rows = 94
  const du = w / cols,
    dy = h / rows
  for (let j = 0; j < rows; j++) {
    const a = y + j * dy,
      b = a + dy
    let start = l
    for (let i = 0; i < cols; i++) {
      if (!perforation((i + 0.5) / cols, (j + 0.5) / rows)) continue
      const x = l + du * (i + 0.5)
      f.flat(start, x - du * 0.286, a, b, v, dark)
      start = x + du * 0.286
    }
    f.flat(start, r, a, b, v, dark)
    f.flat(l, r, a, a + 0.396 * dy, v + 0.002, dark)
  }
  for (let i = 0; i <= 3; i++) {
    const x = l + (w * i) / 3
    f.block(x - 0.018, x + 0.018, y, t, 0.165, 0.211, 0x575958)
  }
  for (let i = 0; i <= 5; i++) {
    const a = y + (h * i) / 5
    f.course(l, r, a - 0.013, a + 0.019, 0.138, 0.222, 0x5b5e5e)
  }
}
function number(f, x, y) {
  const p = (r, j, v) => f.p(x + r * Math.sin((j * Math.PI) / 12), y + r * Math.cos((j * Math.PI) / 12), v)
  for (let j = 0; j < 24; j++) {
    f.g.quad(p(0.354, j, 0), p(0.354, j + 1, 0), p(0.354, j + 1, 0.091), p(0.354, j, 0.091), 19, 0xcac9c4)
    f.g.tri(p(0, j, 0.092), p(0.354, j, 0.092), p(0.354, j + 1, 0.092), -19, 0xf7f5ee)
  }
  // The white enamel face is distinct from the soft luminous rim.
  for (let j = 0; j < 24; j++) f.g.tri(p(0, j, 0.096), p(0.326, j, 0.096), p(0.326, j + 1, 0.096), 19, 0xfcfbf4)
  code(f, '67', x, y - 0.135, 0.109, 0.266, 0x262527, 0.012)
}
export function nestFront(f, low) {
  if (f.b.index !== 69971 || f.face !== 1) return false
  const { l, h } = f,
    y = 0.183,
    step = (h - y) / 3
  const wall = 0xf5f4f0,
    concrete = 0xc6c5c1,
    trim = 0x5f6264
  for (let k = 0; k < 3; k++) {
    const b = y + k * step,
      t = b + step
    const m = k ? wall : concrete
    for (let j = 0; j < 2; j++) {
      const a = 4.79 * j,
        e = a + 4.79,
        x = j === 0 ? 2.968 : 6.657
      const width = k ? (j ? 0.988 : 2.245) : 0.975
      const start = x - 0.5 * width,
        end = x + 0.5 * width
      const sill = k ? b + 0.165 : b + 0.559,
        lintel = t - 0.579
      f.bay(a, e, k ? b : low, t, start, end, sill, lintel, m, -37)
      aperture(f, start, end, sill, lintel, k, 0, k > 0, false, m)
      if (f.detail) {
        f.rail(start - 0.056, start - 0.012, sill - 0.022, lintel + 0.044, 0, 0.056, trim)
        f.rail(end + 0.012, end + 0.056, sill - 0.022, lintel + 0.044, 0, 0.056, trim)
        f.course(start - 0.05, end + 0.05, sill - 0.054, sill + 0.019, 0.014, 0.096, trim)
        if (k) f.flat(start, end, sill + 0.653, sill + 0.716, -0.113, 0x484c4e)
      }
    }
    f.fill(9.58, l, k ? b : low, t, m, -37)
    if (k) f.flat(0, l, b - 0.049, b + 0.008, 0.017, 0x8c8f93)
  }
  f.course(0, l, h - 0.124, h + 0.036, -0.02, 0.087, trim)
  f.fill(0, l, h - 0.454, h - 0.418, 0x9f9e9b, -37, 0.019)
  grille(f, 9.852, l + 1.939, y + step - 0.057, h - 0.277)
  if (f.detail) number(f, l - 0.681, y + step - 0.677)
  return true
}
