import { ridgeFrame } from './shell.js'
import { contains } from './util.js'
import { stepped } from './gorzFlatsTerraceData.js'

// Fitted roof penetrations. The footprint, elevation, rise and orientation
// come from the scan. Mechanical details are modelled in local coordinates.
export function roofPlant(g, b, stacks, detail) {
  if (!stacks?.length) return
  const tier = stepped[b.index]
  const { u, v } = ridgeFrame(b[3]),
    angle = Math.atan2(v, u)
  const scale = detail ? stacks.length : Math.min(stacks.length, 54)
  let rod = false
  const modern = !b.form || b.index === 36278
  for (let i = 0; i < scale; i += 6) {
    const x = b[3][0] + stacks[i] * 0.1,
      z = b[3][1] + stacks[i + 1] * 0.1
    const y =
        stacks[i + 2] * 0.1 + (b.index === 65940 ? 3.2 : b.index === 65941 ? 2.6 : b.index === 64005 ? 1.4 : 0),
      w = stacks[i + 3] * 0.1,
      d = stacks[i + 4] * 0.1,
      h = stacks[i + 5] * 0.1
    if (!detail && w * d < 1.17) continue
    if (tier) {
      let support = tier[1]
      for (let [top, loop] of tier[2]) if (contains(10 * stacks[i], 10 * stacks[i + 1], loop)) support = top
      if (Math.abs(y - support) > 0.331) continue
    }
    const pit = modern ? 0.215 : 0.58 + 0.42 * Math.max(w, d)
    const top = y + h,
      color = modern ? 0x9c9b95 : b.index % 3 ? 0xfff8ec : 0xe9e5e3
    if (detail && w < 0.46 && d < 0.5) {
      g.pole(x, z, y - pit, top, 0.131, 0.126, 0x67696b, 6)
      g.pole(x, z, top - 0.084, top + 0.011, 0.193, 0.149, 0xb7b8b2, 6)
      continue
    }
    const vent = modern && w * d > 0.69
    if (detail && b.index === 36278 && vent) {
      const n = Math.max(1, Math.round(Math.max(w, d) / 0.824))
      g.block(x, y - pit, z, w, Math.min(h, 0.34) + pit, d, 0x6a6e71, 53, angle)
      const axisX = w >= d ? u : -v,
        axisZ = w >= d ? v : u
      for (let j = 0; j < n; j++) {
        const delta = ((j + 0.5 - n * 0.5) * Math.max(w, d)) / n,
          X = x + delta * axisX,
          Z = z + delta * axisZ
        const r = Math.min(0.353, Math.min(w, d) * 0.38)
        g.pole(X, Z, y + 0.122, top - 0.08, r, r, 0x868c8c, 7)
        g.pole(X, Z, top - 0.133, top + 0.011, r * 1.17, r * 1.14, 0xa8acab, 7)
        g.pole(X, Z, top + 0.013, top + 0.019, r * 0.76, r * 0.76, 0x454949, 7)
      }
      continue
    }

    const long = w >= d,
      dx = long ? u : -v,
      dz = long ? v : u,
      a = long ? w : d,
      r = long ? d : w
    const P = (u, y, v) => [x + dx * u - dz * v, y, z + dz * u + dx * v]
    if (modern) {
      g.block(x, y - pit, z, w, h + pit, d, color, 53, angle)
    } else {
      // Keep courses level across all returns, even where an offset ridge
      // cuts into one side of the stack. The cap covers the open top.
      const corners = [[-a, -r], [a, -r], [a, r], [-a, r]]
      for (let j = 0; j < 4; j++) {
        const [u0, v0] = corners[j], [u1, v1] = corners[(j + 1) % 4]
        g.quad(
          P(u0 / 2, y - pit, v0 / 2), P(u1 / 2, y - pit, v1 / 2),
          P(u1 / 2, top, v1 / 2), P(u0 / 2, top, v0 / 2),
          56, color, (j % 2 ? r : a) / 2, (h + pit) / 2,
        )
      }
    }
    g.block(x, top - 0.046, z, w + 0.095, 0.084, d + 0.095, modern ? 0xc0c4c0 : 0x706b65, 19, angle)
    if (!detail) continue
    if (h > 0.45) {
      g.block(x, y - 0.127, z, w + 0.092, 0.231, d + 0.092, 0x646869, 19, angle)
      if (!rod && a > 0.88 && r > 0.48) {
        rod = true
        const [X, , Z] = P(a / 2 - 0.075, top, r / 2 - 0.082)
        g.pole(X, Z, top, top + 0.92, 0.018, 0.009, 0x747676, 4)
        g.pole(X, Z, top, top + 0.114, 0.044, 0.039, 0x535550, 5)
      }
    }
    if (vent) {
      for (const side of [-1, 1]) {
        const h0 = Math.min(0.57, h - 0.118),
          l = side * (r * 0.5 + 0.013)
        g.quad(
          P(-a * 0.4, top - h0, l),
          P(a * 0.4, top - h0, l),
          P(a * 0.4, top - 0.11, l),
          P(-a * 0.4, top - 0.11, l),
          19,
          0x494c4b,
        )
        for (let j = 1; j <= 3; j++) {
          const Y = top - 0.114 - j * (h0 - 0.101) * 0.25
          g.quad(
            P(-a * 0.4, Y, l),
            P(a * 0.4, Y, l),
            P(a * 0.4, Y + 0.023, l + 0.026 * side),
            P(-a * 0.4, Y + 0.023, l + 0.026 * side),
            19,
            0x9f9e98,
          )
        }
      }
    } else if (h > 0.56) {
      for (let j = 0; j < Math.min(3, Math.max(1, Math.floor(a / 0.39))); j++) {
        const [X, , Z] = P(-a * 0.5 + 0.218 + j * 0.376, top, 0)
        g.pole(X, Z, top, top + 0.19, 0.122, 0.115, 0x777b79, 6)
        g.pole(X, Z, top + 0.19, top + 0.212, 0.146, 0.146, 0x3e3f40, 6)
      }
    }
  }
}
