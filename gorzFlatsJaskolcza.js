import { ApartmentFront } from './gorzFlatsMaterial.js'
import { aperture } from './gorzFlatsOpening.js'
import { garageDoor } from './fenestraEntries.js'
import { code } from './gorzFlatsType.js'
import { balcony } from './gorzFlatsBalcony.js'

// Projected bays in front of a sloping or recessed roof plane. Keep the
// sides of a dormer buried in the pitch. The glazed aperture is a separate
// wall in front of the roof, with its own cheeks, lintel and flashing.
function projected(f, l, r, y, t, d, m, left, right, b, T, door = false, rear = -0.142) {
  const { g, s } = f,
    L = f.p(l, 0, d),
    R = f.p(r, 0, d)
  const bay = new ApartmentFront(g, f.d, f.b, s, L[0], L[2], R[0], R[2], r - l, t, f.detail)
  bay.bay(0, r - l, y, t, left - l, right - l, b, T, m, -37)
  aperture(bay, left - l, right - l, b, T, 3, 0, door, false, m)
  for (const x of [l, r]) f.side(x, y, t, rear, d, m)
  f.lip(l, r, y, rear, d, 0x867c77)
  f.lip(l, r, t, rear, d, 0xc0bcb1)
}
function xRail(f, plants, a, e, d, b, t, k) {
  balcony(f, plants, { start: a, end: e, depth: d, index: 0 }, b, t, k, 5)
  f.course(a + 0.044, e - 0.044, b - 0.194, b - 0.117, d - 0.01, d + 0.033, 0xfcf3e5)
}
function pediment(f, l, r, t) {
  const x = (l + r) * 0.5,
    g = f.g
  for (let u of [l - 0.086, r + 0.086]) {
    g.tri(f.p(u, t, 0.641), f.p(x, t + 0.674, 0.641), f.p(x, t, 0.641), 19, 0xeae3d9)
    g.quad(
      f.p(u, t, 0.699),
      f.p(x, t + 0.674, 0.699),
      f.p(x, t + 0.674, -1.336),
      f.p(u, t, -1.336),
      -32,
      0xc7b5aa,
      0.9,
      0.57,
    )
    g.quad(
      f.p(u, t - 0.064, 0.715),
      f.p(x, t + 0.61, 0.715),
      f.p(x, t + 0.696, 0.715),
      f.p(u, t + 0.022, 0.715),
      19,
      0x8e8079,
    )
  }
  if (f.detail) {
    f.course(l - 0.016, r + 0.016, t - 0.129, t - 0.068, -0.04, 0.706, 0xf6e9d8)
    f.course(l + 0.029, r - 0.029, t - 0.193, t - 0.128, 0.08, 0.605, 0xbaaa92)
  }
}
function skylight(f, x) {
  const l = x - 0.487,
    r = x + 0.487,
    P = (u, t, v = 0.018) => f.p(u, 11.8 + t, v - 0.45 * t)
  f.g.quad(P(l, 0.894, 0.071), P(r, 0.894, 0.071), P(r, 2.273, 0.071), P(l, 2.273, 0.071), 19, 0xc2bdb6)
  f.g.quad(
    P(l + 0.061, 0.968, 0.083),
    P(r - 0.061, 0.968, 0.083),
    P(r - 0.061, 2.19, 0.083),
    P(l + 0.061, 2.19, 0.083),
    -21,
    0x586776,
  )
  for (let u of [l, r]) {
    f.g.quad(P(u, 0.889, -0.112), P(u, 0.889, 0.078), P(u, 2.279, 0.078), P(u, 2.279, -0.112), 19, 0x625754)
  }
}
function front(f, low, plants) {
  const { l, h, detail } = f
  const white = 0xfff9ef,
    brick = 0xb36a59,
    iron = 0x5c4238
  const base = 2.796,
    step = (h - base) / 3
  // Three separate roll-up doors, a service room and a plinth of red render.
  const m = f.s
  f.s = { ...m, wall: brick, blank: -37, tint: 0x81705c }
  for (let i = 0; i < 3; i++) garageDoor(f, 6.544 + i * 3.383, 6.544 + (i + 1) * 3.383, low, base)
  f.s = m
  const b = Math.max(0.199, f.ground(3.564) + 0.395)
  f.bay(0, 6.544, low, base, 1.333, 5.808, b, 2.236, brick, -37)
  aperture(f, 1.333, 5.808, b, 2.236, 0, 0, false, false, brick)
  f.fill(16.693, l, low, base, brick, -37)
  f.course(0.009, l, base - 0.182, base + 0.073, -0.03, 0.121, 0x924e46)
  // Each paired balcony has a return and a single full-height glazed door.
  const groups = [
    [0, 6.444, 3.588, true],
    [6.444, 11.426, 8.981, false],
    [11.426, 14.843, 13.153, true],
    [14.843, l, 16.666, true],
  ]
  for (let k = 1; k <= 3; k++) {
    const y = base + (k - 1) * step
    for (const [a, e, x, deck] of groups) {
      const b = y + (deck ? 0.127 : 0.82),
        t = y + 2.318,
        w = deck ? 1.84 : 1.591
      f.bay(a, e, y, y + step, x - w * 0.5, x + w * 0.5, b, t, white, -37)
      aperture(f, x - w * 0.5, x + w * 0.5, b, t, k, 0, deck, false, white)
    }
    xRail(f, plants, 0.253, 6.038, 1.396, y, y + step, k)
    xRail(f, plants, 11.633, 14.879, 1.454, y, y + step, k)
    xRail(f, plants, 14.836, 18.156, 1.452, y, y + step, k)
    f.course(11.522, 18.263, y - 0.267, y - 0.201, -0.01, 1.441, 0xddd2bf)
    f.block(14.711, 14.932, y + 0.016, y + step - 0.146, 0, 0.427, 0xf1dfc4)
  }
  f.course(0.04, 11.611, h - 0.132, h + 0.049, -0.038, 0.269, 0x682f2c)
  f.course(0.037, 11.596, h - 0.228, h - 0.121, -0.018, 0.142, 0xefe1ce)
  if (!detail) return
  // The upper right pair project through the roof line. The left balcony
  // has a narrower red-tile dormer and a separate roof light to the east.
  for (let i = 0; i < 2; i++) {
    const a = 11.598 + i * 3.313,
      e = a + 3.311,
      x = (a + e) * 0.5
    projected(f, a, e, h, 15.411, 0.423, 0xf2e5d1, x - 1.026, x + 1.026, h + 0.146, 14.504, true, -0.175)
    pediment(f, a, e, 15.411)
    xRail(f, plants, a - 0.018, e + 0.04, 1.536, h + 0.032, 15.32, 4)
    f.block(a - 0.038, a + 0.106, h + 0.026, 15.185, 0.41, 0.682, 0xe1ceab)
  }
  projected(f, 2.834, 5.301, h + 0.011, 14.579, 0.052, 0xf1e4d6, 3.061, 5.08, h + 0.179, 14.056, true, -1.314)
  for (let u of [2.77, 5.302]) f.block(u, u + 0.056, h - 0.119, 14.601, -0.161, 0.114, 0x8b3833)
  f.block(2.71, 5.406, 14.557, 14.685, -1.445, 0.332, 0x963c37)
  xRail(f, plants, 2.736, 5.443, 0.924, h + 0.165, 14.565, 4)
  skylight(f, 8.627)
  // Wall mounted blue-and-white address plaque.
  f.block(l - 1.576, l - 0.471, 3.027, 3.983, 0, 0.076, 0xf4f5f2)
  f.flat(l - 1.525, l - 0.526, 3.87, 3.931, 0.083, 0x214777)
  code(f, '48', l - 1.006, 3.135, 0.083, 0.583, 0x214777)
  const x = 5.463
  f.block(x - 0.431, x + 0.417, 2.115, 2.673, 0, 0.362, 0xe1d7c9)
  f.flat(x - 0.391, x + 0.013, 2.176, 2.591, 0.37, 0x4a4b4c)
  const p = f.p(x - 0.189, 2.374, 0.381)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    f.g.quad(
      f.p(x - 0.19, 2.38, 0.384),
      f.p(x - 0.19 + 0.176 * Math.cos(a), 2.38 + 0.176 * Math.sin(a), 0.391),
      f.p(x - 0.19 + 0.165 * Math.cos(a + 0.794), 2.38 + 0.165 * Math.sin(a + 0.794), 0.387),
      p,
      19,
      0x7d7f7d,
    )
  }
  f.flat(x + 0.16, x + 0.348, 2.506, 2.564, 0.374, 0x5e8294)
  // Right drain and the dividing strip by the garages.
  const [X, , Z] = f.p(l - 0.142, 0, 0.104)
  f.g.pole(X, Z, 0.062, 15.367, 0.058, 0.054, iron, 6)
  for (let y = 0.74; y < 14; y += 2.84) f.g.pole(X, Z, y, y + 0.052, 0.073, 0.073, iron, 5)
}
function turret(f, low) {
  const { s, l, h, face } = f
  const m = 0xc47a67
  f.fill(0, l, low, 2.795, 0xa96b5e, -37)
  for (let i = 0; i < 4; i++) {
    const y = 2.795 + (h - 2.795) * i * 0.25,
      t = 2.795 + (h - 2.795) * (i + 1) * 0.25
    if (face >= 6 && face <= 10) {
      const L = face === 6 ? 0.101 : 0.021,
        R = face === 10 ? l - 0.109 : l - 0.024
      f.bay(0, l, y, t, L, R, y + 0.777, t - 0.663, m, -37)
      aperture(f, L, R, y + 0.777, t - 0.663, 3, 0, false, false, m)
    } else f.fill(0, l, y, t, m, -37)
  }
  f.g.tri(f.p(0, h), f.p(l, h), [-1676.11, 16.644, 1353.234], 54, 0xc47d6d, 0.52, 0.57)
  f.course(0, l, h - 0.086, h + 0.018, -0.042, 0.124, s.iron)
}
export function jaskolczaWall(f, low, plants) {
  if (f.b.index !== 6043) return false
  if (f.face === 18) {
    front(f, low, plants)
    return true
  }
  if (f.face >= 5 && f.face <= 11) {
    turret(f, low)
    return true
  }
  return false
}
