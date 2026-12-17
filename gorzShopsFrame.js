import { Front } from './fenestraForm.js'
import { lettering } from './villaText.js'
import { face } from './shell.js'

// Endpoints of the public-facing wall in the game survey, then entry datum
// and overall height. u runs to the right as seen from outside. Positive v
// runs towards the visitor. A shared origin also positions the parking.
export const sites = {
  11800: [-1005.3, 1237.7, -1026.7, 1249.7, 69.343, 8.64],
  67940: [-2070.6, 1649.8, -1969.5, 1601.3, 69.638, 10.43],
  62499: [-1986.8, 1565.6, -1999.1, 1539.5, 69.531, 6.12],
  22663: [-2045.9, 1180.9, -2084.2, 1199.5, 70.013, 5.753],
  38339: [-1118.0, 1990, -1176.9, 1990, 69.9, 6.11],
  25448: [-682.5, 1959.2, -731.3, 1958.9, 69.713, 5.273],
  63130: [-1061.6, 1283.5, -1027.7, 1264.3, 69.047, 4.87],
  69982: [-1061.6, 1283.5, -1027.7, 1264.3, 69.047, 4.61],
}
const skin = { style: 2, shade: 0x444440, stile: 0x555955, wall: 0xe9e6d9, blank: -37 }
export const iron = 0x32383b,
  enamel = 0x4a4e52,
  pale = 0xeeeae0,
  zinc = 0x949997

export class Shop extends Front {
  static site(g, d, b, detail = true) {
    const [x, z, X, Z, , h] = sites[b.index]
    return new Shop(g, d, b, skin, x, z, X, Z, Math.hypot(X - x, Z - z), h, detail)
  }
  // Align a local frontage with an arbitrary wall, sign or shop interior.
  turn(u, v, n = 0, l = this.l) {
    const [x, , z] = this.p(u, 0, v),
      a = Math.atan2(this.uz, this.ux) + n * Math.PI * 0.5
    return new Shop(
      this.g,
      this.d,
      this.b,
      this.s,
      x,
      z,
      x + Math.cos(a) * l,
      z + Math.sin(a) * l,
      l,
      this.h,
      this.detail,
    )
  }
  bar(u, y, v, U, Y, V, w, m, n = 5) {
    this.g.bar(this.p(u, y, v), this.p(U, Y, V), w, m, n)
  }
  pole(u, y, v, Y, w, m, n = 7, k = 19, r = w) {
    const [x, , z] = this.p(u, 0, v)
    this.g.pole(x, z, y, Y, w, r, m, n, k)
  }
  box(a, e, y, Y, v, V, m, cap = m, dark = this.s.shade) {
    this.block(a, e, y, Y, v, V, m, cap, dark)
    this.flat(a, e, y, Y, v, m)
  }
  relief(r, v, V, m, k = 19, side = iron) {
    face(this.g, [r.map(([x, y]) => this.p(x, y, V))], k, m)
    if (V !== v)
      for (let j = 0, i = r.length - 1; j < r.length; i = j++) {
        const [a, y] = r[i],
          [e, Y] = r[j]
        this.g.quad(this.p(a, y, v), this.p(e, Y, v), this.p(e, Y, V), this.p(a, y, V), 19, side)
      }
  }
  word(text, x, y, v, h, m, w, depth = 0.044, k = 19, side = iron) {
    const F = {
      P: (u, t, r) => this.p(u, t, r),
      box: (u, t, r, width, height, d, col) =>
        this.block(
          u - width * 0.5,
          u + width * 0.5,
          t - height * 0.5,
          t + height * 0.5,
          r - d * 0.5,
          r + d * 0.5,
          col,
        ),
      relief: (a, r, R, c, K, s) => this.relief(a, r, R, c, K, s),
    }
    lettering(this.g, F, text, x, y, v, h, m, depth, side, k, w)
  }
  slab(points, y, m, k = 53) {
    face(this.g, [points.map(([u, v]) => this.p(u, y, v))], k, m)
  }
  pane(a, e, y, Y, v, col = 0x758289, indoor = true) {
    const g = this.g
    if (!g.panes || !this.detail || !indoor) {
      this.flat(a, e, y, Y, v, col, -21, 0.985, 0.976, 0.013, 0.008)
      return
    }
    const panes = g.panes,
      base = panes.base
    panes.base = g.base
    panes.quad(this.p(a, y, v), this.p(e, y, v), this.p(e, Y, v), this.p(a, Y, v), 19, col)
    panes.base = base
  }
  barrier(u, v, U, V, r = 0.14, kind = 'mur', height = 2.16, fragile) {
    const [x, , z] = this.p(u, 0, v),
      [X, , Z] = this.p(U, 0, V)
    this.d.obstacle(
      u === U && v === V ? { x, z, r, kind, height, fragile } : { x, z, X, Z, r, kind, height, fragile },
    )
  }
}
