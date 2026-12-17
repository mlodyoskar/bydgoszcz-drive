import { forecourts } from './gorzShopsPlan.js'
import { vehicle, vehicleBounds } from './motors.js'
import { hash, rng } from './util.js'
import { furnish } from './gorzShopsProps.js'

const fillRates = { 11800: 0.56, 67940: 0.282, 62499: 0.421, 22663: 0.579, 38339: 0.47, 25448: 0.481, 63130: 0.376 }
const gold = 0xe6cc72,
  white = 0xe3e0cf,
  asphalt = 0x5c5b52

// Align the mask with terrain triangles. There is no separate floating
// plane under the vehicle. Surfaces are rendered by the pavement shader.
function paved(f, pts, paint = '#00ff00') {
  const xx = [],
    zz = [],
    outline = []
  for (let j = 0; j < pts.length; j += 2) {
    let [x, , z] = f.p(pts[j], 0, pts[j + 1])
    xx.push(x)
    zz.push(z)
    outline.push(x, z)
  }
  const row = [6, outline, 0, [xx.length]]
  row.paving = paint
  f.d.cover(Math.min(...xx) - 2, Math.min(...zz) - 2, Math.max(...xx) + 2, Math.max(...zz) + 2, (c) =>
    c.land.push(row),
  )
}

function slots(f, lot) {
  const { d, b } = f
  const list = []
  const random = rng(hash(b.index, 196))
  for (const [a, v, n, step, dir, role, turn] of lot.rows) {
    for (let j = 0; j < n; j++) {
      const u = a + step * j
      let x = turn ? a : u,
        z = turn ? v + step * j : v
      const reverse = random() < 0.38,
        sign = (reverse ? -1 : 1) * dir
      const [X, , Z] = f.p(x, 0, z)
      const ux = sign * (turn ? -f.ux : -f.uz),
        uz = sign * (turn ? -f.uz : f.ux)
      const used = random() < fillRates[b.index] && role !== 'blue' && role !== 'hatch' && role !== 'ev'
      let type = used ? [1, 0, 3, 2, 2, 0, 1, 1, 4, 0, 2, 5][Math.floor(random() * 12)] : null
      if (type === 4 && step < 2.53) type = 2
      if (type != null) {
        const box = { x: X, z: Z, ux, uz, ...vehicleBounds(type), stall: true }
        d.cover(X - 3, Z - 3, X + 3, Z + 3, (c) => c.cars.push(box))
      }
      list.push({ x: X, z: Z, ux, uz, u: x, v: z, role, turn, step, dir, type, end: j === n - 1 })
    }
  }
  b.shopBays = list
}

export function assignLot(f) {
  const lot = forecourts[f.b.index]
  if (!lot) return
  for (let p of lot.paved) paved(f, p)
  slots(f, lot)
  for (const item of lot.furniture) {
    // The street dataset contains short generic parcel terminals on three
    // of the same surveyed points. Retain the source POIs without streaming
    // another casing or collision shape through our fitted lockers.
    const [key, u, v] = item
    if (key === 'locker' || key === 'parcel') {
      const [x, , z] = f.p(u, 0, v)
      f.d.cover(x - 1, z - 1, x + 1, z + 1, (c) => {
        if (c.props) c.props = c.props.filter((p) => p.type !== 14 || Math.hypot(p.x - x, p.z - z) > 0.86)
      })
    }
    furnish(f, item, true)
  }
}

function parkingPaint(f, bay) {
  const { u, v, turn, dir, role, step, end } = bay
  const { g } = f
  const half = step * 0.5
  const P = (x, z, h) => (turn ? f.p(u - z * dir, h, v + x) : f.p(u + x, h, v + z * dir))
  function segment(l, b, r, t, w, c = white, h = 0.081) {
    const n = Math.max(1, Math.ceil(Math.hypot(r - l, t - b) / 1.31))
    const s = (w * 0.5) / Math.hypot(r - l, t - b),
      dx = -(t - b) * s,
      dz = (r - l) * s
    for (let j = 0; j < n; j++) {
      let x = l + ((r - l) * j) / n,
        X = l + ((r - l) * (j + 1)) / n,
        z = b + ((t - b) * j) / n,
        Z = b + ((t - b) * (j + 1)) / n
      g.quad(P(x - dx, z - dz, h), P(x + dx, z + dz, h), P(X + dx, Z + dz, h), P(X - dx, Z - dz, h), 19, c)
    }
  }
  if (role) {
    let c = role === 'ev' ? 0x3f896a : 0x3977ad
    for (let k = 0; k < 3; k++) {
      let l = -2.477 + 1.655 * k
      g.quad(
        P(-half, l, 0.066),
        P(half, l, 0.066),
        P(half, l + 1.652, 0.066),
        P(-half, l + 1.652, 0.066),
        53,
        c,
        step * 0.41,
        0.623,
      )
    }
    if (role === 'blue') {
      for (let j = 0; j < 10; j++) {
        const a = 1.504 + 0.532 * j,
          b = a + 0.541
        segment(
          -0.166 + 0.524 * Math.cos(a),
          -0.183 + 0.524 * Math.sin(a),
          -0.166 + 0.524 * Math.cos(b),
          -0.183 + 0.524 * Math.sin(b),
          0.104,
        )
      }
      for (let j = 0; j < 7; j++) {
        let a = (j * Math.PI * 2) / 7,
          b = ((j + 1) * Math.PI * 2) / 7
        g.tri(
          P(-0.28, 0.91, 0.084),
          P(-0.28 + 0.164 * Math.cos(a), 0.91 + 0.164 * Math.sin(a), 0.084),
          P(-0.28 + 0.164 * Math.cos(b), 0.91 + 0.164 * Math.sin(b), 0.084),
          19,
          white,
        )
      }
      for (let [a, b, x, y] of [
        [-0.263, 0.693, -0.132, 0.053],
        [-0.193, 0.414, 0.322, 0.414],
        [-0.198, 0.038, 0.391, 0.038],
        [0.348, 0.104, 0.64, -0.478],
        [0.593, -0.46, 0.883, -0.414],
      ])
        segment(a, b, x, y, 0.127)
    } else if (role === 'hatch') {
      segment(-half + 0.08, -2.36, half - 0.08, 2.38, 0.096)
      segment(-half + 0.08, 2.38, half - 0.08, -2.36, 0.096)
    } else if (role === 'ev') {
      segment(0.231, 1.128, -0.385, -0.022, 0.182)
      segment(-0.425, -0.022, 0.373, 0.058, 0.164)
      segment(0.271, 0.093, -0.31, -0.973, 0.168)
    }
  }
  for (let s of end ? [-half, half] : [-half]) {
    segment(s, -2.48, s, 2.478, 0.086)
    segment(s - 0.16, -2.466, s + 0.16, -2.466, 0.084)
  }
  segment(-half, 2.435, half, 2.435, 0.085, role ? white : 0xd9d3bd)
  if (role === 'blue' && [67940, 62499].includes(f.b.index)) {
    for (let a of [-0.741, -0.485, 0.227, 0.514]) {
      let h = a < -0.68 || a > 0.48 ? 0.081 : 0.098
      let col = a === -0.485 || a === 0.227 ? gold : 0x373c40
      const w = a < -0.68 ? 0.256 : a === -0.485 ? 0.712 : a === 0.227 ? 0.287 : 0.226
      g.quad(
        P(a, 1.939, 0.083 + h),
        P(a + w, 1.939, 0.083 + h),
        P(a + w, 2.11, 0.083 + h),
        P(a, 2.11, 0.083 + h),
        19,
        col,
      )
      g.quad(P(a, 1.939, 0.048), P(a + w, 1.939, 0.048), P(a + w, 1.939, 0.083 + h), P(a, 1.939, 0.083 + h), 19, col)
    }
  }
}
function drawSlots(f) {
  const { g, b, d } = f
  const drape = g.drape,
    base = g.base
  g.drape = d.ground
  g.base = 0
  for (const bay of b.shopBays) {
    let { x, z, ux, uz, type, u, v, turn } = bay
    if (f.detail) parkingPaint(f, bay)
    if (type == null) continue
    const w = turn ? 2.135 : 0.852,
      k = turn ? 0.852 : 2.135
    if (f.detail) {
      g.quad(
        f.p(u - w, 0.083, v - k),
        f.p(u + w, 0.083, v - k),
        f.p(u + w, 0.083, v + k),
        f.p(u - w, 0.083, v + k),
        19,
        asphalt,
      )
      vehicle(g, x, z, ux, uz, hash(x, z), false, type)
    } else {
      // Five broad surfaces preserve the silhouette at the lower level.
      const color = [0xb8b8b2, 0xc0ad9a, 0x596068, 0x3b4146, 0xc5c5c1, 0x756557][type]
      const hip = type >= 3 && type <= 4 ? 1.029 : 0.892
      let A = f.turn(u, v, turn ? 1 : 0)
      A.box(-0.851, 0.851, 0.193, hip, -2.107, 2.11, color)
      A.box(-0.782, 0.782, hip, hip + (type === 4 ? 0.986 : 0.54), -1.228, 1.325, 0x36434b, color)
    }
  }
  g.drape = drape
  g.base = base
}
export function parking(f) {
  const plan = forecourts[f.b.index]
  if (!plan) return
  drawSlots(f)
  for (const item of plan.furniture) furnish(f, item, false)
}
