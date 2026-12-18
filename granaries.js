import { lerp } from './util.js'
import { workshop } from './granaryFrame.js'
import { section, slope } from './granaryRoof.js'
import { gabledStore, grodzka } from './museumBay.js'
import { eaves, museum, longWall } from './granarySides.js'

// From the Brda, Grodzka 11 is on the left and the Dutch granary on
// the right. Interpolate all four surveyed corners independently. Nothing
// outside the existing footprint is added to the collision grid.
export function granary(g, b, detail, shade) {
  const p = b[3],
    central = b.index === 37420,
    round = b.index === 64448
  const shape = section(round, central)
  const P = (u, y, v) => [
    lerp(lerp(p[4], p[6], u), lerp(p[2], p[0], u), v),
    y,
    lerp(lerp(p[5], p[7], u), lerp(p[3], p[1], u), v),
  ]
  const span = (i, j) => Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1])
  const river = span(4, 6),
    west = span(6, 0)
  for (let s of [0, 1]) {
    const sign = s ? 1 : -1
    const length = s ? west : span(4, 2)
    const side = workshop(
      g,
      (x, y, z = 0) => P(s + (sign * z) / river, y, x / length),
      length,
      detail,
      b.index + s * 37,
      shade,
    )
    slope(side, shape, river * 0.5, s)
    if (round && s === 1) museum(side, shape)
    else longWall(side, shape, s)
    if ((!s && !round) || (s && (round || central))) eaves(side, shape.eave, central ? [] : [0.033, 0.965])
  }
  const front = workshop(g, (x, y, z = 0) => P(x / river, y, -z / west), river, detail, b.index + 102, shade)
  const rear = span(2, 0)
  const street = workshop(g, (x, y, z = 0) => P(x / rear, y, 1 + z / west), rear, detail, b.index + 204, shade)
  gabledStore(front, shape)
  grodzka(street, shape)
}
