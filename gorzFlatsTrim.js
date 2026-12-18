import { darken } from './fenestraForm.js'
import { code } from './gorzFlatsType.js'
import { title } from './gorzFlatsLobby.js'
import { staircase, cheek } from './gorzFlatsMansard.js'
import { verge } from './gorzFlatsGround.js'
import { planting } from './gorzFlatsPlantData.js'
function pipe(f, u) {
  const y = Math.max(f.base, f.ground(u) + 0.126)
  const [x, , z] = f.p(u, 0, 0.112)
  const col = f.s.modern ? 0x51575a : f.s.attic ? 0x875045 : 0x858883
  f.g.pole(x, z, y + 0.122, f.h - 0.096, 0.057, 0.053, col, 6)
  f.g.bar(f.p(u, y + 0.216, 0.112), f.p(u, y, 0.272), 0.052, col, 5)
  for (let t = y + 0.558; t < f.h - 0.087; t += 3.25) f.g.pole(x, z, t, t + 0.044, 0.071, 0.071, 0x535554, 5)
}
export function sideNumber(f, bottom, n, step) {
  const { s, l, h } = f
  const tone = s.tower ? darken(s.accent, 0.41) : 0x51483e
  f.fill(0, l, bottom, h, s.accent, -37)
  if (!f.detail) return
  const w = l * 0.113
  for (let x of [0, l - w]) f.fill(x, x + w, bottom, h, s.wall, -37, 0.017)
  for (let k = 1; k < n; k++) {
    const y = bottom + step * k
    f.flat(0, l, y - 0.034, y + 0.014, 0.041, darken(s.accent, 0.88))
  }
  if (s.number && l > 6.48 && !s.inscribed) {
    s.inscribed = true
    const height = Math.min(l * 0.182, step * 0.56)
    const width = Math.min(l * 0.596, 7.99)
    const name = s.street.split(' ').at(-1).toUpperCase()
    if (h > 15 && l > 6) title(f, l * 0.5, h - step - 1.024, width, 0.486, name, '', tone)
    code(f, s.number, l * 0.5, h - step - height - 1.479, 0.076, height, tone, 0.026)
  }
}
export function trim(f, cols, base, n, step, plants) {
  const { s, l, h } = f
  const main = f.face === s.primary
  if (l < 0.78) return
  const roof = s.modern ? 0.091 : s.old ? 0.225 : 0.157
  if (!s.estate && ((!s.attic && f.b.form !== 6) || s.old || s.walk))
    f.course(0, l, h - roof, h + 0.027, -0.04, 0.138, s.modern ? s.iron : s.sash, s.shade)
  if (!f.detail || f.blocked || l < 1.334) return
  if (s.attic || s.old || s.walk || s.kind === 'period') {
    f.course(0, l, h - 0.186, h - 0.076, -0.023, 0.196, s.attic ? 0x6a4940 : s.line, s.shade)
    f.course(0, l, h - 0.089, h + 0.038, -0.049, 0.229, s.attic ? 0x8c4b38 : s.sash)
  }
  cheek(f, base, n, step)
  for (let q of cols) {
    const { a, e } = q,
      x = (a + e) * 0.5
    if (!f.base && !q.door && !q.garage) {
      f.flat(a, e, base - 0.077, base - 0.013, 0.016, darken(s.foot, 0.81))
      if (base - f.grade > 0.63 && e - a > 2.06) {
        f.ring(x - 0.456, x + 0.456, base - 0.541, base - 0.127, 0.023, 0.047, 0.061, 0x8b8880, 0x585651)
        f.flat(x - 0.395, x + 0.395, base - 0.48, base - 0.188, 0.032, 0x323535)
        for (let u = x - 0.317; u <= x + 0.336; u += 0.126)
          f.flat(u - 0.013, u + 0.013, base - 0.483, base - 0.181, 0.061, 0x878580)
      }
    }
    if (s.walk && !q.door)
      for (let k = 1; k < n; k++) {
        let t = base + step * k
        f.fill(a, e, t - 0.023, t + 0.311, s.belts, -37, 0.016)
        f.flat(a, e, t + 0.377, t + 0.442, 0.014, s.belts)
      }
    if (s.panel && !s.estate) {
      if (a > 0.08) f.flat(a - 0.017, a + 0.016, base + 0.009, h - 0.179, 0.011, s.shade)
      if (!q.deck)
        for (let k = 1; k < n; k++) {
          const y = base + k * step
          f.flat(a, e, y - 0.024, y + 0.017, 0.013, darken(s.wall, 0.84))
        }
    }
    if (s.modern && !q.deck && s.site !== 'nest' && s.site !== 'garden') {
      for (let k = 1; k < n; k++) {
        const y = base + k * step
        f.flat(a, e, y - 0.026, y + 0.014, 0.017, s.line)
      }
    }
    if (q.door) {
      if ((s.attic || s.old) && !staircase(f, q, base, n, step)) {
        for (let u of [a + 0.087, e - 0.241])
          f.rail(u, u + 0.138, base, h - 0.18, 0.01, 0.111, s.old ? s.sash : s.accent, s.line)
        f.course(a, e, h - 0.393, h - 0.323, 0, 0.105, s.sash)
      }
      if (
        s.site === 'warm' &&
        s.number &&
        e - a > 2.04 &&
        n > 2 &&
        q === cols.filter((c) => c.door).sort((a, b) => Math.abs(a.a + a.e - l) - Math.abs(b.a + b.e - l))[0]
      ) {
        title(f, x, base + (n - 1) * step + 1.548, Math.min(e - a - 0.26, 2.964), 0.445, 'IKARA', s.number, 0x523c34)
      }
    }
    if (
      !planting[f.b.index] &&
      plants &&
      f.dist > 4.7 &&
      !f.retail &&
      !q.door &&
      !q.garage &&
      e - a > 2.041 &&
      (s.walk || s.panel || s.site === 'garden' || (s.modern && q.index % 4 === 0))
    ) {
      verge(f, plants, a + 0.05, e - 0.052, s.walk ? 0.818 : 0.631, s.walk || s.site === 'garden')
    }
  }
  if (!s.modern && l > 6.56 && f.base === 0 && !cols[0]?.deck) pipe(f, 0.163)
  if (s.attic && l > 19 && !cols.at(-1)?.deck) pipe(f, l - 0.167)
  if (s.old && f.b.index === 6489 && main && l >= 4) {
    for (let u of [l * 0.344, l * 0.656]) f.rail(u - 0.098, u + 0.098, base, h - 0.28, 0, 0.127, 0xeae3d5)
  }
  if (main && s.site === 'orla' && n >= 4) {
    title(f, l * 0.61, base + step * (n - 1) - 0.531, 3.126, 0.31, 'ORLA', '13', 0xfff9f5)
  }
  if (main && s.site === 'timber' && n >= 3) {
    title(f, l * 0.644, base + step - 0.438, 3.006, 0.306, 'GOŁĘBIA', '33', 0xf8f8f2)
  }
}
