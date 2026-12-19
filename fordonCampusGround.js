import {cafePart} from './cafeFurniture.js'
import {markPart,recordPart} from "./fittings.js"
import {
  campus,
  local,
  world,
  aluminium,
  anthracite,
  white,
  maroon,
  stone,
  light,
  emblem,
  lights,
  piece,
  bearing,
} from './fordonCampusForm.js'
import { along, lay } from './masonry.js'
import { vehicle } from './motors.js'
import { bench } from './outdoors.js'
import { lettering } from './villaText.js'
import { bush,sprays } from './wood.js'
import { rng, hash, TAU } from './util.js'

const PI = Math.PI
const smallPots = [3.927,12.976]
// The long planting rows consist of individual precast boxes. Keep the
// keys at their centres so a side swipe removes just the impacted module.
const troughs = Array.from({length:12},(_,i)=>[-126.473+Math.floor(i/3)*13.344+(i%3-1)*1.519,58.215])
const south = [88.197, 113.884],
  north = [81.589, 58.621]
const poles = [
  [-27.219, 44.764],
  [-33.326, 51.865],
  [-73.595, 74.145],
  [-48.418, 74.145],
]
const flags = [65.121, 68.973, 72.813, 91.669, 95.557, 99.383].map((z) => [39.322, z])
const arrows = [
  [32.417, 33.453, -0.353],
  [-17.237, 27.027, 0.738],
  [43.627, 107.976, 2.1],
  [-13.721, -141.151, -1.79],
]
const seats = [
  [39.738, 57.48, 1.569],
  [39.751, 78.952, 1.569],
  [40.022, 86.241, 1.569],
  [39.886, 103.208, 1.569],
  [75.184, 116.362, -1.371],
  [77.68, 105.551, -1.375],
  [88.271, 72.527, -1.672],
]
const lamps = [
  [56.524, 58.641],
  [56.717, 105.642],
  [14.901, 63.918],
  [14.162, 106.34],
  [-9.574, 26.199],
  [7.262, 35.131],
  [67.84, 27.322],
  [83.751, 31.826],
  [108.344, 67.091],
  [124.125, 92.884],
]
const parking = [
  [-1.23, -190.261, 17, 0.449],
  [9.754, -192.062, 18, 0.413],
  [99.294, -125.356, 34, 0.527],
  [117.042, -121.014, 32, 0.478],
]
function mowing(cover) {
  // Four-metre turf samples are separate from pavement masks. Keeping the
  // adjacent street and path masks avoids turf painted over crossings.
  const stride = 5881
  if (cover?.length !== stride * 4801) return
  for (let x = 8664; x <= 8968; x += 4)
    for (let z = -2116; z <= -1892; z += 4) {
      const [u, v] = local(x, z)
      let lawn = u > 45 && u < 134 + 0.076 * v && v > 34.5 && v < 118.7
      lawn ||= u > 1.3 && u < 46.1 && v > 35.09 && v < 113.6 && Math.hypot(u - 4.817, v - 83.493) > 14.75
      lawn ||= u > 98 && u < 136 && v > 114.3 && v < 166.2
      if (!lawn) continue
      const i = (x + 9120) / 4 + ((z + 10080) / 4) * stride
      cover[i] = 8
    }
}
export function attachGround(d, cover) {
  mowing(cover)
  const [u, v] = world(107, 83)
  d.cover(u - 49, v - 48, u + 51, v + 48, (c) => {
    for (let i = 0; i < c.trees.length; i += 3) {
      const [x, z] = local(c.trees[i], c.trees[i + 1])
      if (Math.hypot(x - 108, z - 76.3) < 0.33) {
        c.trees[i + 2] = 8.712
        if (c.kinds) c.kinds[i / 3] = 3
      } else if (x > 87.3 && x < 139.6 && z > 42.5 && z < 115.5)
        c.trees[i + 2] = Math.min(x < 100 ? 1.88 : 3.683, c.trees[i + 2])
    }
  })
  const lawn = d.at(...world(58, 78))
  lawn.fordon = (lawn.fordon || 0) | 2
  const court = d.at(...world(2, -131))
  court.fordon = (court.fordon || 0) | 4
  const west = d.at(...world(-92, 67))
  west.fordon = (west.fordon || 0) | 8
  const east = d.at(...world(105, -73))
  east.fordon = (east.fordon || 0) | 16
  const place = (p, r, kind) => {
    const [x, z] = world(...p)
    d.obstacle({ x, z, r, kind })
  }
  const [x, z] = world(...south),
    [X, Z] = world(...north)
  d.obstacle({ x, z, X, Z, r: 1.027, kind: 'napis' })
  for (const p of poles) place(p, 0.374, 'filar')
  const C=campus(null)
  for (const p of flags) cafePart(d,C.compose(...p),"sign",.076,6.99,0,"maszt",1.58)
  saplings((u,v,height,index,staked)=>{
    const [x,z]=world(u,v)
    d.obstacle({x,z,r:staked?.21:.12,kind:"drzewo",height,woodRadius:.087})
  })
  for (const p of lamps) place(p, 0.103, 'latarnia')
  for (const x of [-124.52, -115.73, -87.56]) place([x, 99.175], 0.095, 'latarnia')
  for (const x of smallPots) cafePart(d,C.compose(x,23.336),"planter",.572,1.22,0,"donica")
  for (const [x,z] of troughs) cafePart(d,C.compose(x,z),"planter",.642,1.12,.133,"donica",1.36)
  for (const p of arrows) place(p, 0.154, 'drogowskaz')
  for (const [a, b, t] of seats) {
    const [x, z] = world(a - Math.cos(t), b - Math.sin(t)),
      [X, Z] = world(a + Math.cos(t), b + Math.sin(t))
    d.obstacle({ x, z, X, Z, r: 0.323, kind: 'ławka' })
  }
  // Keep the mapped benches and lamp posts, with flush stone paving
  // replacing the tall extrusions on the footprint of their pedestals.
  const margins = new Set()
  const [a, b] = world(10.731, 83.528)
  d.cover(a - 18, b - 18, a + 18, b + 18, (c) => {
    if (!c.edges) return
    c.edges = c.edges.filter((edge) => {
      if (edge.kind !== 'mur') return true
      const [u, v] = local(0.5 * (edge.x + edge.X), 0.5 * (edge.z + edge.Z))
      if (Math.abs(u - 10.594) > 1.21 || Math.min(Math.abs(v - 78.31), Math.abs(v - 89.41)) > 1.317) return true
      margins.add(edge)
      return false
    })
  })
  d.cover(a - 18, b - 18, a + 18, b + 18, (c) => {
    if (c.solid) c.solid = c.solid.filter((p) => !margins.has(p))
  })
}
function signs(g, d, near) {
  const F = along(g, ...world(...south), ...world(...north))
  const R = 26.233
  g.base = 47.98
  // The ground slopes 48 cm along this sign. Let each letter follow the
  // concrete plinth while keeping the uprights and deep returns vertical.
  const S = { ...F, P: (u, y, v) => F.P(u, y + u * 0.0098, v) }
  const slab = (r, depth, y, Y, c, k = 19) => {
    for (let s of [-1, 1]) {
      const z = s * depth
      g.quad(S.P(-r, y, z), S.P(r, y, z), S.P(r, Y, z), S.P(-r, Y, z), k, c, (2 * r) / 3.344, (Y - y) / 3.447)
      g.quad(
        S.P(s * r, y, -depth),
        S.P(s * r, y, depth),
        S.P(s * r, Y, depth),
        S.P(s * r, Y, -depth),
        k,
        c,
        0.413,
        0.264,
      )
    }
    g.quad(
      S.P(-r, Y, -depth),
      S.P(r, Y, -depth),
      S.P(r, Y, depth),
      S.P(-r, Y, depth),
      k,
      c,
      (2 * r) / 3.8,
      depth * 0.53,
    )
  }
  slab(R + 0.622, 1.338, -0.37, 0.114, 0xc8c8bc, 53)
  slab(R, 0.968, 0.031, 0.628, 0xe7e0d1, -37)
  const letters = 'POLITECHNIKA BYDGOSKA'
  lettering(g, S, letters, 0, 0.656, -0.231, 2.543, 0xb81522, 0.569, 0x851523, -19, 50.136)
  lettering(g, S, letters, 0, 0.656, -0.235, 2.543, 0x8e1c25, 0, 0x8e1c25, 19, 50.136)
  if (near) {
    for (let i = 0; i < 20; i++) {
      const x = (i - 9.5) * 2.561
      F.box(x, 0.599 + x * 0.0098, 0.013, 1.187, 0.063, 0.364, anthracite)
    }
    for (const s of [-1, 1]) F.box(s * 25.121, 0.262 + s * 0.248, 0.972, 0.39, 0.183, 0.041, light)
  }
  const q = piece(g, F, near)
  for (const x of [-21.413, -10.71, 0, 10.71, 21.413]) lights(q, x, 0.338, 1.17, 6.431, 0.219)
  // A white stone border around the deep base of the letters.
  lay(g, d, ...world(...south), ...world(...north), 3.523, 0.059, 53, 0xe2e1d9, 3.8, 1.79)
}
function saplings(place) {
  // Small clipped trees line the administrative building and the grass
  // verges either side of the main inscription.
  for (const x of [
    -72.62, -66.04, -38.41, -33.112, -20.56, -15.08, -9.41, 32.25, 38.12, 45.66, 63.57, 69.49, 75.44,
  ]) {
    place(x, 23.452, 2.497 + (Math.abs(x) % 1) * 0.433, Math.floor(x))
  }
  for (let j = 0; j < 8; j++) {
    const t = j / 7
    if (j === 5 || j === 7) continue
    place(87.48 + 6.472 * t, 60.216 + 50.61 * t, 1.975 + (j % 3) * 0.134, j, true)
  }
  for (let j = 0; j < 10; j++) {
    const z = 42.843 + j * 7.674
    place(51.121 + 0.097 * (z - 42), z, 3.19 + (j % 4) * 0.243, j, true)
  }
}
function miniTree(g, d, f, x, z, h, index, autumn = false) {
  const [u, v] = world(x, z),
    y = d.drawY(u, v)
  g.base = y
  const bark = 0x6a5242, first=g.count, crown=f.count
  g.pole(u, v, -0.213, h * 0.728, 0.087, 0.047, bark, 6)
  const r = h * (autumn ? 0.129 : 0.162)
  const m = autumn ? 0xd08983 : 0xdeebc1
  for (let j = 0; j < 4; j++) {
    const t = TAU * j * 0.25 + index * 0.91
    const p = u + r * 0.716 * Math.cos(t),
      q = v + r * 0.716 * Math.sin(t)
    g.bar([u, h * 0.457, v], [p, h * 0.734, q], 0.025, bark, 4)
    bush(f, p, y + h * 0.54, q, r * 2.013, r * 2.39, 4, m, j)
  }
  bush(f, u, y + h * 0.597, v, r * 2.427, r * 2.668, 4, m, index)
  if (autumn) {
    for (let s of [-1, 1]) g.pole(u + s * 0.277, v, -0.074, h * 0.437, 0.044, 0.035, 0x876646, 5)
    g.bar([u - 0.273, h * 0.411, v], [u + 0.273, h * 0.411, v], 0.027, 0x74624b, 4)
  }
  recordPart(g,first,u,v,"tree",null,y)
  recordPart(f,crown,u,v,"tree",null,y)
}
function banner(F, index, near) {
  const first=F.g.count
  const y = 6.874
  F.pole(0, -0.061, 0, y + 0.056, 0.049, 0.036, aluminium, 6)
  F.pole(0, y, -0.002, 0.066, 0.059, 0.046, white, 7)
  F.box(0.397, y - 0.076, 0.0, 0.886, 0.034, 0.033, aluminium)
  for (let i = 0; i < 6; i++) {
    const p = (n, h) => [
      0.034 + n * 0.133 + (0.039 + h * 0.017) * Math.sin(1.43 * n + index),
      h,
      0.112 * Math.sin(n * 2.065 + h * 0.5 + index),
    ]
    F.poly(
      [p(i, y - 0.102), p(i + 1, y - 0.102), p(i + 1, y - 2.989), p(i, y - 2.989)],
      i === 0 ? 0xc0c4c6 : 0xf2f1e8,
    )
  }
  if (near) emblem(F, 0.438, y - 0.629, 0.131, 0.246, maroon)
  F.panel(0.419, y - 2.701, 0.117, 0.13, 1.521, maroon)
  markPart(F.g,first,F,0,0,'sign')
}
function directional(g,F,d,near){
  const first=g.count
  wayfinding(F,d,near)
  markPart(g,first,F,0,0,"sign")
}
function wayfinding(F, d, near) {
  F.pole(0, -0.057, 0, 3.376, 0.067, 0.059, aluminium, 6)
  const signs = [
    d.fordonLabels?.rector || 103,
    d.fordonLabels?.aula || 103,
    d.fordonLabels?.library || 72,
    d.fordonLabels?.school || 103,
  ]
  for (let j = 0; j < signs.length; j++) {
    const y = 3.102 - j * 0.307,
      s = j === 2 ? -1 : 1
    const A = F.compose(0, 0, j === 2 ? -0.88 : 0.0)
    const w = j === 0 ? 1.614 : 2.182
    A.box(s * w * 0.5, y, 0, w, 0.264, 0.063, maroon)
    A.relief(
      [
        [w * s, y],
        [w * s, y + 0.264],
        [(w + 0.103) * s, y + 0.132],
      ],
      -0.031,
      0.031,
      maroon,
    )
    if (near) A.panel(s * w * 0.51, y + 0.017, 0.038, w - 0.193, 0.227, 0xffffff, signs[j])
  }
}
function sphereLamp(g, A, near) {
  const startPart=g.count
  A.pole(0, -0.071, 0, 4.027, 0.064, 0.043, 0x585f62, 7)
  A.pole(0, 0.0, 0, 0.311, 0.117, 0.098, 0x464e53, 7)
  A.tube([0, 3.981, 0], [0.317, 4.218, 0], 0.035, anthracite)
  A.tube([0.315, 4.218, 0], [0.476, 4.093, 0], 0.031, anthracite)
  A.pole(0.468, 4.052, 0, 0.104, 0.157, 0.058, anthracite, 7)
  const body = near
    ? [
        [-0.243, 0.076],
        [-0.181, 0.178],
        [-0.103, 0.215],
        [0.0, 0.233],
        [0.092, 0.194],
        [0.182, 0.125],
      ]
    : [
        [-0.224, 0.073],
        [0, 0.228],
        [0.165, 0.124],
      ]
  for (let i = 1; i < body.length; i++)
    A.pole(
      0.466,
      3.914 + body[i - 1][0],
      0,
      body[i][0] - body[i - 1][0],
      body[i - 1][1],
      body[i][1],
      0xffedc4,
      near ? 10 : 5,
      -19,
    )
  lights(piece(g, A, near), 0.468, 3.977, 0, 10.287, 0.651)
  markPart(g,startPart,A,0,0,"lamp",g.bulbs.at(-1))
}
function plaza(g, d, near) {
  const center = [4.813, 83.491]
  const n = near ? 64 : 30
  g.base = 0
  g.drape = d.drawY
  const p = (r, i, y) => {
    const t = (TAU * i) / n
    const [x, z] = world(center[0] + r * Math.cos(t), center[1] + r * Math.sin(t))
    return [x, y, z]
  }
  for (const [a, b, m, y] of [
    [0, 3.818, 0xd4a39a, 0.083],
    [3.82, 4.141, 0xd5ccbe, 0.081],
    [4.156, 10.866, 0xdccac2, 0.079],
    [10.863, 11.353, 0x98969a, 0.077],
    [11.356, 15.416, 0xddd8cb, 0.073],
  ]) {
    const pieces = Math.ceil((b - a) / 1.548)
    for (let j = 0; j < pieces; j++) {
      const r = a + ((b - a) * j) / pieces,
        R = a + ((b - a) * (j + 1)) / pieces
      for (let i = 0; i < n; i++) {
        const A = p(r, i, y),
          B = p(r, i + 1, y),
          C = p(R, i + 1, y),
          D = p(R, i, y)
        g.floor(A, C, D, 53, m, 3.261)
        if (r > 0) g.floor(A, B, C, 53, m, 3.261)
      }
    }
  }
  g.drape = null
}
function layout(g, shade, d, near, f) {
  const F = (x, z, a = 0) => {
    g.base = d.drawY(...world(x, z))
    return campus(g).compose(x, z, a)
  }
  signs(g, d, near)
  if (near) {
    plaza(g, d, near)
    // The main pedestrian spine along the south side of building A.
    lay(g, d, ...world(-77.311, 29.996), ...world(92.137, 29.99), 6.45, 0.063, 53, 0xedece4, 4.349, 2.071)
    for (const z of [27.007, 32.931])
      lay(g, d, ...world(-73.221, z), ...world(91.427, z), 0.211, 0.076, 53, 0x908f87, 2.113, 2.17)
    for (const z of [65.54, 104.411])
      lay(g, d, ...world(2.746, z), ...world(41.614, z), 3.397, 0.062, 53, 0xf1ebdd, 3.581, 1.769)
    lay(g, d, ...world(41.221, 65.703), ...world(41.346, 104.075), 3.381, 0.067, 53, 0xf1ebdd, 3.61, 1.779)
  }
  for (let i = 0; i < flags.length; i++) banner(F(...flags[i], -1.339), i, near)
  for (const p of arrows.slice(0, 3)) directional(g,F(...p),d,near)
  for (const p of seats) {
    const start=g.count,B=F(...p)
    bench(B, near, 2.196, 0xa96a47, false)
    markPart(g,start,B,0,0,"bench")
  }
  for (const p of lamps) sphereLamp(g, F(...p), near)
  if (!near) return
  saplings((...args)=>miniTree(g,d,f,...args))
  for (const [x, z] of [
    [25.4, 74.61],
    [24.4, 93.89],
    [4.6, 111.41],
  ]) {
    for (let j = 0; j < 14; j++) {
      const u = x + 2.041 * Math.sin((j * TAU) / 14),
        v = z + 2.041 * Math.cos((j * TAU) / 14)
      const [a, b] = world(u, v)
      bush(f, a, d.drawY(a, b), b, 1.578, 0.86, 4, 0xcbd6af, j)
    }
  }
  for (const x of smallPots) {
    const R = F(x, 23.336), first=g.count, flowers=f.count
    R.pole(0, -0.024, 0, 0.591, 0.351, 0.579, 0xaeaca3, 10)
    R.pole(0, 0.526, 0, 0.075, 0.607, 0.571, stone, 10)
    const [a, b] = world(x, 23.336)
    g.circle(a,b,.601,.571,19,0x645039,1,10)
    sprays(f, a, g.base + 0.456, b, 1.302, 0.551, 7, 0xf9ae8c, 2)
    sprays(f, a, g.base + 0.544, b, 1.017, 0.462, 5, 0xf3edc1, 2)
    markPart(g,first,R,0,0,"planter")
    markPart(f,flowers,R,0,0,"planter",null,g.base)
  }
}
function parkingRow(g, shade, d, near, cell, data) {
  const [x, z, n, ratio] = data
  const rand = rng(hash(x * 10, z * 10))
  const M = campus(g)
  g.base = 0
  g.drape = d.drawY
  for (let j = 0; j <= n; j++) {
    const v = z + j * 2.64
    const p = world(x - 2.36, v),
      q = world(x + 2.36, v)
    g.path(...p, ...q, 0.054, 0.096, 19, 0xe5e5d9)
    if (j === n || rand() > ratio) continue
    const [X, Z] = world(x + (rand() - 0.5) * 0.456, v + 1.32 + (rand() - 0.5) * 0.285)
    const a = bearing + (rand() < 0.6 ? 0 : PI) + (rand() - 0.5) * 0.063
    const ux = Math.cos(a),
      uz = Math.sin(a)
    const key = hash(X, Z)
    const { halfLength, halfWidth } = vehicle(g, X, Z, ux, uz, key)
    if (!cell.fordonCars) {
      const y = d.ground(X, Z)
      d.cover(X - 3, Z - 3, X + 3, Z + 3, (c) => c.cars.push({ x: X, z: Z, y, ux, uz, halfLength, halfWidth }))
    }
    if (near)
      shade.quad(
        M.P(x - 2.79, 0.084, v - 0.14),
        M.P(x + 2.79, 0.084, v - 0.14),
        M.P(x + 2.79, 0.084, v + 2.783),
        M.P(x - 2.79, 0.084, v + 2.783),
      )
  }
  g.drape = null
}
function westernCourt(g, d, f, near) {
  if (!near) return
  const B = campus(g)
  for (let i = 0; i < 3; i++) {
    const v = 55.067 + i * 2.026
    lay(g, d, ...world(-134.141, v), ...world(-78.339, v), 0.172, 0.067, 53, 0xe7e5dd, 3.514, 1.741)
  }
  for (const [x,z] of troughs) {
    g.base = d.drawY(...world(x, z))
    const A = B.compose(x, z), first=g.count, flowers=f.count
    A.box(0, -0.12, 0, 1.506, 0.324, 1.387, light)
    A.box(0, 0.193, 0, 1.337, 0.063, 1.212, 0x665344, -34)
    for (let k = 0; k < 2; k++) {
      const [u, , v] = A.P(-.361 + k * 0.723, 0.278)
      sprays(f, u, g.base + 0.206, v, 1.136, 0.817, 5, 0xe3dbb3, k)
    }
    markPart(g,first,A,0,0,"planter")
    markPart(f,flowers,A,0,0,"planter",null,g.base)
  }
  for (const x of [-124.52, -115.73, -87.56]) {
    g.base = d.drawY(...world(x, 99.175))
    sphereLamp(g, B.compose(x, 99.175), near)
  }
}
export function courtyard(g, shade, d, cell, near, f) {
  if (cell.fordon & 2) layout(g, shade, d, near, f)
  if (cell.fordon & 4) {
    const p = arrows[3]
    g.base = d.drawY(...world(...p))
    directional(g,campus(g).compose(...p),d,near)
    for (const lot of parking.slice(0, 2)) parkingRow(g, shade, d, near, cell, lot)
  }
  if (cell.fordon & 8) westernCourt(g, d, f, near)
  if (cell.fordon & 16) for (const lot of parking.slice(2)) parkingRow(g, shade, d, near, cell, lot)
  cell.fordonCars = true
}
