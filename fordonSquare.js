import {cafePart} from './cafeFurniture.js'
import {recordPart} from "./fittings.js"
import { frame, lay } from './masonry.js'
import { bush } from './wood.js'
import { bench } from './outdoors.js'
import { TAU } from './util.js'

// Dimensions measured in the GUGiK orthophoto. The water deck sits one
// small paving bevel above the terrain and remains traversable.
export const poolX = 11649.626,
  poolZ = -2717.117,
  poolY = 38.934,
  radius = 11.247
export const nozzles = []
for (let j = -3; j <= 3; j++)
  for (let i = -3; i <= 3; i++) {
    if (i * i + j * j > 10) continue
    nozzles.push([i * 2.731 + j * 0.024, j * 2.731 - i * 0.024])
  }
const black = 0x323837,
  stone = 0xbcb9ac,
  soil = 0x665341,
  wood = 0x975a3c
const rows = [
  [11636.026, -2693.91, 11664.977, -2704.29],
  [11636.797, -2691.99, 11665.493, -2702.322],
  [11606.19, -2732.86, 11620.859, -2699.86],
]
const curves = [
  [11615.688, -2728.074, 2.77],
  [11621.056, -2711.252, 2.67],
]
const pots = [
  [11623.934, -2691.157],
  [11626.194, -2689.036],
  [11629.089, -2687.756],
  [11632.411, -2688.336],
]
const beds = [
  [11660.67, -2731.461],
  [11665.89, -2727.274],
  [11668.61, -2721.941],
  [11668.77, -2715.573],
  [11667.682, -2708.411],
]
const seating = [
  ...[beds[0],beds[3]].map(([x,z])=>[x-1.534,z,Math.PI*.5,2.413]),
  ...Array.from({length:6},(_,j)=>[11639.263+4.068*j,-2694.961-1.457*j,2.798,3.41,0xa96a47]),
  [11678.4,-2709.35,1.339,1.677],
]
const trees = [
  [11638.42, -2693.727],
  [11642.967, -2695.327],
  [11652.378, -2698.696],
  [11661.053, -2701.814],
]
const lamps = [
  [11612.585, -2735.361],
  [11637.904, -2693.311],
  [11668.01, -2716.628],
  [11658.373, -2735.44],
  [11621.626, -2697.441],
]
const memorial = [11648.574, -2732.945]
const pump = [11659.618, -2709.706]
const westernBeds = [
  [
    [11606.23, -2732.956],
    [11615.693, -2733.129],
    [11615.721, -2731.421],
  ],
  [
    [11615.721, -2724.774],
    [11615.681, -2717.143],
    [11621.117, -2717.018],
    [11621.16, -2714.071],
  ],
  [
    [11621.15, -2708.491],
    [11621.077, -2700.461],
  ],
]
function curve(x, z, r, i, n) {
  const a = Math.PI * (0.5 + i / n)
  return [x + r * Math.cos(a), z + r * Math.sin(a)]
}

export function attachSquare(d) {
  const c = d.at(poolX, poolZ)
  c.fordon = 1
  // Low planted margins were imported as 1.87 m masonry walls. Replace
  // their mesh and their collision lines together, leaving adjacent lots intact.
  const margins = new Set()
  d.cover(11583, -2742, 11682, -2684, (cell) => {
    // Trim three map-derived tree crowns to the scale of the planted beds.
    // Leave their trunks and collision points in the source coordinates.
    for (let i = 0; i < cell.trees.length; i += 3) {
      const x = cell.trees[i],
        z = cell.trees[i + 1]
      if (Math.hypot(x - 11605, z + 2699.4) < 0.22) cell.trees[i + 2] = 4.2
      if (Math.hypot(x - 11647.2, z + 2695.9) < 0.22 || Math.hypot(x - 11657.2, z + 2700) < 0.22)
        cell.trees[i + 2] = 6.1
    }
    if (!cell.edges) return
    cell.edges = cell.edges.filter((w) => {
      const x = (w.x + w.X) * 0.5,
        z = (w.z + w.Z) * 0.5
      const stub = w.kind === 'mur' && Math.hypot(x - 11678.4, z + 2709.35) < 0.27
      const shop =
        w.kind === 'ogrodzenie' &&
        (Math.hypot(x - 11596.45, z + 2714.25) < 0.29 || Math.hypot(x - 11600.95, z + 2700.3) < 0.29)
      if (!shop && !stub && (x < 11605 || x > 11671.6 || z < -2740.7 || z > -2686.23 || w.kind !== 'mur'))
        return true
      margins.add(w)
      return false
    })
  })
  d.cover(11576, -2748, 11682, -2677, (cell) => {
    if (cell.solid) cell.solid = cell.solid.filter((p) => !margins.has(p))
  })
  const post = (x, z, r, kind) => d.obstacle({ x, z, r, kind })
  const line = (x, z, X, Z, r, kind) => d.obstacle({ x, z, X, Z, r, kind })
  for (const [x, z, r] of curves) {
    for (let i = 0; i < 14; i++) line(...curve(x, z, r, i, 14), ...curve(x, z, r, i + 1, 14), 0.314, 'murowane siedzisko')
  }
  for (const [x,z] of pots) cafePart(d,frame(null,x,z),"planter",.938,1.12,0,"donica",1.3)
  for (const [x,z,a,w] of seating) cafePart(d,frame(null,x,z,a),"bench",.267,.91,w*.5-.236,"ławka")
  // The tree beds are low kerbs. Only the trunks, shrubs and timber seats
  // project above the bumper. The stone seat walls remain rigid.
  for (const [j,[x,z]] of beds.entries()) d.obstacle({x,z,r:.142,woodRadius:.087,kind:"drzewo",height:3.295+(j%3)*.286})
  for (const [x,z] of trees) d.obstacle({x,z,r:.142,woodRadius:.087,kind:"drzewo",height:5.562})
  for (const p of lamps) post(...p, 0.147, 'latarnia')
  post(...pump, 0.331, 'pompa')
  line(memorial[0] - 0.816, memorial[1] - 0.728, memorial[0] + 0.816, memorial[1] + 0.728, 0.461, 'pomnik')
}
function quadrangle(g, d) {
  const gridX = 11615.726,
    gridZ = -2739.173,
    S = 5.561
  // Setts and pale granite dividing bands in front of the church.
  lay(g, d, 11616.04, -2722.081, 11662.694, -2722.081, 33.354, 0.047, 49, 0xebebe3, 3.8, 1.49)
  lay(g, d, 11616.116, -2728.001, 11638.466, -2728.204, 22.067, 0.069, 49, 0xe1e0d9, 3.14, 1.09)
  for (let i = 0; i <= 4; i++) {
    const x = gridX + S * i,
      z = gridZ + S * i
    lay(g, d, x, gridZ - 0.162, x + 0.176, gridZ + S * 4, 0.319, 0.087, 53, 0xfffcf4, 3.315)
    lay(g, d, gridX, z, gridX + S * 4 + 0.14, z - 0.176, 0.307, 0.09, 53, 0xfffcf4, 3.315)
  }
  const prev = g.base,
    old = g.drape
  g.base = 0
  g.drape = d.drawY
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const x = gridX + (i + (i % 2)) * S + 0.117,
        z = gridZ + (j + (j % 2)) * S - 0.035
      const X = i % 2 ? -1 : 1,
        Z = j % 2 ? -1 : 1
      const Q = (u, r) => [x + X * r * Math.sin(u), 0.082, z + Z * r * Math.cos(u)]
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 24,
          b = a + Math.PI / 24
        g.quad(Q(a, 5.188), Q(b, 5.188), Q(b, 5.346), Q(a, 5.346), 19, 0x848582)
      }
    }
  g.base = prev
  g.drape = old
}

function waterDeck(g, near) {
  const x = poolX,
    z = poolZ,
    r = radius
  g.base = poolY
  const point = (a, v, h = 0) => [x + v * Math.cos(a), h, z + v * Math.sin(a)]
  const count = near ? 84 : 48
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count,
      b = (TAU * (i + 1)) / count
    const P = point(a, r - 0.27),
      Q = point(b, r - 0.27)
    g.floor([x, 0, z], P, Q, 53, 0xb7bdc0, 4.81)
    g.quad(P, Q, point(b, r - 0.076, 0.027), point(a, r - 0.076, 0.027), 19, i % 2 ? 0xa9a79f : 0xbdb9b0)
    g.quad(
      point(a, r - 0.076, 0.028),
      point(b, r - 0.076, 0.028),
      point(b, r + 0.041, 0.031),
      point(a, r + 0.041, 0.031),
      19,
      0x595c5e,
    )
    g.quad(
      point(a, r + 0.041, 0.03),
      point(b, r + 0.041, 0.03),
      point(b, r + 0.355, -0.073),
      point(a, r + 0.355, -0.073),
      19,
      stone,
    )
  }
  if (!near) return
  // Square granite slab joints stop at the circular channel.
  for (let i = -7; i <= 7; i++) {
    const a = i * 1.3645,
      span = Math.sqrt((r - 0.32) ** 2 - a * a)
    g.path(x + a, z - span, x + a, z + span, 0.006, 0.02, 19, 0x626569)
    g.path(x - span, z + a, x + span, z + a, 0.006, 0.02, 19, 0x626569)
  }
  for (const [u, v] of nozzles) {
    g.circle(x + u, z + v, 0.011, 0.197, 19, 0x838b8d, 1, 16)
    g.circle(x + u, z + v, 0.016, 0.119, 19, 0x353c3e, 1, 14)
    for (const s of [-1, 1]) g.circle(x + u + 0.218 * s, z + v, 0.014, 0.037, 19, 0x505656, 1, 6)
  }
}
function arcSeat(g, d, f, x, z, r, near) {
  const n = near ? 67 : 26
  const point = (i, R, h) => {
    const [u, v] = curve(x, z, R, i, n)
    return [u, d.drawY(u, v) + h, v]
  }
  for (let i = 0; i < n; i++) {
    let a = i,
      b = i + 1,
      c = i + 0.887
    const inner = r - 0.21,
      outer = r + 0.32
    g.quad(
      point(a, inner, -0.066),
      point(b, inner, -0.066),
      point(b, inner, 0.463),
      point(a, inner, 0.463),
      -31,
      0xc0ad9a,
      0.06,
      0.237,
    )
    g.quad(
      point(a, outer, -0.073),
      point(b, outer, -0.073),
      point(b, outer, 0.791),
      point(a, outer, 0.791),
      -31,
      0xd5ad95,
      0.113,
      0.242,
    )
    const tone = i % 3 ? 0xba7745 : 0xb27044
    g.quad(
      point(a, inner - 0.069, 0.492),
      point(c, inner - 0.069, 0.492),
      point(c, outer, 0.492),
      point(a, outer, 0.492),
      19,
      tone,
    )
    if (near) {
      g.quad(
        point(a, inner - 0.07, 0.42),
        point(c, inner - 0.07, 0.42),
        point(c, inner - 0.07, 0.49),
        point(a, inner - 0.07, 0.49),
        19,
        wood,
      )
      g.quad(
        point(a, outer - 0.066, 0.482),
        point(c, outer - 0.066, 0.482),
        point(c, outer + 0.021, 0.814),
        point(a, outer + 0.021, 0.814),
        19,
        tone,
      )
      g.quad(
        point(a, outer + 0.021, 0.814),
        point(c, outer + 0.021, 0.814),
        point(c, outer + 0.131, 0.808),
        point(a, outer + 0.131, 0.808),
        19,
        wood,
      )
    }
    g.floor([x, d.drawY(x, z) + 0.085, z], point(a, inner, 0.082), point(b, inner, 0.082), -31, 0xdbbcad, 2.18)
  }
  for (let i = 1; i < n; i += Math.max(1, Math.floor(n / 9))) {
    const p = point(i, r + 0.792, 0.116)
    bush(f, p[0], p[1], p[2], 1.164, 0.632, 4, 0xcac89c, i)
  }
}
function margin(g,[x,z,X,Z]) {
  // A low, mountable edging (about 7 cm above the paving) follows each
  // slope. Collision is with the trees, furniture and shrubs in the bed.
  const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/1.61),y=.141
  const dx=(X-x)/n,dz=(Z-z)/n,t=(X-x)/length*.173,u=(Z-z)/length*.173
  for(let i=0;i<n;i++){
    const a=x+i*dx,b=z+i*dz
    g.path(a,b,a+dx,b+dz,y,.391,-31,0xccb097,1.954)
    for(const m of [-1,1]){
      const p=a-m*u,q=b+m*t,P=p+dx,Q=q+dz
      g.quad([p,-.081,q],[P,-.081,Q],[P,y,Q],[p,y,q],-31,0xedc4a4,length/n/2.09,.12)
    }
  }
}
function copse(g, d, f, x, z, h, kind) {
  const base = d.drawY(x, z), first=g.count, crown=f.count
  g.base = base
  const bark = 0x675342,
    a = h * 0.54
  g.pole(x, z, 0.0, a, 0.088, 0.061, bark, 7)
  for (let j = 0; j < 5; j++) {
    const t = (j * TAU) / 5,
      w = h * 0.128,
      px = x + Math.sin(t) * w,
      pz = z + Math.cos(t) * w
    g.bar([x, a - 0.563, z], [px, a + 0.738, pz], 0.038, bark, 4)
    bush(f, px, base + a - 0.15, pz, h * 0.438, h * 0.456, kind, 0xd8dabc, j)
  }
  bush(f, x, base + a + 0.074, z, h * 0.518, h * 0.568, kind, 0xd3dcc7, 7)
  recordPart(g,first,x,z,"tree",null,base)
  recordPart(f,crown,x,z,"tree",null,base)
}
function light(F, near) {
  F.pole(0, -0.013, 0, 6.576, 0.085, 0.051, black, 7)
  F.pole(0, 0, 0, 0.269, 0.163, 0.106, black, 7)
  for (let m of [-1, 1]) {
    F.tube([0, 5.974, 0], [0.716 * m, 6.452, 0], 0.042, black, 5)
    F.box(0.774 * m, 6.394, 0, 0.447, 0.092, 0.271, black)
    F.box(0.764 * m, 6.365, 0, 0.357, 0.028, 0.218, 0xffe6c6, -19)
  }
  if (near) F.pole(0, 6.554, 0, 0.094, 0.069, 0.056, black, 6)
}
function pumpHandle(F) {
  const body = 0x293734
  F.pole(0, 0.0, 0, 0.096, 0.292, 0.256, black, 14)
  F.pole(0, 0.065, 0, 0.179, 0.178, 0.133, body, 12)
  F.pole(0, 0.19, 0, 0.831, 0.104, 0.09, body, 10)
  for (let y of [0.196, 0.257, 0.773, 0.964]) F.pole(0, y, 0, 0.043, 0.144, 0.139, black, 10)
  F.pole(0, 0.965, 0, 0.177, 0.109, 0.029, body, 9)
  F.tube([0.041, 0.817, 0], [0.334, 0.843, 0], 0.047, body)
  F.tube([0.326, 0.845, 0], [0.363, 0.766, 0], 0.045, body)
  F.tube([0, 1.046, 0], [-0.213, 1.037, 0], 0.036, black)
  F.tube([-0.213, 1.034, 0], [-0.492, 0.598, 0], 0.024, black)
  F.tube([-0.491, 0.611, 0], [-0.314, 0.179, 0], 0.024, black)
  F.pole(-0.317, 0.107, 0, 0.124, 0.038, 0.033, body, 6)
}
function monument(F, near) {
  const grey = 0xaba9a0
  F.box(0, -0.107, 0, 2.513, 0.303, 1.15, stone, -34)
  F.box(0, 0.161, 0, 2.214, 2.647, 0.49, 0xd1cdc0, -37)
  F.box(0.667, 2.69, 0, 0.877, 0.396, 0.491, 0xe4dfcd, -37)
  F.box(-0.457, 2.677, 0, 1.335, 0.232, 0.499, 0xd5d3c7, -37)
  if (!near) return
  // Shallow relief on the stone tablet.
  F.panel(0.042, 0.892, 0.259, 1.981, 1.676, grey, -34)
  F.box(-0.237, 1.077, 0.296, 0.091, 1.328, 0.087, stone)
  F.box(-0.237, 1.951, 0.297, 0.857, 0.093, 0.091, stone)
  for (let j = 0; j < 5; j++) F.panel(0.164, 0.767 - 0.088 * j, 0.266, 1.39 - 0.106 * j, 0.031, 0x806f60)
}
export function market(g, shade, d, near, f) {
  const F = (x, z, t = 0) => {
    g.base = d.drawY(x, z)
    return frame(g, x, z, t)
  }
  const contact = (x, z, r, h = 0.102) => {
    if (near) shade.quad([x - r, h, z - r], [x + r, h, z - r], [x + r, h, z + r], [x - r, h, z + r])
  }
  g.base = 0
  if (near) quadrangle(g, d)
  waterDeck(g, near)
  g.base = 0
  g.drape = d.drawY
  for (const points of rows) margin(g, points)
  for (const path of westernBeds) for (let j = 1; j < path.length; j++) margin(g, [...path[j - 1], ...path[j]])
  g.drape = null
  for (const a of curves) arcSeat(g, d, f, ...a, near)
  for (const [x, z] of pots) {
    const A = F(x, z), first=g.count, flowers=f.count
    A.pole(0, -0.067, 0, 0.476, 0.515, 0.816, stone, 16)
    A.pole(0, 0.387, 0, 0.108, 0.976, 0.976, 0xe0ded4, 19)
    A.pole(0, 0.492, 0, 0.022, 0.713, 0.713, soil, 15)
    bush(f, x, g.base + 0.456, z, 1.316, 0.58, 5, 0xf4ddce, 1)
    if (near) bush(f, x, g.base + 0.439, z, 0.946, 0.71, 7, 0xf1adad, 4)
    g.circle(x,z,.495,.976,19,0xe0ded4,1,19)
    g.circle(x,z,.514,.713,19,soil,1,15)
    recordPart(g,first,x,z,"planter")
    recordPart(f,flowers,x,z,"planter",null,g.base)
  }
  for (let j = 0; j < beds.length; j++) {
    const [x, z] = beds[j]
    const A = F(x, z)
    contact(x, z, 1.973)
    A.box(0, -0.071, 0, 2.633, 0.217, 2.628, 0xbbb7ad)
    A.box(0, 0.089, 0, 2.217, 0.067, 2.219, soil)
    copse(g, d, f, x, z, 3.295 + (j % 3) * 0.286, 4)
    if (near)
      for (let i = 0; i < 6; i++)
        bush(f, x + 0.722 * Math.cos(i), g.base + 0.113, z + 0.719 * Math.sin(i), 0.796, 0.541, 4, 0xc7d7a2, i)
  }
  for (const [x, z] of trees) copse(g, d, f, x, z, 5.562, 4)
  for (let j = 0; j < 36; j++) {
    const x = 11636.58 + 0.772 * j,
      z = -2693.036 - 0.275 * j
    bush(f, x, d.drawY(x, z) + 0.078, z, 1.56, 0.915, 4, 0xb7c391, j)
  }
  for (const [x,z,a,w,tone] of seating) {
    const first=g.count
    bench(F(x,z,a),near,w,tone)
    recordPart(g,first,x,z,"bench")
  }
  for (const [x, z] of lamps) {
    const A = F(x, z, -0.288)
    const startPart=g.count
    light(A, near)
    ;(g.bulbs ??= []).push({ x, z, y: g.base + 6.46, old: true })
    recordPart(g,startPart,x,z,"lamp",g.bulbs.at(-1))
  }
  contact(...pump, 0.532)
  contact(...memorial, 1.699)
  pumpHandle(F(...pump, -0.41))
  monument(F(...memorial, 0.632), near)
  g.base = 0
}
