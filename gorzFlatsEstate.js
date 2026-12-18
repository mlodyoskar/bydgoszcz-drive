import { code, inscription } from './gorzFlatsType.js'
import { darken } from './fenestraForm.js'

// End walls and stair cores on the housing co-operative estate. Indices
// follow the surveyed wall order in gorzFlatsShell, not a compass heading.
// The available photograph for Kossaka 51 actually shows no. 45. Use the
// neighbouring scheme as an approximation there, keeping the survey outline.
const buildings = {
  // Kossaka
  4749: { ends: [4, 5], clear: [0], style: 'band', wall: 0xffedb5, paint: 0xe89977, rail: 0xb87149 },
  4740: { ends: [5, 7], clear: [8], style: 'step', wall: 0xfff8e9, paint: 0xe6e5e3, rail: 0xf1c578 },
  4763: { ends: [1, 3], clear: [0], style: 'box', wall: 0xfffdf4, paint: 0xffe6ae, rail: 0xf6c868 },
  4766: { ends: [0, 2], clear: [1], style: 'gable', wall: 0xfff9e3, paint: 0xf0b661, rail: 0xf3b068 },
  4771: { ends: [3, 5], clear: [2, 11, 13], style: 'step', wall: 0xfff6df, paint: 0xe6e3dd, rail: 0xeeb667 },
  // Gersona
  4741: { ends: [19, 18], clear: [11, 13, 17], style: 'crest', wall: 0xfffaf0, paint: 0xffd697, rail: 0x484040 },
  4716: { ends: [0, 2], clear: [3], style: 'gable', wall: 0xfffaee, paint: 0xf2bd76, rail: 0xf7ba76 },
  4712: { ends: [0], clear: [1], style: 'crest', wall: 0xfffdf4, paint: 0xfbd7b5, rail: 0x484344 },
  4751: { ends: [0, 2], clear: [], style: 'gable', wall: 0xfffff6, paint: 0xf7c179, rail: 0xed9b55 },
  4724: { ends: [10, 11], clear: [9], style: 'crest', wall: 0xfff9ec, paint: 0xf4c392, rail: 0x524446 },
  4707: { ends: [1, 5], clear: [], style: 'gable', wall: 0xfff6de, paint: 0xfac281, rail: 0xf2a361 },
  // Grobla
  4750: { ends: [0, 2], clear: [3], style: 'gable', wall: 0xfff3c8, paint: 0xe8a264, rail: 0xf4b977 },
}
const wine = 0x87362a
const graphite = 0x353639

export function estatePalette(s, id) {
  const block = buildings[id]
  if (!block) return
  const { wall, paint, style } = block
  Object.assign(s, {
    estate: block, wall, accent: paint, foot: style === 'band' ? 0xb66039 : 0x873f32,
    iron: style === 'crest' ? 0x484346 : 0x767778, frame: 0xf5f4ed, stile: 0xbabab6,
    shade: darken(wall, 0.62), line: darken(wall, 0.82), lining: darken(wall, 0.76),
    attic: false, panel: true, rail: style === 'crest' ? 'iron' : 'panel',
  })
  if (style === 'band') s.pitch = 3.74
}

// Clipped paint fields with a metric plaster bond continuous over the peak.
function field(f, a, e, y, left, right, color, depth = 0.014) {
  const v = (u, t) => f.g.v(f.p(u, t, depth), f.wear + u / 4.7, t / 3.8, color, -37)
  v(a, y); v(e, y); v(e, right)
  v(a, y); v(e, right); v(a, left)
}
function stripe(f, a, e, y, Y, color = wine, depth = 0.027, h = 0.148) {
  f.g.quad(f.p(a, y, depth), f.p(e, Y, depth), f.p(e, Y + h, depth), f.p(a, y + h, depth), 19, color)
}
function peak(f, a, e, b, y, rise, color) {
  const x = (a + e) * 0.5
  field(f, a, x, b, y, y + rise, color)
  field(f, x, e, b, y + rise, y, color)
  stripe(f, a, x, y, y + rise)
  stripe(f, x, e, y + rise, y)
}

export function estateEnd(f, low, bottom) {
  const { l, h, s } = f
  if (!s.estate.ends.includes(f.face) || f.base || l < 5.2) return false
  const { style, wall, paint } = s.estate
  f.fill(0, l, low, bottom, s.foot, -37)
  f.fill(0, l, bottom, h, wall, -37)
  const crest = style === 'crest', single = style === 'band'
  const x = l * (crest ? 0.56 : single ? 0.5 : 0.667)
  if (single) {
    field(f, 0, l * 0.42, bottom, 3.79, 3.79, paint)
    field(f, l * 0.42, l, bottom, 3.79, bottom + 0.053, paint)
    f.fill(0, l, h - 1.11, h, 0xe6e8df, -37, 0.014)
    for (const y of [h - 3.103, h - 1.567]) stripe(f, 0, l * 0.772, y, y, 0xf19b66)
  } else if (crest) {
    const u = l * 0.337, y = h * 0.616
    field(f, 0, u, bottom, y + 0.831, y, paint)
    field(f, u, l, bottom, y - 1.419, y + 0.396, paint)
    stripe(f, 0, u, y + 0.831, y)
    stripe(f, u, l, y - 1.419, y + 0.396)
    f.flat(u - 0.127, u, y - 1.296, y, 0.027, wine)
  } else {
    const base = h - (style === 'step' ? 2.163 : 2.793)
    peak(f, l * 0.334, l, bottom, base, 0.981, style === 'gable' ? 0xf4dcad : paint)
    if (style === 'step') {
      stripe(f, 0, l * 0.233, h * 0.514, h * 0.514)
      stripe(f, l * 0.233, l * 0.354, h * 0.514, h * 0.551)
      stripe(f, l * 0.354, l * 0.493, h * 0.551, h * 0.514)
    } else {
      stripe(f, l * 0.316, x, base + 0.83, base + 1.83)
      stripe(f, x, l, base + 1.83, base + 0.83)
    }
  }
  f.course(0, l, h - 0.139, h + 0.013, -0.024, 0.099, 0x515254)
  if (f.detail) {
    f.course(0, l, bottom - 0.061, bottom + 0.005, -0.014, 0.082, 0x72392d)
    const name = s.street.split(' ').at(-1).toUpperCase()
    const y = h - (single ? 2.649 : crest ? 2.584 : style === 'step' ? 2.754 : 3.249)
    const width = Math.min(l * (single || crest ? 0.55 : 0.435), 4.844)
    inscription(f, name, single ? x - 1.628 : x, y, 0.057, 0.673, graphite, 0, width)
    code(f, s.number, single ? x + 1.709 : x + width * 0.275, single ? y : y - 1.337, 0.061,
      single ? 0.673 : 0.873, graphite)
    for (let i = 0; i < 3; i++) {
      const a = 0.984 + i * 0.336
      f.flat(a, a + 0.169, h - 0.67, h - 0.523, 0.055, 0x535550)
    }
  }
  return true
}

export function estateColor(f, level, n, col) {
  const { style, wall, paint } = f.s.estate
  if (style === 'band') return col.door ? 0xedefed : !level ? paint : wall
  if (style === 'box') return level < 2 ? paint : wall
  if (style === 'step') return col.door || level < 2 ? paint : wall
  if (col.door) return paint
  if (style === 'crest') return level < n - 2 && !(col.index % 3) ? paint : wall
  return !col.deck && col.index % 4 === 1 ? 0xfce6ae : wall
}

export function estateTrim(f, cols, base, step) {
  const { h, s, l } = f
  const { style, wall, paint } = s.estate
  f.course(0, l, h - 0.099, h + 0.045, -0.026, 0.171, 0x4c4946)
  if (!f.detail) return
  for (const q of cols) {
    const { a, e } = q, x = (a + e) * 0.5
    if (e - a < 1.48 || q.deck) continue
    if (style === 'step' || style === 'box') {
      const y = base + step * 2 - 0.064
      if (q.door) {
        const turn = y - Math.min(0.851, step - 2.073)
        for (const u of [a, e - 0.144]) f.flat(u, u + 0.144, turn, y + 0.147, 0.026, wine)
        stripe(f, a, e, turn, turn)
      } else stripe(f, a, e, y, y)
      continue
    }
    if (!q.door) continue
    if (style === 'crest') {
      const t = h + 0.527
      for (const z of [-0.661, 0.089]) f.g.tri(f.p(a, h, z), f.p(e, h, z), f.p(x, t, z), 19, wall)
      for (const u of [a, e]) {
        f.g.quad(f.p(u, h, -0.661), f.p(x, t, -0.661), f.p(x, t, 0.103), f.p(u, h, 0.103), 19, 0x504840)
        stripe(f, u, x, h - 0.267, h + 0.282, wine, 0.114)
      }
    } else {
      const low = h - 0.581
      f.g.tri(f.p(a, low, 0.019), f.p(a, h, 0.019), f.p(x, h, 0.019), 19, darken(wall, 0.87))
      f.g.tri(f.p(e, low, 0.019), f.p(e, h, 0.019), f.p(x, h, 0.019), 19, darken(wall, 0.87))
      stripe(f, a, x, low, h - 0.161)
      stripe(f, x, e, h - 0.161, low)
    }
    for (const u of [a + 0.029, e - 0.062]) f.rail(u, u + 0.033, base, h - 0.381, 0.004, 0.069, darken(paint, 0.81))
  }
}

export function estateAwning(f, a, e, top, depth) {
  const box = f.s.estate.style === 'box'
  const y = top - 0.18, Y = box ? y : y - 0.215, d = depth + 0.204
  f.g.quad(f.p(a, y, 0), f.p(e, y, 0), f.p(e, Y, d), f.p(a, Y, d), -32,
    box ? 0xffffff : 0xb2aaa5, (e - a) * 0.59, d * 0.43)
  f.flat(a - 0.011, e + 0.011, Y - 0.086, Y + 0.019, d + 0.007, box ? f.s.estate.rail : 0x62584d)
  if (!box) {
    for (const u of [a + 0.237, e - 0.237]) {
      f.g.bar(f.p(u, y - 0.609, 0.012), f.p(u, Y - 0.024, d * 0.771), 0.024, 0x5c5b59, 4)
      f.g.bar(f.p(u, y - 0.024, 0), f.p(u, Y - 0.024, d), 0.031, 0x625f5c, 4)
    }
  }
}
