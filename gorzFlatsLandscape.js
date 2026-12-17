import { grassGrid, islands, planting } from './gorzFlatsPlantData.js'
import { bush, tuft } from './wood.js'
import { near } from './util.js'

const lawns = islands.map((q) => q.map((v, i) => 0.1 * v + (i % 2 ? 1130 : -1080)))
const paving = [
  [-1118.7, 1067, -1092, 1061, -1079, 1097, -1098, 1109, -1091, 1128, -1099.8, 1141, -1110, 1111, -1124, 1083],
  [
    -1079, 1118, -1054.5, 1105, -1044.4, 1128.4, -1052.8, 1136.2, -1039, 1175, -1077, 1189, -1084.8, 1177, -1075,
    1151,
  ],
]
function addMask(d, q, color) {
  const row = [6, q, 0, [q.length / 2]]
  row.paving = color
  const xx = q.filter((_, i) => !(i % 2)),
    zz = q.filter((_, i) => i % 2)
  d.cover(Math.min(...xx) - 2, Math.min(...zz) - 2, Math.max(...xx) + 2, Math.max(...zz) + 2, (c) =>
    c.land.push(row),
  )
}
export function courtyardGround(d, cover) {
  if (cover?.length !== 5881 * 4801) return
  let idx = 0
  for (const delta of grassGrid) {
    idx += delta
    if (cover[idx] >= 1 && cover[idx] <= 3) cover[idx] = 8
  }
  // This uses the game's own terrain and road material. The walk is
  // registered first, then the masks leave the eleven lawns visible.
  for (const q of paving) addMask(d, q, '#00ff00')
  for (const q of lawns) addMask(d, q, '#000000')
}
function coping(g, q) {
  let sum = 0
  for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) sum += q[j] * q[i + 1] - q[j + 1] * q[i]
  const s = sum > 0 ? 1 : -1
  for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) {
    const x = q[j],
      z = q[j + 1],
      dx = q[i] - x,
      dz = q[i + 1] - z
    const l = Math.hypot(dx, dz)
    if (l < 0.062) continue
    const p = (t, y, v = 0) => [x + t * dx + (s * dz * v) / l, y, z + t * dz - (s * dx * v) / l]
    const n = Math.max(1, Math.ceil(l / 1.26))
    for (let k = 0; k < n; k++) {
      const a = k / n,
        e = (k + 1) / n
      const light = k % 3 === 0 ? 0xcac8bd : 0xbdbbb1
      g.quad(p(a, -0.127, 0.106), p(e, -0.127, 0.106), p(e, 0.074, 0.106), p(a, 0.074, 0.106), 19, 0x928e84)
      g.quad(p(a, 0.074, 0.106), p(e, 0.074, 0.106), p(e, 0.074, -0.04), p(a, 0.074, -0.04), 19, light)
      g.quad(p(a, 0.074, -0.04), p(e, 0.074, -0.04), p(e, -0.12, -0.04), p(a, -0.12, -0.04), 19, 0x858272)
    }
  }
}
const colors = [0xcdcc9c, 0xa9b088, 0xd1d2b0, 0xbacda3, 0xcecd8e]
export function courtyard(g, d, b, plants, detail) {
  if (b.index === 36278 && detail) {
    const drape = g.drape
    g.drape = d.ground
    for (const q of lawns) coping(g, q)
    g.drape = drape
  }
  const clumps = planting[b.index]
  if (b.index === 69971 && detail && plants) ornamentalGrass(g, d, plants)
  if (!plants || !clumps) return
  for (let i = 0; i < clumps.length; i += 4) {
    const h = clumps[i + 2] * 0.1,
      w = clumps[i + 3] * 0.1
    if (!detail && (h < 0.82 || i % 8)) continue
    const x = b[3][0] + clumps[i] * 0.1,
      z = b[3][1] + clumps[i + 1] * 0.1
    // Honor any additional crossing or driveway fitted after this survey.
    const c = d.at(x, z)
    if (c.r.some((r) => r.cl <= 7 && near(x, z, r.x, r.z, r.X, r.Z).d < (r.w * 0.5 + 0.97) ** 2)) continue
    const y = d.ground(x, z),
      seed = i + b.index
    const hedge = h > 0.889
    bush(plants, x, y - 0.081, z, w, h + 0.008, hedge ? 4 : 5, colors[seed % 5], seed)
    if (detail && !hedge && seed % 3 === 0) {
      tuft(plants, x, y - 0.061, z, w * 0.94, h + 0.112, 6, 0.83 * seed, 0xe4e0bb)
    }
  }
}

// Short ornamental grass bed along Gołębia, clear of the street crossing.
function ornamentalGrass(g, d, plants) {
  for (let j = 0; j < 20; j++) {
    const u = 0.41 + 0.545 * j
    const x = -1834.7 - 0.896 * u - 0.444 * 0.584,
      z = 1323 + 0.444 * u - 0.896 * 0.584
    if (d.at(x, z).r.some((r) => r.cl <= 7 && near(x, z, r.x, r.z, r.X, r.Z).d < (r.w * 0.5 + 1.036) ** 2)) continue
    const y = d.ground(x, z),
      h = 0.519 + 0.252 * Math.sin(j * 1.35) ** 2
    bush(plants, x, y - 0.137, z, 0.989, h, 6, 0xbac090, j)
    if (j % 5 === 1) bush(plants, x, y - 0.153, z, 1.095, 0.804, 4, 0xb5ca92, j)
    const X = x - 0.444 * 0.419,
      Z = z - 0.896 * 0.419
    const grade = d.ground(X, Z)
    g.block(X, grade - g.base - 0.126, Z, 0.554, 0.207, 0.114, 0x8a8882, 19, -0.46)
  }
}
