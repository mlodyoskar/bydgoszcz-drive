import { tuft, sprays } from './wood.js'
import { rng } from './util.js'
// Feathered contact where the slab meets its wall. Both quads use the
// existing blob batch. Street shadows follow the slope, balcony slabs don't.
export function soffit(f, shade, a, e, y, d) {
  const { base, drape } = shade
  shade.drape = null
  shade.base = f.g.base
  const p = (u, h, v) => f.p(u, y + h, v)
  try {
    shade.quad(
      p(a - 0.123, -0.934, 0.007),
      p(e + 0.123, -0.934, 0.007),
      p(e + 0.074, -0.116, 0.007),
      p(a - 0.074, -0.116, 0.007),
      19,
      0xffffff,
      0.646,
      0.225,
      0.012,
      0.177,
    )
    shade.quad(
      p(a, -0.154, d * 0.91),
      p(e, -0.154, d * 0.91),
      p(e, -0.154, 0.004),
      p(a, -0.154, 0.004),
      19,
      0xffffff,
      0.538,
      0.173,
      0.018,
      0.231,
    )
  } finally {
    shade.base = base
    shade.drape = drape
  }
  f.flat(a, e, y + 0.018, y + 0.047, d + 0.007, 0x918b81)
}

// Individual wicker privacy mats, woven over the inner face of the steel
// rail. The joinery remains in front of the mat, including the end posts.
const woven = [0xffedc8, 0xead6c3, 0xc3b9ab, 0xeecf9e]
export function privacy(f, a, e, y, d, seed) {
  const pillar = f.s.rail
  if (pillar !== 'steel' && pillar !== 'horiz' && !(pillar === 'iron' && !f.s.walk)) return
  if (f.s.site === 'taupe' || seed % 5 > 0) return
  const w = Math.min(e - a, 4.66)
  const l = (seed % 2 ? a : e - w) + 0.016,
    r = l + w - 0.032
  const h = y + 0.798 + (seed % 4) * 0.045
  const tint = woven[seed % woven.length]
  f.flat(l, r, y + 0.082, h, d - 0.032, tint, -33, (r - l) * 1.62, 0.533, 0.015, 0.029)
  f.flat(l, r, h - 0.018, h, d - 0.024, 0x846a54)
  f.flat(l, r, y + 0.092, y + 0.117, d - 0.021, 0x816451)
  for (let u = l + 0.06; u < r; u += 0.45) f.flat(u - 0.009, u + 0.004, h - 0.088, h + 0.007, d - 0.017, 0x665549)
}

// Bottom tray, steel hooks over the horizontal rail and trailing ivy.
export function flowerBox(f, plants, x, y, d, seed, tint) {
  const b = y + 0.884,
    v = d + 0.21,
    metal = f.s.iron
  f.g.quad(
    f.p(x - 0.309, b, v - 0.052),
    f.p(x + 0.309, b, v - 0.052),
    f.p(x + 0.343, b + 0.17, v),
    f.p(x - 0.343, b + 0.17, v),
    19,
    0x985e41,
  )
  f.course(x - 0.365, x + 0.365, b + 0.15, b + 0.19, v - 0.188, v + 0.016, 0x814936, 0x653c2d)
  f.lip(x - 0.31, x + 0.31, b, v - 0.206, v - 0.05, 0x684433)
  f.flat(x - 0.31, x + 0.31, b, b + 0.17, v - 0.191, 0x83533d)
  for (const sign of [-1, 1]) {
    const u = x + sign * 0.309
    f.g.quad(
      f.p(u, b, v - 0.193),
      f.p(u, b, v - 0.052),
      f.p(x + sign * 0.343, b + 0.166, v),
      f.p(x + sign * 0.343, b + 0.166, v - 0.193),
      19,
      0x764834,
    )
    const z = x + sign * 0.218
    f.lip(z - 0.016, z + 0.016, b - 0.008, d, v - 0.024, metal)
    f.flat(z - 0.016, z + 0.016, b - 0.009, b + 0.152, v - 0.025, metal)
    f.side(z, b - 0.009, b + 0.167, d + 0.014, d + 0.043, metal)
  }
  if (!plants) return
  const rand = rng(seed * 763 + 25)
  const angle = Math.atan2(f.uz, f.ux)
  // The flowering sprays occupy their existing atlas cells. Group
  // blooms by household, with occasional white heads among red flowers.
  const species = seed % 7 === 0 ? 4 : 5
  for (let i = -1; i <= 1; i++) {
    const [X, , Z] = f.p(x + i * 0.247, b, v - 0.069)
    sprays(
      plants,
      X,
      f.g.base + b + 0.143,
      Z,
      0.392 + rand() * 0.082,
      0.291 + rand() * 0.101,
      i === 1 && seed % 5 === 1 ? 4 : species,
      tint,
      seed + i,
    )
    const [a, , z] = f.p(x + i * 0.225, b, v + 0.039)
    tuft(
      plants,
      a,
      f.g.base + b - 0.024 - rand() * 0.103,
      z,
      0.319,
      0.35,
      4,
      angle + rand() * 0.43 - 0.19,
      0xc0e1a3,
      0.029,
      0.354,
    )
  }
}
