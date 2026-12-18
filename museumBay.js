// The three river elevations each have their own bay widths, stairs of
// cross-rails and loading windows. Measurements read from the front and
// oblique views, with the original footprint and datum from the game.
// https://commons.wikimedia.org/wiki/File:Bdg_Spichrze_8_07-2013.jpg
// https://commons.wikimedia.org/wiki/File:7-11_Grodzka_Street_in_Bydgoszcz_01.jpg
// https://commons.wikimedia.org/wiki/File:Bydgoszcz_Stare_Spichrze.JPG
const oak = 0x5a5e61
const cream = 0xfff2dc
export function gabledStore(f, shape) {
  const { round, central, eave, peak, profile, at } = shape
  const { g, point: P, width: w, wall, gate, light, timber: beam, pin, detail } = f
  const sill = 2.611
  const ground = []
  const door = (x, width, top = 2.028) => gate(ground, x * w - width * 0.5, x * w + width * 0.5, 0.054, top)
  const bar = (x, y, W = 0.855) => gate(ground, x * w - W * 0.5, x * w + W * 0.5, y, y + 0.925, 'grate', 0.089)
  if (central) {
    door(0.248, 1.386)
    door(0.72, 1.418)
  } else if (round) {
    door(0.498, 1.629)
    bar(0.782, 0.45, 0.986)
    bar(0.184, 0.586, 0.843)
  } else {
    door(0.483, 1.535)
    bar(0.214, 1.084, 0.737)
    bar(0.796, 0.942, 0.79)
  }
  wall(
    [
      [0, -3.61],
      [w, -3.61],
      [w, sill],
      [0, sill],
    ],
    ground,
    0xf5dfbd,
  )
  f.flat(0, w, -0.67, 0.022, 0.011, 0xb6aaa0, -34, w * 0.43, 0.36)
  f.contact(0.012, w - 0.012, sill - 0.067, 0.365, true)
  const frame = [],
    outline = [
      [0, sill],
      [w, sill],
    ]
  const count = round ? (detail ? 32 : 18) : 2
  for (let i = count; i >= 0; i--) {
    const u = shape.vertex(i, count)
    outline.push([w * u, profile(u)])
  }
  const rise = central
    ? [sill, 5.575, 8.448, 11.246, eave, 16.161]
    : round
      ? [sill, eave, 7.912, 10.172]
      : [sill, 5.497, 8.248, eave, 13.43]
  const grid = (
    central
      ? [0.014, 0.159, 0.291, 0.432, 0.565, 0.716, 0.843, 0.988]
      : round
        ? [0.012, 0.167, 0.301, 0.431, 0.563, 0.703, 0.835, 0.989]
        : [0.017, 0.143, 0.273, 0.418, 0.58, 0.719, 0.851, 0.983]
  ).map((t) => t * w)
  const clipped = (z, z2, y, h, b = 0.144, d = 0.065, c) => {
    const l = y > eave ? (1 - at(y)) * 0.5 * w : 0
    const x = Math.max(z, l),
      X = Math.min(z2, w - l)
    if (X - x > 0.031) beam(x, y, X, h, b, d, c)
  }
  for (let i = 0; i < grid.length; i++) {
    let x = grid[i]
    beam(x, sill, x, profile(x / w) - 0.056, i === 0 || i === 7 ? 0.188 : 0.161, 0.073)
  }
  for (let j = 0; j < rise.length; j++) {
    const y = rise[j],
      Y = rise[j + 1] || peak - 0.635,
      H = Y - y
    clipped(0, w, y, y, j === 0 ? 0.266 : 0.194, 0.111, oak)
    if (j && y <= eave) f.contact(0.04, w - 0.04, y - 0.087, 0.211)
    const head = j === rise.length - 1
    const cargo = !head && !round
    const widths = Array(7)
    if (!head) {
      for (const q of round && j === 2 ? [2, 4] : [1, 5]) {
        const left = grid[q],
          right = grid[q + 1]
        if (Math.min(profile(left / w), profile(right / w)) < Y - 0.146) continue
        const short = !central && !round && j === 0
        widths[q] = [short ? y + 0.962 : y + H * 0.482, Y - 0.142, j > 0 ? 'sky' : 'pane']
      }
    }
    const a = grid[3],
      b = grid[4]
    if (cargo) widths[3] = [y + 0.143, Y - 0.154, 'cargo']
    else if (round) {
      if (j === 0) widths[3] = [y + 1.002, Y - 0.301, 'cross']
      if (j === 1) widths[3] = [y + 0.156, y + 1.062, 'pane']
      if (j === 3) widths[3] = [y + 0.151, y + 0.969, 'sky']
    } else widths[3] = [y + 0.197, Math.min(y + 1.323, profile(a / w) - 0.222), 'vent']
    if (!round && !head && j === rise.length - 2) {
      for (const q of [2, 4]) {
        const left = grid[q],
          right = grid[q + 1]
        if (Math.min(profile(left / w), profile(right / w)) >= Y - 0.049)
          widths[q] = [y + 0.526 * H, Y - 0.119, 'sky']
      }
    }
    for (let i = 0; i < 7; i++) {
      let lo = grid[i],
        hi = grid[i + 1]
      if (widths[i]) {
        const [bottom, top, kind] = widths[i]
        if (top > bottom + 0.22) {
          light(frame, lo + 0.074, hi - 0.074, bottom, top, kind)
          if (bottom > y + 0.282) beam(lo, bottom - 0.042, hi, bottom - 0.042, 0.12, 0.087)
          if (top < Y - 0.225) beam(lo, top + 0.036, hi, top + 0.036, 0.132, 0.089)
        }
      }
    }
    const stops = head ? [0.428, 0.775] : round ? [0.487] : [0.298, 0.611]
    for (const z of stops) {
      const h = y + z * H
      let left = 0
      for (let i = 0; i < 7; i++) {
        const span = widths[i]
        if (!span || h < span[0] - 0.173 || h > span[1] + 0.164) continue
        clipped(left, grid[i], h, h)
        left = grid[i + 1]
      }
      clipped(left, w, h, h)
    }
    if (y < eave && central) {
      for (const i of [0, 1]) {
        beam(grid[1 + i * 5], y + 0.09, grid[i * 7], Y - 0.047, 0.163, 0.095)
        pin(grid[i * 7], y + 0.071, j % 2 === 0)
      }
    }
    if (y <= eave) for (let i of [2, 5]) pin(grid[i] + 0.141, y + 0.069)
    if (central && y < eave) pin(grid[3] - 0.124, y + 0.056)
  }
  if (!central)
    for (const i of [0, 1]) {
      const u = i ? 6 : 1
      beam(grid[u], sill + 0.054, grid[7 * i], eave - 0.096, 0.171, 0.098)
      pin(grid[u], sill + 0.094, true)
    }
  if (!round) {
    for (const i of [0, 1]) {
      beam(w * i, eave - 0.024, w * 0.5, peak, 0.181, 0.122)
      if (central) beam((0.44 + i * 0.12) * w, peak - 0.786, w * 0.5, peak - 1.42, 0.101, 0.079)
    }
  }
  wall(outline, frame, cream)
  if (detail) {
    for (const x of grid) {
      f.flat(x - 0.067, x + 0.067, sill - 0.127, sill + 0.063, 0.158, 0x42322b)
      f.cap(x - 0.069, x + 0.069, sill + 0.063, 0.109, 0.16, 0x786052)
      for (const y of rise)
        if (y < profile(x / w) - 0.117) {
          g.bar(P(x, y, 0.111), P(x, y, 0.137), 0.029, 0x907861, 5)
        }
    }
    const [x, , z] = P(0.494 * w, 0, 0.341)
    ;(g.bulbs ??= []).push({ x, z, y: g.base + eave * 0.785, old: true, radius: w * 0.86, strength: 0.726 })
  }
}

// At Grodzka the grain stores meet a higher street. Two gables are
// masonry here, the eastern one retains its exposed timber structure.
// https://www.bydgoszcz.pl/aktualnosci/tresc/muzeum-historii-bydgoszczy-kolejny-krok/
export function grodzka(f, shape) {
  const { round, central, eave, profile } = shape
  const { width: w, gate, wall, flat, detail, light, timber: beam } = f
  const base = round ? 2.206 : central ? 2.055 : 1.877
  const top = central ? 6.393 : round ? 5.481 : 2.626
  const n = round ? (detail ? 32 : 18) : 2
  const holes = [],
    plain = []
  const outline = [
    [0, top],
    [w, top],
  ]
  for (let j = n; j >= 0; j--) {
    const u = shape.vertex(j, n)
    outline.push([w * u, profile(u)])
  }
  const window = (list, u, y, h, W, type = 'pane') => light(list, w * u - W * 0.5, w * u + W * 0.5, y, y + h, type)
  const door = (u, y, W, k = 'gate') => gate(plain, w * u - W * 0.5, w * u + W * 0.5, base, y, k, 0.129)
  if (round) {
    door(0.47, 7.98, 1.512)
    for (let x of [0.182, 0.811]) {
      gate(plain, w * x - 0.368, w * x + 0.368, base + 1.047, base + 2.409, 'grate')
      gate(plain, w * x - 0.328, w * x + 0.328, 6.763, 7.917, 'grate')
    }
    for (let x of [0.35, 0.652]) window(plain, x, 9.107, 1.065, 0.707, 'vent')
    window(plain, 0.504, 11.136, 0.743, 0.616)
    wall([[0, -3.5], [w, -3.5], ...outline.slice(2)], plain, 0xf6e2ce)
    if (detail)
      for (let i of [0, 1]) {
        const x = w * 0.47 + (i ? 1 : -1) * 0.86
        flat(x - 0.052, x + 0.052, base, 8.037, 0.034, 0x594236)
        f.strap(x, 6.643, x + (i ? 1 : -1) * 0.33, 7.807, 0.051, 0.041)
        f.flat(x - 0.094, x + 0.094, 7.79, 7.935, 0.055, 0x2d2621)
        f.pin(x, 7.881, true)
      }
  } else if (central) {
    for (let x of [0.28, 0.748]) door(x, 5.773, 1.479)
    wall(
      [
        [0, -3.5],
        [w, -3.5],
        [w, top],
        [0, top],
      ],
      plain,
      0xecd7ba,
    )
    for (const x of [0.197, 0.352, 0.648, 0.803]) {
      for (let j = 0; j < 3; j++) {
        if (j === 2 && (x < 0.3 || x > 0.7)) continue
        const y = top + 0.36 + j * 2.888
        const l = w * x - 0.373,
          r = w * x + 0.373
        gate(holes, l, r, y, y + 1.32, 'grate', 0.126)
        if (detail) flat(l - 0.07, r + 0.07, y - 0.078, y, 0.041, 0xc0ad96)
      }
    }
    window(holes, 0.497, 15.121, 1.336, 0.979, 'vent')
    wall(outline, holes, 0xc8cacb, -31)
    if (detail)
      for (const y of [6.409, 9.151, 12.11]) {
        f.contact(0.08, w - 0.08, y - 0.04, 0.312, true)
        for (const u of [0.071, 0.483, 0.914]) f.pin(w * u, y, true)
      }
    for (const y of [6.415, 9.142, 12.068]) {
      flat(0.014, w - 0.014, y - 0.049, y + 0.061, 0.063, 0x653a2a)
      f.cap(0.014, w - 0.014, y + 0.062, 0, 0.078, 0x85574b)
    }
  } else {
    gate(plain, w * 0.5 - 0.882, w * 0.5 + 0.882, base, 4.36, 'gate', 0.106)
    for (const x of [0.189, 0.813]) window(plain, x, base + 0.617, 1.287, 0.775, 'grate')
    const levels = [4.897, 7.864, 10.91, 13.425]
    for (let i = 0; i < levels.length; i++) {
      let y = levels[i]
      const a = i === 3 ? w * 0.254 : 0
      beam(a, y, w - a, y, 0.194, 0.089)
      const h = y + 1.286
      const edge = h < eave ? 0 : (1 - shape.at(h)) * 0.5 * w
      if (i !== 3) {
        beam(edge, h, w * 0.421, h, 0.149, 0.054)
        beam(w * 0.579, h, w - edge, h, 0.149, 0.054)
        window(plain, 0.5, y + 0.166, i === 2 ? 2.282 : 2.51, w * 0.158 - 0.129, 'cargo')
      }
      if (i < 2) for (const x of [0.201, 0.799]) window(plain, x, h + 0.078, 1.127, 0.918)
    }
    const columns = [0.019, 0.133, 0.269, 0.421, 0.579, 0.731, 0.867, 0.981]
    for (const u of columns) beam(u * w, base, u * w, profile(u) - 0.058, 0.151, 0.072)
    window(plain, 0.5, 13.672, 0.867, 0.852, 'vent')
    for (const side of [0, 1]) beam((side ? 0.867 : 0.133) * w, base, side * w, eave - 0.051, 0.179, 0.119)
    wall([[0, -3.5], [w, -3.5], ...outline.slice(2)], plain, cream)
  }
  flat(0, w, base - 0.674, base - 0.011, 0.021, 0xb8a690, -34, w / 2.54, 0.34)
}
