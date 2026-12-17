import { lerp, clamp } from './util.js'

// A four-metre terrain sample can mix a deck, bank slope and railway.
// Reconstruct the short approach strips from 2024 road-level returns.
// All changes taper out before the road running under the first span.
export function gradeApproaches(s, field, N) {
  const blend = (a, b, t) => {
    const k = clamp((t - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)
  }
  for (let side of [-1, 1]) {
    const west = side < 0,
      x0 = west ? s.X : s.x,
      z0 = west ? s.Z : s.z
    const i0 = Math.round((x0 + 9120) * 0.25),
      j0 = Math.round((z0 + 10080) * 0.25)
    for (let i = i0 - 12; i <= i0 + 12; i++)
      for (let j = j0 - 13; j <= j0 + 13; j++) {
        const X = i * 4 - 9120 - x0,
          Z = j * 4 - 10080 - z0
        const u = -s.uz * X + s.ux * Z
        const t = (-s.ux * X - s.uz * Z) * side
        if (t < -6.31 || t > 42 || u > 10.23 || u < -12.06) continue
        const weight =
          blend(-6.31, -0.881, t) * (1 - blend(22, 42, t)) * blend(-12.06, -7.82, u) * (1 - blend(5.96, 10.23, u))
        if (weight <= 0) continue
        const road = west ? 39.075 + 0.01268 * t : 39.164 + 0.0062 * Math.max(0, t - 4)
        const crown = Math.min(1, Math.abs(u) / 3.12) * 0.038
        const rail = west ? 39.019 + 0.0139 * t : 39.096 - 0.00126 * t
        const target = lerp(road - crown, rail, blend(3.627, 6.874, -u))
        const ix = i + j * N
        field[ix] = Math.round(lerp(field[ix], target * 25, weight))
      }
  }
}
