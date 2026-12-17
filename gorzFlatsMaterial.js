import { Front } from './fenestraForm.js'

// Course direction follows the laying of the deck boards, including the
// narrow return faces. The base colour is already in the generated timber.
export class ApartmentFront extends Front {
  fill(a, e, y, Y, m = this.s.wall, k = this.s.blank, v = 0) {
    if (e - a < 0.0004 || Y - y < 0.0004) return
    if (k === -33) {
      if (this.s.site === 'garden' || this.s.site === 'pawia') return super.fill(a, e, y, Y, 0xffeee2, k, v)
      return this.boards(a, e, y, Y, v)
    }
    if (k === -35 && this.s.site === 'orla') return super.fill(a, e, y, Y, 0xe8edfa, k, v)
    if (k === -31 && this.s.attic) return super.fill(a, e, y, Y, 0xf2eee3, k, v)
    if (k === -32 && this.s.attic) return super.fill(a, e, y, Y, 0xffc7ac, k, v)
    return super.fill(a, e, y, Y, m, k, v)
  }
  boards(a, e, y, Y, v, side = false) {
    const orientation = this.s.site === 'timber',
      color = orientation ? 0xffeee0 : 0xffe6c6
    const p = (u, y) => (side ? this.p(v, y, u) : this.p(u, y, v))
    this.g.quad(p(e, y), p(e, Y), p(a, Y), p(a, y), -33, color, (Y - y) / 2.74, (e - a) / 3.45, -e / 3.45, y / 2.74)
    if (!this.detail || Y - y > 2.66 || e - a < 0.57) return
    const m = 0x6a4830
    for (let t = y + 0.16; t < Y - 0.041; t += 0.156) {
      if (side) this.side(v + (v < 1 ? -0.012 : 0.012), t, t + 0.012, a, e, m)
      else this.flat(a, e, t, t + 0.012, v + 0.006, m)
    }
  }
}
