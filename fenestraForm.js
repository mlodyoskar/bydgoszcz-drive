import { rng, hash, near, contains } from './util.js'
import lots from './fenestraLots.json' with { type: 'json' }

// The sparse lot table joins the existing survey index to OpenStreetMap
// address numbers, uses and door/POI coordinates (in local decimetres).
// Codes 1–6 describe unlabelled uses. Higher codes refer to legends.js.
// Negative feature codes are mapped entrances including service and vehicle doors.
const limestone = [0xfff9f0, 0xf4eee2, 0xfffffa, 0xe9dfcd, 0xebd9bf, 0xe4dbce, 0xfffcf7]
const plaster = [0xfaf5e9, 0xf4ebda, 0xc0caca, 0xf1dfbf, 0xf4e1c8, 0xf8f2ed, 0xe6e1d7, 0xf7eedf, 0xe8dbc4, 0xe5e8e4]
const stucco = [
  0xfffdfa, 0xffe6be, 0xe8ceb5, 0xf8e2bf, 0xfff6e3, 0xf1f1ed, 0xdec89e, 0xd4e1cf, 0xffe1ad, 0xe1b4a9, 0xefd1c1,
  0xc2b1a3, 0xe0d5b8, 0xf6ebdf, 0xe3c7b9, 0xe8d8ca, 0xd7e1e3,
]
const panels = [
  0xc99073, 0xde8f65, 0xd0b06e, 0xd7b485, 0xe8bf80, 0xe9cb8b, 0x99b7c3, 0x95ab93, 0xa7b689, 0x99b3ae, 0x899aa3,
  0xb6aea7, 0xc69b89, 0xe8d8bf,
]
const tins = [0x41494b, 0x493f3a, 0x373f43, 0x565654, 0x344c53, 0x837a6c, 0x8a8882, 0x777470, 0x697077, 0x33404a]
const wood = [0x633f2b, 0x674430, 0x3c322e, 0x473632, 0x71412c, 0x4c3325, 0x523c33, 0x654636]
const metals = [0x343b3c, 0x2f3738, 0x394244, 0x606468, 0x34383b, 0x414445, 0x3b4146]
const cloth = [0x862d27, 0x293d39, 0x4e2728, 0x273333, 0x203b34, 0x694e39, 0xab4430, 0xba9a72, 0x2c3638, 0x2d3b51]
export const ink = 0x2d3233
export function darken(c, t) {
  return (((c >> 16) * t) << 16) | ((((c >> 8) & 255) * t) << 8) | (((c & 255) * t) | 0)
}
export function theme(b) {
  const k = b[0],
    x = b[3][0],
    z = b[3][1],
    R = rng(hash(x * 10, z * 10))
  const pick = (a) => a[Math.floor(R() * a.length)]
  const info = lots[b.index] || 0,
    pins = Array.isArray(info) ? info : null
  const use = pins?.[0] || 0,
    number = pins ? pins[1] : info
  const church = k === 5 || k === 10,
    publicHall = use === 2 || use === 91 || use === 101 || use === 103 || use === 108
  const garage = use === 4,
    plant = (k === 4 || use === 3) && use !== 73 && use !== 114 && use !== 1
  const retail = use === 1 || use === 73 || use === 114
  const shed = (k === 0 || garage) && !retail && !plant
  const fin = !!(b.style & 16),
    f = b[2] || 1
  const narrow = (k === 6 || (k === 3 && !retail)) && b[1] < 216 && f <= 5
  const central = x > -1650 && x < 1320 && z > -1520 && z < 920
  const fordon = x > 10440 && x < 11800 && z < -1260 && z > -2900
  const old =
    k === 2 ||
    k === 9 ||
    (narrow && ((central && b[1] / f > 31) || (fordon && b[1] / f > 30) || (fin && publicHall)))
  const office =
    !old && !plant && !shed && (k === 3 || retail || use === 5 || use === 116 || use === 109) && !publicHall
  const home = k === 1 && !office && !plant && !shed && !publicHall
  const slab = !old && !office && !home && !church && !plant && !shed
  const brick =
    church ||
    k === 9 ||
    fin ||
    (old ? R() < 0.136 : plant ? R() < 0.16 : home ? R() < 0.052 : publicHall && R() < 0.16)
  const style = Math.floor(R() * 9)
  const glass = office && !retail && (style < 5 || b[1] > 247)
  const blank = brick ? (church ? -35 : style === 7 ? -36 : style > 5 ? -30 : -31) : -37
  const wall = brick ? pick([0xfff8ed, 0xf7f0e5, 0xddd2c7, 0xe6dbcf, 0xfffaee]) : pick(old ? stucco : plaster)
  const sash = pick(limestone),
    tint = pick(tins),
    accent = slab
      ? pick(panels)
      : office || plant
        ? pick([0x315579, 0x344556, 0xb64c35, 0x607583, 0x607b79, 0xa33529, 0x485b64])
        : pick(limestone)
  const patina = pick([0xa89b8c, 0x888280, 0x9b938b, 0xa59884, 0x777370, 0x625e59, 0x92867c])
  const stone = brick ? pick([0x974f38, 0xc57858, 0xb4735e, 0xe2ccb2]) : darken(wall, 0.89)
  const darkFrame = office || plant || church || (home && R() < 0.45) || (old && R() < 0.19)
  const frame = darkFrame
    ? pick(old || home ? wood : metals)
    : pick([0xf4f0e9, 0xeae5d9, 0xece7df, 0xe6e2d9, 0xe5e5e0, 0xd6d2c9])
  const door = old || home ? pick(wood) : pick(metals),
    awning = pick(cloth)
  const shop =
    !!(b.style & 64) || retail || [74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 117, 118, 119, 120].includes(use)
  const seed = R()
  return {
    k,
    use,
    pins,
    number,
    old,
    church,
    office,
    home,
    garage,
    plant,
    retail,
    shed,
    slab,
    glass,
    publicHall,
    shop,
    blank,
    tile: blank,
    brick,
    style,
    wall,
    sash,
    stone,
    tint,
    patina,
    accent,
    frame,
    awning,
    door,
    seed,
    depth: old ? 0.184 : slab ? 0.147 : home ? 0.16 : 0.119,
    lining: darken(stone, 0.71),
    shade: darken(sash, 0.6),
    line: darken(sash, 0.82),
    stile: darken(frame, 0.72),
    iron: pick(metals),
  }
}

// Local coordinates are (horizontal run, height above datum, outward projection),
// all in metres. Only the exposed surfaces are sent to the shared city batch.
export class Front {
  constructor(g, d, b, skin, x, z, X, Z, l, h, detail) {
    this.g = g
    this.d = d
    this.b = b
    this.s = skin
    this.x = x
    this.z = z
    this.l = l
    this.h = h
    this.detail = detail
    this.ux = (X - x) / l
    this.uz = (Z - z) / l
    this.mid = (x + X) * 0.5
    this.center = (z + Z) * 0.5
    this.base = b.pass || 0
    this.grade = this.base
    this.R = rng(hash(this.mid * 13, this.center * 11))
    this.front = false
    this.dist = 1e6
    this.facing = 0
    this.road = null
    this.entry = []
    this.stores = []
    this.phase = Math.floor(14 + 125 * this.R())
    this.wear = 256 + 128 * ((skin.old ? 4 : 0) + (skin.style % 4))
    this.blocked = false
  }
  p(u, y, v = 0) {
    return [this.x + this.ux * u - this.uz * v, y, this.z + this.uz * u + this.ux * v]
  }
  ground(u, v = 0.14) {
    return this.d.ground(this.x + this.ux * u - this.uz * v, this.z + this.uz * u + this.ux * v) - this.g.base
  }
  flat(a, e, y, Y, v, m, k = 19, U = 1, V = 1, v0 = 0, u0 = 0) {
    this.g.quad(this.p(a, y, v), this.p(e, y, v), this.p(e, Y, v), this.p(a, Y, v), k, m, U, V, v0, u0)
  }
  // Adjacent piers and spandrels retain a continuous masonry bond.
  fill(a, e, y, Y, m = this.s.wall, k = this.s.blank, v = 0) {
    if (e - a < 0.0004 || Y - y < 0.0004) return
    const w = k === -37 ? 4.7 : k === 53 ? 3.5 : k === -32 ? 2.45 : k === -33 ? 2.73 : 2.156
    const h = k === -37 ? 3.8 : k === 53 ? 2.4 : k === -32 ? 4.2 : k === -33 ? 2.05 : 2.47
    this.flat(
      a,
      e,
      y,
      Y,
      v,
      m,
      k,
      (e - a) / w,
      (Y - y) / h,
      y / h,
      a / w + (k <= -30 && k >= -37 && k !== -32 && k !== -33 ? this.wear : 0),
    )
  }
  lip(a, e, y, v, V, m, Y = y) {
    this.g.quad(this.p(a, y, v), this.p(e, y, v), this.p(e, Y, V), this.p(a, Y, V), 19, m)
  }
  side(a, y, Y, v, V, m, e = a) {
    this.g.quad(this.p(a, y, v), this.p(e, y, V), this.p(e, Y, V), this.p(a, Y, v), 19, m)
  }
  block(a, e, y, Y, v, V, m, cap = m, dark = this.s.shade) {
    this.flat(a, e, y, Y, V, m)
    this.lip(a, e, Y, v, V, cap)
    this.lip(a, e, y, v, V, dark)
    this.side(a, y, Y, v, V, m)
    this.side(e, y, Y, v, V, m)
  }
  course(a, e, y, Y, v, V, m, shade = this.s.shade) {
    this.flat(a, e, y, Y, V, m)
    this.lip(a, e, Y, v, V, m)
    this.lip(a, e, y, v, V, shade)
  }
  rail(a, e, y, Y, v, V, m, side = this.s.stile) {
    this.flat(a, e, y, Y, V, m)
    this.side(a, y, Y, v, V, side)
    this.side(e, y, Y, v, V, side)
  }
  // A stepped or splayed reveal. Matching bevels at the four corners keep
  // the aperture watertight even on oblique views from the pavement.
  ring(a, e, y, Y, v, V, w, m, dark = m) {
    const A = this.p(a, y, v),
      B = this.p(e, y, v),
      C = this.p(e, Y, v),
      D = this.p(a, Y, v)
    const E = this.p(a + w, y + w, V),
      F = this.p(e - w, y + w, V),
      G = this.p(e - w, Y - w, V),
      H = this.p(a + w, Y - w, V)
    this.g.quad(A, B, F, E, 19, m)
    this.g.quad(B, C, G, F, 19, m)
    this.g.quad(C, D, H, G, 19, dark)
    this.g.quad(D, A, E, H, 19, m)
  }
  // A notched window bay leaves an actual hole in the outer wall.
  bay(a, e, y, Y, l, r, b, t, m = this.s.wall, k = this.s.blank) {
    this.fill(a, l, y, Y, m, k)
    this.fill(r, e, y, Y, m, k)
    this.fill(l, r, y, b, m, k)
    this.fill(l, r, t, Y, m, k)
  }
  // Ground and party-wall tests use the building outlines, not the road grid.
  obstruction(u, v = 0.73) {
    const x = this.x + this.ux * u - this.uz * v,
      z = this.z + this.uz * u + this.ux * v
    for (const other of this.d.at(x, z).houses) {
      if (other === this.b) continue
      const c = other.bounds
      if (x < c[0] || x > c[2] || z < c[1] || z > c[3]) continue
      if (contains(x, z, other[3]) && !other[4]?.some((r) => contains(x, z, r))) return other
    }
    return null
  }
  survey() {
    const { s, d, l, ux, uz, mid: x, center: z } = this
    const neighbor = this.obstruction(l * 0.5)
    if (neighbor && (l < 3 || (this.obstruction(l * 0.16) && this.obstruction(l * 0.84)))) {
      this.blocked = true
      return
    }
    if (!this.detail) return
    // Prefer a perpendicular, named street over a path or a courtyard lane.
    for (const road of d.at(x, z).r) {
      if (road.cl > 7 || road.cl === 6 || road.flags & 2) continue
      const q = near(x, z, road.x, road.z, road.X, road.Z)
      if (q.d > 48 * 48) continue
      const r = Math.sqrt(q.d),
        angle = (-(q.x - x) * uz + (q.z - z) * ux) / (r || 1)
      if (angle < 0.27) continue
      const score = r + (1 - angle) * 11 + (road.cl === 5 ? 5.7 : 0)
      if (score < this.dist) {
        this.dist = score
        this.facing = angle
        this.road = road
      }
    }
    this.front = this.dist < (s.old ? 24 : s.home ? 29 : s.plant ? 44 : 38) && this.facing > (l < 6 ? 0.57 : 0.36)
    const pins = s.pins
    if (pins)
      for (let i = 2; i < pins.length; i += 3) {
        const code = pins[i],
          X = pins[i + 1] * 0.1 - this.x,
          Z = pins[i + 2] * 0.1 - this.z
        const u = ux * X + uz * Z,
          v = ux * Z - uz * X
        if (code < 0) {
          if (u > -0.22 && u < l + 0.22 && Math.abs(v) < 1.17) {
            this.entry.push({ code, u })
            this.front = true
          }
        } else if (u > -0.6 && u < l + 0.6 && v < 1.38 && v > -11.5) {
          this.stores.push({ code, u, v })
        }
      }
    if (this.front && this.dist > 5.9 && this.obstruction(l * 0.5, 3.8) && !this.entry.length) this.front = false
  }
}
