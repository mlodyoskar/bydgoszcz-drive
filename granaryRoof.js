// Inverse distance from the eave to a height on the curved roof.
// Interpolate along the surface so the courses on the barrel keep the
// same physical pitch as the straight roof of the neighbouring store.
export function section(round, central) {
  const eave = round ? 5.298 : central ? 13.5 : 10.91
  const peak = round ? 12.68 : central ? 19.23 : 16.19
  const height = (x) => (round ? Math.pow(Math.max(0, 1 - x * x), 0.531) * (1 - 0.34 * x) : 1 - x)
  const profile = (u) => eave + (peak - eave) * height(Math.abs(2 * u - 1))
  const at = (y) => {
    if (y <= eave) return 1
    if (y >= peak) return 0
    const H = (y - eave) / (peak - eave)
    if (!round) return 1 - H
    let lo = 0,
      hi = 1
    for (let i = 0; i < 15; i++) {
      let mid = (lo + hi) * 0.5
      if (height(mid) > H) lo = mid
      else hi = mid
    }
    return (lo + hi) * 0.5
  }
  const vertex = (i, n) => {
    if (!round) return i / n
    const c = 0.5 - 0.5 * Math.cos((Math.min(i, n - i) * Math.PI) / n)
    return i > n * 0.5 ? 1 - c : c
  }
  return { round, central, eave, peak, profile, at, vertex }
}
const verge = 0x43332a,
  cap = 0x574639,
  drip = 0x5d5653
export function slope(f, shape, half, side) {
  const { point: p, width: w, g, detail } = f
  const { eave, peak, round, central, profile, at } = shape
  const n = round ? (detail ? 16 : 9) : 1
  const tint = round ? 0xfff9f1 : central ? 0xffede0 : 0xfde5db
  let prev = 0
  for (let j = 0; j < n; j++) {
    const t = round ? 1 - Math.cos((j * Math.PI * 0.5) / n) : 0
    const u = round ? 1 - Math.cos(((j + 1) * Math.PI * 0.5) / n) : 1
    const h = profile(0.5 * t),
      H = profile(0.5 * u)
    const dz = t * half,
      DZ = u * half
    const step = Math.hypot(H - h, DZ - dz)
    const A = p(-0.279, h, -dz),
      B = p(w + 0.288, h, -dz),
      C = p(w + 0.288, H, -DZ),
      D = p(-0.279, H, -DZ)
    g.quad(A, B, C, D, 54, tint, (w + 0.567) / 4.09, step / 3.03, prev / 3.03)
    for (const x of [-0.282, w + 0.291]) {
      const foot = x < 0 ? 0.009 : w - 0.009
      g.quad(p(x, h - 0.202, -dz), p(x, H - 0.202, -DZ), p(x, H + 0.021, -DZ), p(x, h + 0.021, -dz), 19, verge)
      g.quad(
        p(x, h - 0.203, -dz),
        p(x, H - 0.203, -DZ),
        p(foot, H - 0.203, -DZ),
        p(foot, h - 0.203, -dz),
        19,
        0x231e19,
      )
      if (detail)
        g.quad(
          p(x, h + 0.016, -dz),
          p(x, H + 0.016, -DZ),
          p(foot, H + 0.016, -DZ),
          p(foot, h + 0.016, -dz),
          19,
          drip,
        )
    }
    prev += step
  }
  const offset = 0.262
  g.quad(
    p(-offset, eave - 0.024, 0.197),
    p(w + offset, eave - 0.024, 0.197),
    p(w + offset, eave, 0.0),
    p(-offset, eave, 0.0),
    54,
    tint,
    w / 4.09,
    0.054,
  )
  if (side === 0)
    g.bar(p(-0.309, peak + 0.014, -half), p(w + 0.308, peak + 0.014, -half), 0.122, 0xb66444, detail ? 8 : 4)
  if ((round && side === 0) || (!central && side === 1 && !round)) return

  // At the western entrance five lower and five middle dormers follow
  // the curve, with the three smaller hoods tucked below the ridge.
  let rows
  if (round)
    rows = [
      [5.99, 1.108, [0.193, 0.327, 0.495, 0.663, 0.797]],
      [8.443, 0.932, [0.193, 0.327, 0.495, 0.663, 0.797]],
      [10.497, 0.816, [0.193, 0.495, 0.797]],
    ]
  else if (central && side === 1)
    rows = [
      [14.113, 1.121, [0.288, 0.702]],
      [16.942, 0.746, [0.331, 0.665]],
    ]
  else if (central) rows = [[14.036, 1.062, [0.347, 0.777]]]
  else rows = [[11.332, 1.269, [0.227, 0.737]]]
  for (const [h, size, centers] of rows) {
    const H = h + size
    const face = -(1 - at(h)) * half + 0.034
    const rise = H + Math.min(0.664, (peak - H) * 0.31)
    const top = -(1 - at(rise)) * half - 0.024
    for (const u of centers) {
      const x = u * w,
        W = size * 0.235 + 0.291
      const foot = face + 0.008
      const F = (v, y, z) => p(x + v * W, y, z)
      g.quad(F(-1, h - 0.07, face), F(1, h - 0.07, face), F(1, H, face), F(-1, H, face), -33, 0x78594b, 0.448, 0.42)
      const trim = H - 0.073
      g.quad(
        F(-0.817, h + 0.096, foot),
        F(0.817, h + 0.096, foot),
        F(0.817, trim, foot),
        F(-0.817, trim, foot),
        -21,
        0x899aa3,
      )
      for (const i of [-1, 1]) {
        g.tri(F(i, h - 0.091, face), F(i, H, face), F(i, rise, top), 19, verge)
        if (detail)
          g.quad(
            F(i * 1.225, H - 0.105, face + 0.13),
            F(i * 1.225, H + 0.011, face + 0.13),
            F(i * 1.225, rise + 0.047, top),
            F(i * 1.225, rise - 0.081, top),
            19,
            cap,
          )
      }
      g.quad(
        F(-1.225, H, face + 0.13),
        F(1.225, H, face + 0.13),
        F(1.225, rise + 0.038, top),
        F(-1.225, rise + 0.038, top),
        54,
        0xffedde,
        W * 0.622,
        Math.hypot(face - top, rise - H) * 0.323,
      )
      f.flat(x - W * 1.225, x + W * 1.225, H - 0.094, H + 0.018, face + 0.133, verge)
      if (!detail) continue
      f.flat(x - 0.024, x + 0.024, h + 0.084, trim, foot + 0.021, verge)
      f.flat(x - W * 0.841, x + W * 0.841, h + size * 0.467, h + size * 0.467 + 0.041, foot + 0.023, verge)
      f.flat(x - W, x + W, h + 0.047, h + 0.097, foot + 0.053, drip)
      f.cap(x - W, x + W, h + 0.091, foot, foot + 0.056, drip)
      for (const i of [-1, 1]) g.bar(F(i * 1.227, H, face + 0.142), F(i * 1.227, rise + 0.054, top), 0.026, drip, 4)
    }
  }
}
