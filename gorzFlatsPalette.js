import { darken, theme } from './fenestraForm.js'

// The profiles specify façade layers and construction systems, not atlas
// indices. Apartment slabs, post-war walk-ups, 1990s infills and the newer
// developments have different floor plans and balcony assemblies.
const finishes = {
  // kind, render, contrast, base, window, metalwork, balcony infill, bay pitch
  garden: ['modern', 0xfbfaf5, 0xa27d56, 0x414447, 0x463c37, 0x3e4144, 'smoke', 3.76],
  nest: ['modern', 0xffffff, 0x666d76, 0x56606d, 0x3a4143, 0x464d51, 'steel', 3.54],
  timber: ['modern', 0xfffef9, 0xc17e4e, 0x62615e, 0x3d3833, 0x4c4947, 'wood', 3.56],
  jaskolcza: ['modern', 0xf4f3ef, 0xb16e43, 0x625e58, 0x423e38, 0x595753, 'wood', 3.63],
  glass: ['modern', 0xfffefa, 0x777367, 0x454947, 0x343b3e, 0x393e42, 'smoke', 3.53],
  aviary: ['modern', 0xfffefb, 0xab653d, 0x72685f, 0x5b4b42, 0xc7c8c0, 'steel', 3.68],
  wheat: ['modern', 0xfffef6, 0xdfc485, 0xa28e79, 0xdbd9d3, 0x666965, 'frosted', 3.74],
  taupe: ['modern', 0xfcfcf5, 0xb19c85, 0x704d3f, 0xf4f3ee, 0x53453e, 'horiz', 3.64],
  strzelecka: ['modern', 0xb6b5b5, 0x57595a, 0x484747, 0x383a3c, 0x505150, 'box', 3.47],
  pawia: ['modern', 0xfbf9f5, 0x535658, 0x5a5b59, 0x674939, 0x5b6262, 'clear', 3.46],
  orla: ['modern', 0xe8e5de, 0xd99076, 0x393636, 0x383839, 0x313236, 'steel', 3.44],
  zen: ['modern', 0xeee7d9, 0xb7533c, 0x646263, 0xd7d8d1, 0x5f6062, 'frosted', 3.85],
  skarpa: ['modern', 0xf6f5f0, 0xadb4b5, 0x626669, 0x393c42, 0x4d5659, 'clear', 3.78],
  orchard: ['modern', 0xfbf9f2, 0xd19c65, 0x79594b, 0x714e37, 0x514e4a, 'horiz', 3.8],
  gerson: ['mansard', 0xfff4e3, 0xcd826a, 0xb88575, 0x634133, 0x5b4034, 'cross', 3.66],
  scarlet: ['mansard', 0xf8ebd4, 0xc78766, 0xbe8565, 0x744838, 0x705349, 'cross', 3.64],
  vintage: ['mansard', 0xf9f4e7, 0xb8614b, 0xac6449, 0xebe9df, 0x795346, 'cross', 3.76],
  redcap: ['infill', 0xfcf3dc, 0xdfb286, 0x995344, 0x714c3b, 0x5b4c42, 'horiz', 3.53],
  plaster: ['infill', 0xf4ebda, 0xcab693, 0x877466, 0xf1efe8, 0x585453, 'steel', 3.75],
  potockiego: ['infill', 0xf4eee2, 0xcca47e, 0x945e51, 0xf2eee6, 0x634a41, 'horiz', 3.74],
  warm: ['walkup', 0xf4ebcd, 0xe5a570, 0x9f6254, 0xf6f4ed, 0x5c504a, 'iron', 3.22],
  sage: ['walkup', 0xf1f1dc, 0xb7c884, 0x807d64, 0xfaf8f1, 0x505a4e, 'iron', 3.19],
  szubińska: ['walkup', 0xe6e1d6, 0xc6ac86, 0x7d685e, 0xeaeae1, 0x494944, 'iron', 3.31],
  period: ['period', 0xebe1cf, 0xccba95, 0x8c7965, 0xf1eee4, 0x5e5952, 'iron', 3.43],
  historic: ['historic', 0xe7d8c6, 0xf8eede, 0x9d8b7b, 0xe9e5d9, 0x454445, 'historic', 3.24],
  brick: ['historic', 0xffe8cd, 0xf4e8d2, 0x996953, 0xebe6d9, 0x464948, 'historic', 3.15],
  // Szwederowo and the adjoining eastern panel estates.
  row: ['panel', 0xf9f7e9, 0xc9bd8e, 0x988369, 0xf9f3ea, 0x555c60, 'iron', 3.53],
  tower: ['tower', 0xf1eee1, 0xc3b489, 0xa98b6f, 0xe8e7dd, 0x525453, 'panel', 3.48],
  birch: ['panel', 0xffefb4, 0xe6ad62, 0x977041, 0xece9df, 0x554f48, 'canvas', 3.36],
  clay: ['panel', 0xf3e7d8, 0xd48b68, 0x9a6c58, 0xf7f5eb, 0x615045, 'canvas', 3.27],
  pastel: ['panel', 0xfbead4, 0xe5bc8a, 0x925c45, 0xf6f3eb, 0x705951, 'panel', 3.33],
  plum: ['panel', 0xececdc, 0xb9a498, 0x7b605e, 0xf6f4ef, 0x5e5051, 'iron', 3.38],
  straw: ['panel', 0xf9eed0, 0xe1b76f, 0x916956, 0xf7f4ed, 0x555652, 'panel', 3.4],
  olive: ['panel', 0xf4efd2, 0xb4be8b, 0x8e8364, 0xf2f1e7, 0x555848, 'canvas', 3.33],
  honey: ['panel', 0xffedcc, 0xe7ae76, 0xa65b43, 0xf7f3eb, 0x5b5047, 'canvas', 3.36],
}
const ends = {
  4728: 0xc2ae7b,
  4737: 0xd08b69,
  4759: 0xe9c575,
  4747: 0xe7bd87,
  4721: 0x9cafab,
  14820: 0x9bb7ab,
  36531: 0xa8bec4,
  4734: 0xd5a492,
}
const period = [0xf2e5cb, 0xdfd5c6, 0xf3eddc, 0xe2cbae, 0xd0d5ce, 0xeddfc2, 0xf6eadb]
export function palette(b, row) {
  const s = theme(b)
  const [site, street, n, primary, pins, balcs, stacks] = row
  let [kind, wall, accent, foot, frame, iron, rail, pitch] = finishes[site]
  const id = b.index
  if (kind === 'period' || kind === 'historic') wall = period[id % period.length]
  if (site === 'tower') accent = ends[id] || accent
  if (id === 6489) {
    wall = 0xf5dfcc
    accent = 0xfff5e2
    kind = 'infill'
  }
  if (id === 6586) {
    wall = 0xbcaac4
    accent = 0xcebdcb
    kind = 'infill'
    iron = 0x4a454b
    frame = 0xf4f3e9
  }
  if (id === 15154) {
    wall = 0xf2e3bc
    accent = 0xe6a684
  }
  if (id === 14943 || id === 14941) accent = 0xb85c47
  if (id === 64005 || id === 65939) foot = 0x938a7b
  if (id === 68337) accent = 0x8c8170
  const modern = kind === 'modern',
    panel = kind === 'panel' || kind === 'tower',
    old = kind === 'historic'
  const attic = kind === 'mansard',
    walk = kind === 'walkup'
  const mansard = attic && street.endsWith('Gersona')
  if (mansard) {
    rail = 'horiz'
    wall = 0xfff1de
    frame = 0x604235
    iron = 0x553832
    accent = 0xcd866d
    foot = 0xa96a5e
  }
  const tone = modern ? 0x44484a : panel ? darken(foot, 0.79) : 0x43403e
  return {
    ...s,
    site,
    street,
    n,
    primary,
    entries: pins,
    balcs,
    stacks,
    kind,
    wall,
    accent,
    foot,
    frame,
    iron,
    rail,
    pitch,
    number: n.split(' ')[0],
    mansard,
    modern,
    panel,
    old,
    attic,
    walk,
    tower: kind === 'tower',
    slab: panel,
    brick: site === 'brick',
    blank: site === 'brick' ? -31 : -37,
    tile: site === 'brick' ? -31 : -37,
    sash: old ? accent : 0xece9df,
    stone: foot,
    tint: tone,
    shade: darken(wall, 0.57),
    line: darken(wall, 0.81),
    lining: darken(wall, 0.76),
    stile: darken(frame, 0.74),
    depth: modern ? 0.196 : 0.154,
    belts: site === 'warm' ? 0xeace7b : site === 'sage' ? 0xb2c28e : darken(accent, 0.91),
  }
}
