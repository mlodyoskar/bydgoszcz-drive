const cream = 0xfff0d7,
  iron = 0x332c28,
  oak = 0x625e61

// The entrance is opposite the stairs. The bottom of the door meets
// the game's existing sunken footpath. The timber lintel above follows
// the roof, with a glazed transom between these different levels.
export function museum(f, shape) {
  const { point: p, width: w, wall, gate, light, timber: beam, pin, flat, cap, detail, g } = f
  const e = shape.eave,
    plinth = 1.927,
    gateX = w * 0.494,
    lo = gateX - 0.99,
    hi = gateX + 0.99
  const holes = []
  gate(holes, lo, hi, 0.123, 2.669, 'museum', 0)
  light(holes, lo + 0.064, hi - 0.064, 2.814, e - 0.541, 'grate')
  const bars = [
    0.016, 0.067, 0.126, 0.163, 0.208, 0.306, 0.348, 0.396, 0.441, 0.551, 0.598, 0.64, 0.682, 0.78, 0.825, 0.866,
    0.924, 0.984,
  ]
  const panels = [2, 3, 5, 6, 10, 11, 13, 14]
  for (let i = 0; i < bars.length; i++) {
    const u = w * bars[i]
    if (panels.includes(i)) light(holes, u + 0.069, w * bars[i + 1] - 0.069, 3.396, e - 0.635, 'grate')
    beam(u, plinth, u, e - 0.109, 0.175, 0.064)
  }
  for (const i of [0, 1]) {
    let start = i ? hi : 0,
      end = i ? w : lo
    for (const y of [plinth, 3.272]) beam(start, y, end, y, y === plinth ? 0.221 : 0.186, 0.093)
    for (const u of [0.071, 0.227]) {
      const x = i ? w - w * u : w * u
      beam(x, plinth + 0.086, x + (i ? -1 : 1) * 0.753, e - 0.118, 0.178, 0.081)
    }
  }
  for (const x of [lo, hi]) {
    beam(x, 0.113, x, e - 0.065, 0.19, 0.097)
    const u = x + (x < gateX ? -1 : 1) * 1.159
    beam(u, 0.085, u, plinth, 0.127, 0.072)
  }
  beam(0, e - 0.214, w, e - 0.214, 0.322, 0.111, oak)
  wall(
    [
      [0, -3.74],
      [w, -3.74],
      [w, e],
      [0, e],
    ],
    holes,
    cream,
  )
  for (const [a, b] of [
    [0, lo],
    [hi, w],
  ])
    flat(a, b, -0.647, 0.095, 0.023, 0xb3a99b, -34, (b - a) * 0.392, 0.446)
  flat(lo - 0.17, hi + 0.17, 2.672, 2.853, 0.11, iron)
  f.contact(lo - 0.11, hi + 0.11, 2.677, 0.17)
  f.contact(0, lo, plinth - 0.061, 0.28)
  f.contact(hi, w, plinth - 0.061, 0.28)
  const bottom = e - 0.57
  flat(lo - 0.16, hi + 0.16, bottom, bottom + 0.442, 0.149, 0xfffcf8, 63, 0.991, 0.976, 0.012, 0.004)
  if (!detail) return
  cap(lo - 0.161, hi + 0.161, bottom, 0.036, 0.155, iron)
  for (let i = 0; i < bars.length; i += 3) pin(w * bars[i], 3.24)
  // Framed information cases and the two brass escutcheons on the gate.
  for (let x of [lo - 0.687, hi + 0.674]) {
    flat(x - 0.401, x + 0.401, 3.449, 4.145, 0.027, 0x805536)
    f.contact(x - 0.427, x + 0.427, 3.475, 0.174)
    flat(x - 0.356, x + 0.356, 3.488, 4.113, 0.036, 0xe6dbbc)
    flat(x - 0.214, x + 0.241, 3.912, 3.976, 0.051, 0x3f515e)
    const ink = 0x614931
    for (let j = 0; j < 4; j++)
      flat(x - 0.248, x + 0.235 - (j % 2) * 0.076, 3.823 - j * 0.05, 3.835 - j * 0.05, 0.048, ink)
    for (let j of [-1, 1])
      for (let sign of [-1, 1]) {
        const x1 = x + j * 0.317,
          y1 = 3.79 + sign * 0.273
        flat(x1 - 0.009, x1 + 0.009, y1 - 0.009, y1 + 0.009, 0.05, ink)
      }
  }
  for (let sign of [-1, 1]) {
    let u = gateX + sign * 0.137
    g.bar(p(u, 0.984, -0.09), p(u, 1.392, -0.09), 0.018, 0xa48552, 5)
    for (let y of [0.991, 1.387]) g.bar(p(u, y, -0.177), p(u, y, -0.084), 0.014, 0xa48552, 5)
  }
}

// Eastern row of high shutters and the narrow strip above the linking wall.
export function longWall(f, shape, side) {
  const { width: w, wall, light, timber: beam, pin, flat, detail } = f
  const { central, round, eave: e } = shape
  if (round || (central && side === 0) || (!central && side === 1)) {
    wall(
      [
        [0, -3.749],
        [w, -3.749],
        [w, e],
        [0, e],
      ],
      [],
      0xf2e5cb,
    )
    return
  }
  const heights = central ? [11.175, e] : [2.62, 5.518, 8.243, e]
  const holes = []
  for (let i = 0; i < heights.length - 1; i++) {
    const h = heights[i],
      H = heights[i + 1]
    beam(0, h, w, h, 0.173, 0.1)
    f.contact(0, w, h - 0.071, 0.262)
    beam(0, h + 0.89, w, h + 0.89, 0.122, 0.061)
    const n = central ? 17 : 23
    for (let j = 0; j < n; j++) {
      let x = (j * w) / n,
        X = ((j + 1) * w) / n
      beam(x, h + 0.061, x, H - 0.067, 0.116, 0.076)
      if (j % 2 !== 1 || (central && j > 6 && j < 13)) continue
      const type = central ? 'pane' : i === 1 && j % 4 === 1 ? 'vent' : i === 0 && j % 6 === 1 ? 'grate' : 'sky'
      light(holes, x + 0.071, X - 0.071, h + 1.195, H - 0.182, type)
      if (detail && j % 4 === 1) pin(x + 0.174, h)
    }
  }
  beam(w - 0.066, heights[0], w - 0.066, e, 0.173, 0.074)
  beam(0, e - 0.093, w, e - 0.093, 0.247, 0.118)
  wall(
    [
      [0, -3.749],
      [w, -3.749],
      [w, e],
      [0, e],
    ],
    holes,
    cream,
  )
  if (!central) flat(0, w, -0.682, 0.169, 0.022, 0xab9e8d, -34, w * 0.344, 0.376)
}

export function eaves(f, e, spots) {
  const { width: w, point: p, g, timber: beam, detail } = f
  beam(-0.231, e - 0.027, w + 0.232, e - 0.027, 0.212, 0.181, 0x68554c)
  f.contact(0.014, w - 0.014, e - 0.097, 0.647, true)
  const gutter = e - 0.137
  g.bar(p(-0.238, gutter, 0.211), p(w + 0.239, gutter, 0.211), 0.081, 0x564f4b, detail ? 7 : 4)
  if (!detail) return
  for (let x = 0.17; x < w; x += 0.82) {
    f.flat(x - 0.021, x + 0.014, gutter - 0.085, gutter + 0.064, 0.294, 0x342d27)
    f.cap(x - 0.021, x + 0.014, gutter - 0.087, 0.097, 0.294, 0x342d27)
  }
  for (const t of spots) {
    const x = t * w
    g.bar(p(x, gutter, 0.214), p(x, 0.161, 0.211), 0.064, 0x605950, 7)
    for (let y = 0.22; y < gutter - 0.042; y += 1.816) {
      g.bar(p(x, y, 0.213), p(x, y + 0.048, 0.213), 0.081, 0x3c3530, 7)
      f.cap(x - 0.054, x + 0.054, y, 0.047, 0.227, iron)
    }
    g.bar(p(x, 0.17, 0.212), p(x, 0.069, 0.344), 0.066, 0x504840, 7)
  }
}
