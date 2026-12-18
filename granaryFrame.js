import earcut from 'earcut'
import { rng } from './util.js'

// Dimensions inside each wall are local metres. The external mapping keeps
// the four surveyed corners of each store, including the skew on Grodzka.
export function workshop(g, point, width, detail, id, shade) {
  const roll = rng(id)
  const iron = 0x383335,
    black = 0x211c1a,
    edge = 0x635247
  const field = 768 + 128 * (id % 4) + (id % 29) * 0.57
  function flat(x, X, y, Y, z, tint, tile = 19, u = 1, v = 1, v0 = 0, u0 = 0) {
    if (X - x < 0.0004 || Y - y < 0.0004) return
    g.quad(point(x, y, z), point(X, y, z), point(X, Y, z), point(x, Y, z), tile, tint, u, v, v0, u0)
  }
  function cap(x, X, y, z, Z, tint) {
    g.quad(point(x, y, z), point(X, y, z), point(X, y, Z), point(x, y, Z), 19, tint)
  }
  function cheek(x, y, Y, z, Z, tint) {
    g.quad(point(x, y, z), point(x, y, Z), point(x, Y, Z), point(x, Y, z), 19, tint)
  }
  // Earcut the actual outline and reveals. Plaster UVs follow the same
  // courses across each hole and drive the close-range mineral relief.
  function wall(outline, holes, tint, tile = -37) {
    const plaster = tile === -37
    const uv = [],
      starts = []
    for (const ring of [outline, ...holes]) {
      if (uv.length) starts.push(uv.length / 2)
      for (const [x, y] of ring) uv.push(x, y)
    }
    for (const i of earcut(uv, starts)) {
      const x = uv[i * 2],
        y = uv[i * 2 + 1]
      g.v(point(x, y, 0), x / (plaster ? 4.7 : 2.156) + field, y / (plaster ? 3.8 : 2.47), tint, tile)
    }
  }

  // Wood fibres run parallel to a beam, including the braces. Distinct
  // depths keep rails, vertical posts and iron anchors from sharing a plane.
  function timber(x, y, X, Y, b = 0.164, z = 0.078, tint) {
    const dx = X - x,
      dy = Y - y,
      L = Math.hypot(dx, dy)
    if (L < 0.012) return
    const c = tint ?? [0x69717d, 0x57595c, 0x5c636f, 0x75797c, 0x606468][Math.floor(roll() * 5)]
    const u = (dy * b * 0.5) / L,
      v = (dx * b * 0.5) / L
    const A = point(x + u, y - v, z),
      B = point(X + u, Y - v, z),
      C = point(X - u, Y + v, z),
      D = point(x - u, y + v, z)
    const phase = roll()
    g.quad(A, D, C, B, -33, c, 0.043, L / 2.68, phase, 0.003 + 0.05 * Math.floor(roll() * 20))
    if (!detail) return
    g.quad(point(x + u, y - v, -0.005), point(X + u, Y - v, -0.005), B, A, 19, black)
    g.quad(D, C, point(X - u, Y + v, -0.005), point(x - u, y + v, -0.005), 19, dy > 0 ? 0x42322b : edge)
  }
  function strap(x, y, X, Y, b = 0.057, z = 0.132, c = iron) {
    const h = Math.hypot(X - x, Y - y)
    if (h < 0.005) return
    const u = ((Y - y) * b * 0.5) / h,
      v = ((X - x) * b * 0.5) / h
    g.quad(point(x + u, y - v, z), point(X + u, Y - v, z), point(X - u, Y + v, z), point(x - u, y + v, z), 19, c)
  }

  // Arch segments are shared by the wall cutout, the barrel of the
  // reveal and the surface beneath it. Straight openings use four points.
  function opening(x, X, y, Y, rise = 0) {
    const n = rise > 0 ? (detail ? 10 : 4) : 1
    const outline = [
      [x, y],
      [X, y],
    ]
    for (let j = 0; j <= n; j++) {
      const a = 1 - (2 * j) / n
      outline.push([x + (X - x) * (a + 1) * 0.5, Y - rise * a * a])
    }
    return outline
  }
  function recess(outline, back, tile, tint, u = 0.996, v = 0.996) {
    const [x, y] = outline[0],
      X = outline[1][0],
      Y = outline[outline.length - 1][1]
    flat(x, X, y, Y, back, tint, tile, u, v, 0.002, 0.002)
    for (let i = 0; i < outline.length; i++) {
      const [a, b] = outline[i],
        [c, h] = outline[(i + 1) % outline.length]
      g.quad(
        point(a, b, 0),
        point(c, h, 0),
        point(c, h, back),
        point(a, b, back),
        19,
        i === 0 ? 0x65554b : 0x49372c,
      )
      if (i > 1 && i < outline.length - 1 && outline.length > 4)
        g.tri(point(a, b, back), point(c, h, back), point((x + X) * 0.5, Y, back), 19, black)
    }
  }

  function light(holes, x, X, y, Y, type = 'pane') {
    const w = X - x,
      h = Y - y,
      mid = (x + X) / 2
    if (w < 0.18 || h < 0.18) return
    const frame = opening(x, X, y, Y)
    const dim = type === 'vent',
      pale = type === 'sky' || type === 'cargo'
    const tint = dim
      ? 0x2a2119
      : pale
        ? 0x9caab1
        : type === 'grate'
          ? 0x48525b
          : roll() < 0.45
            ? 0x65818e
            : 0x83979f
    if (!detail) {
      flat(x - 0.033, X + 0.033, y - 0.042, Y + 0.053, 0.017, black)
      flat(x + 0.016, X - 0.016, y + 0.035, Y - 0.035, 0.039, tint, dim ? 19 : -21, 0.996, 0.996, 0.002, 0.002)
      return
    }
    holes.push(frame)
    const z = -0.114
    recess(frame, z, dim ? 19 : -21, tint)
    for (const a of [x, X]) flat(a - 0.037, a + 0.036, y - 0.043, Y + 0.039, z + 0.016, black)
    flat(x, X, Y - 0.051, Y, z + 0.018, black)
    flat(x, X, y, y + 0.056, z + 0.015, 0x463829)
    // Window ironwork sits in the reveal. Narrow silver-grey borders
    // along the wood catch light against the dark jambs.
    if (dim) {
      for (let v = y + 0.075; v < Y - 0.02; v += 0.102) {
        flat(x, X, v - 0.068, v, 0.012, 0x483a32)
        flat(x, X, v, v + 0.016, 0.017, 0x756153)
      }
    } else if (type === 'grate') {
      for (let u = x + 0.101; u < X; u += 0.136) flat(u - 0.019, u + 0.019, y, Y, -0.048, iron)
      for (let v = y + 0.153; v < Y; v += 0.214) flat(x, X, v, v + 0.024, -0.042, iron)
    } else if (type === 'cross') {
      flat(mid - 0.023, mid + 0.023, y, Y, z + 0.023, black)
      flat(x, X, y + h * 0.51, y + h * 0.51 + 0.042, z + 0.026, black)
    } else if (type === 'cargo') {
      flat(x + 0.024, x + 0.067, y, Y, z + 0.024, 0x796c5c)
      flat(X - 0.068, X - 0.026, y, Y, z + 0.025, 0x796c5c)
      for (const a of [y + 0.142, Y - 0.167]) {
        flat(x, X, a - 0.062, a + 0.017, z + 0.033, black)
        flat(x, X, a + 0.018, a + 0.035, z + 0.034, 0x745a4a)
      }
      if (roll() < 0.34 || y < 3.12)
        for (let k = 0; k < 6; k++)
          flat(x + 0.059, X - 0.059, y + 0.205 + k * 0.063, y + 0.225 + k * 0.063, z + 0.021, 0x3e3a34)
    }
    cap(x - 0.043, X + 0.043, y - 0.025, -0.123, 0.133, 0x59493c)
    flat(x - 0.047, X + 0.047, y - 0.079, y - 0.024, 0.133, 0x42342d)
    flat(x - 0.047, X + 0.047, y - 0.041, y - 0.024, 0.136, 0x816952)
    cap(x, X, Y, -0.11, 0.046, black)
    contact(x - 0.109, X + 0.109, y - 0.038, 0.17)
  }
  function gate(holes, x, X, y, Y, kind = 'gate', rise = 0.13) {
    const outline = opening(x, X, y, Y, rise)
    const w = X - x,
      mid = (x + X) * 0.5
    holes.push(outline)
    const z = detail ? -0.178 : -0.037
    const grille = kind === 'grate',
      signage = kind === 'museum'
    const tint = grille ? 0x4a5050 : signage ? 0x8c8990 : 0x948880
    recess(outline, z, grille ? -22 : -33, tint, w * 0.306, (Y - y) * 0.307)
    if (!detail) return
    for (let i = 2; i < outline.length - 1; i++) {
      const [a, b] = outline[i],
        [c, h] = outline[i + 1]
      strap(a, b, c, h, 0.036, 0.008, 0x776553)
      if (grille) strap(a, b + 0.052, c, h + 0.052, 0.091, 0.023, i % 2 ? 0x89553e : 0x704638)
    }
    const lintel = Y - rise
    for (const a of [x, X]) {
      flat(a - 0.027, a + 0.027, y, lintel, z + 0.021, black)
      cheek(a, y, lintel, z - 0.012, 0.031, 0x514136)
    }
    flat(x, X, lintel - 0.066, lintel, z + 0.029, black)
    if (grille) {
      for (let u = x + 0.084; u < X; u += 0.129) flat(u - 0.012, u + 0.012, y, lintel, z + 0.071, iron)
      for (let v = y + 0.154; v < lintel; v += 0.164) flat(x, X, v, v + 0.027, z + 0.079, iron)
      for (const a of [x, X]) {
        const offset = a === x ? -0.024 : 0.024
        flat(a + offset - 0.035, a + offset + 0.035, y, lintel, 0.014, 0xcda382, -31, 0.039, (lintel - y) * 0.48)
      }
      contact(x - 0.064, X + 0.064, y - 0.043, 0.123)
    } else {
      flat(mid - 0.023, mid + 0.023, y, lintel, z + 0.022, black)
      for (let j = 1; j < 10; j++) {
        const u = x + (w * j) / 10
        flat(u - 0.005, u + 0.006, y + 0.08, lintel - 0.066, z + 0.016, black)
      }
      flat(x, X, y, y + 0.091, z + 0.019, 0x272323)
      // Tall double leaves on the street have a second pair of shutters
      // held between iron straps. The river loading doors are shorter.
      const tall = lintel - y > 4.1
      const straps = tall ? [y + 0.31, y + 2.013, y + 2.64, lintel - 0.334] : [y + 0.28, lintel - 0.28]
      if (tall) {
        flat(x, X, y + 2.284, y + 2.498, z + 0.051, iron)
        flat(x, X, y + 2.46, y + 2.499, z + 0.057, 0x65594f)
      }
      for (const sign of [-1, 1]) {
        const u = mid + sign * w * 0.473
        for (const v of straps) {
          const e = u - sign * w * 0.292
          strap(u, v, e, v, 0.068, z + 0.031, 0x19191b)
          for (let t of [0.18, 0.47, 0.86]) {
            const a = u + t * (e - u)
            flat(a - 0.013, a + 0.013, v - 0.014, v + 0.012, z + 0.037, 0x8e7c68)
          }
          strap(e + 0.028, v - 0.042, e - 0.028, v + 0.042, 0.041, z + 0.033)
          strap(e - 0.028, v - 0.042, e + 0.028, v + 0.042, 0.041, z + 0.034)
          flat(u - 0.026, u + 0.026, v - 0.091, v + 0.091, z + 0.035, black)
          g.bar(point(u, v - 0.063, z + 0.056), point(u, v + 0.076, z + 0.056), 0.024, iron, 4)
        }
      }
      flat(mid + 0.049, mid + 0.151, y + 0.872, y + 1.116, z + 0.024, iron)
      flat(mid + 0.087, mid + 0.114, y + 0.915, y + 0.96, z + 0.038, black)
      g.bar(point(mid + 0.094, y + 1.062, z + 0.068), point(mid + 0.248, y + 1.057, z + 0.068), 0.019, 0xb8a080, 5)
      if (signage) {
        for (const u of [mid - w * 0.202, mid + w * 0.202]) {
          for (let t = 0; t < 4; t++) {
            const a = t * Math.PI * 0.5,
              b = a + Math.PI * 0.5
            g.tri(
              point(u, y + 1.277, z + 0.014),
              point(u + Math.cos(a) * 0.176, y + 1.277 + Math.sin(a) * 0.312, z + 0.014),
              point(u + Math.cos(b) * 0.176, y + 1.277 + Math.sin(b) * 0.312, z + 0.014),
              -21,
              0x84959c,
            )
          }
          for (const s of [-1, 1])
            strap(u - s * 0.101, y + 1.081, u + s * 0.101, y + 1.464, 0.018, z + 0.018, black)
        }
      }
    }
    cap(x - 0.017, X + 0.017, y, z, 0.144, 0x857663)
    flat(x - 0.018, X + 0.018, y - 0.103, y, 0.143, 0x665947)
  }
  // Pooled slope-following shadow geometry also holds the narrow strips
  // beneath dry stone sills and overhangs. Keep it anchored to the datum.
  function contact(x, X, y, drop, deep = false) {
    if (!detail || !shade) return
    const { base, drape } = shade
    shade.drape = null
    shade.base = g.base
    try {
      shade.quad(
        point(x, y - drop, 0.006),
        point(X, y - drop, 0.006),
        point(X, y, 0.006),
        point(x, y, 0.006),
        19,
        0xffffff,
        0.445,
        deep ? 0.235 : 0.169,
        0.012,
        0.277,
      )
    } finally {
      shade.drape = drape
      shade.base = base
    }
  }
  function pin(x, y, diagonal = false) {
    if (!detail) return
    if (diagonal) {
      strap(x - 0.176, y - 0.237, x + 0.176, y + 0.237, 0.042, 0.148, iron)
      strap(x - 0.176, y + 0.237, x + 0.176, y - 0.237, 0.041, 0.15, iron)
    } else strap(x - 0.019, y - 0.279, x + 0.021, y + 0.164, 0.048, 0.134, iron)
    flat(x - 0.047, x + 0.042, y - 0.045, y + 0.036, 0.163, 0x201e1e)
    flat(x - 0.032, x + 0.031, y + 0.021, y + 0.038, 0.166, 0x837363)
  }
  return {
    g,
    point,
    width,
    detail,
    flat,
    cap,
    cheek,
    opening,
    recess,
    light,
    gate,
    timber,
    strap,
    pin,
    wall,
    contact,
  }
}
