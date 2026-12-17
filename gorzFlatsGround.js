import { bush, tuft } from './wood.js'
import { display } from './fenestraDisplays.js'
import { glass } from './fenestraWindows.js'
import { contains, near } from './util.js'

// A clear pane and an enclosed, physically separate retail interior. The
// frontage itself deliberately has no filled polygons behind this opening.
export function retailBay(f, a, e, y, Y, col, kind = 114) {
  const w = e - a,
    t = Y - y
  if (w < 0.38 || t < 0.53) return
  const l = a + 0.088,
    r = e - 0.088,
    b = y + 0.093,
    h = Y - 0.094
  f.ring(a, e, y, Y, 0.018, -0.077, 0.088, col, 0x14191c)
  const check = (u, v) => {
    const [x, , z] = f.p(u, 0, v)
    return contains(x, z, f.b[3]) && !f.b[4]?.some((p) => contains(x, z, p))
  }
  let depth = 1.86
  while (depth > 0.66 && (!check(l, -depth) || !check(r, -depth))) depth -= 0.4
  if (!f.g.panes || !f.detail || w < 1.38 || depth < 0.73 || t < 1.667) {
    glass(f, l, r, b, h, -0.077, 2, 0x526266)
  } else {
    if (typeof kind === 'function') kind(f, l, r, b, h, -0.077, -depth)
    else if (kind === 116) office(f, l, r, b, h, -0.077, -depth)
    else display(f, l, r, b, h, -0.077, -depth, kind)
    const panes = f.g.panes,
      base = panes.base
    panes.base = f.g.base
    panes.quad(f.p(l, b, -0.077), f.p(r, b, -0.077), f.p(r, h, -0.077), f.p(l, h, -0.077), 19, 0x6a7d82)
    panes.base = base
  }
  if (f.detail) {
    const u = a + w * 0.54
    f.rail(u - 0.035, u + 0.035, b, h, -0.078, 0.026, col)
    f.course(l, r, h - 0.521, h - 0.464, -0.078, 0.029, col)
    f.flat(l, r, b + 0.81, b + 0.84, 0.044, 0xc0c3bc)
  }
}

// Keep planted strips on the plot, away from public streets, access
// drives and every garage opening.
export function verge(f, plants, a, e, distance = 0.65, hedge = false) {
  if (!plants || e - a < 0.66 || f.base) return
  const n = Math.max(1, Math.floor((e - a) / 0.86)),
    w = (e - a) / n
  for (let j = 0; j < n; j++) {
    const u = a + (j + 0.5) * w
    const [x, , z] = f.p(u, 0, distance),
      d = f.d
    if (d.at(x, z).r.some((r) => r.cl <= 7 && near(x, z, r.x, r.z, r.X, r.Z).d < (r.w * 0.5 + 0.97) ** 2)) continue
    if (f.obstruction(u, distance)) continue
    const grade = d.ground(x, z),
      y = grade - f.g.base
    if (hedge) {
      bush(plants, x, grade - 0.129, z, w * 1.93, 0.836 + f.R() * 0.23, 4, 0xc8d299, j)
    } else {
      const h = 0.376 + f.R() * 0.25
      bush(plants, x, grade - 0.067, z, w * 1.22, h, 5, 0xc0c893, j)
      if (j % 2 === 0) tuft(plants, x, grade - 0.077, z, w * 1.33, h + 0.182, 6, Math.atan2(f.uz, f.ux), 0xe5d6b7)
    }
    f.block(u - w * 0.5, u + w * 0.5, y - 0.133, y + 0.068, distance + 0.37, distance + 0.474, 0x908d84, 0xaca89e)
  }
}

// Small unbranded services. Depth, blinds, suspended lights, timber
// joinery and desk furniture are visible through each separate glass pane.
function office(f, a, e, y, Y, v, V) {
  const x = (a + e) * 0.5,
    w = e - a,
    b = y + 0.724
  const rear = V + 0.022,
    face = V + (v - V) * 0.713
  const salt = Math.abs(f.b.index + Math.round(x * 4.881)) % 5
  const mid = x + Math.min(0.291, w * 0.147) * (salt % 2 ? 1 : -1)
  const warm = salt < 2 ? 0xd4c0ac : 0xc2cec9
  const wood = salt === 4 ? 0x695143 : salt < 2 ? 0xa38b6d : 0x918078
  f.flat(a, e, y, Y, V, warm, -19)
  f.lip(a, e, y, V, v, 0x928a83)
  f.lip(a, e, Y, V, v, 0xcdc6b5)
  for (let u of [a, e]) f.side(u, y, Y, V, v, 0xb7b4ab)
  const end = salt % 2 ? a : e - w * 0.332
  f.fill(end, end + w * 0.332, y, Y, wood, -33, rear)
  f.block(a + 0.088, e - 0.088, y + 0.053, b, face - 0.293, face, wood, 0xb09d8c)
  f.block(a + 0.046, e - 0.046, b, b + 0.068, face - 0.423, face + 0.047, 0xcec8b9, 0xebe4d5)
  f.flat(a + 0.089, e - 0.089, b - 0.087, b - 0.068, face + 0.017, 0x734932)
  if (salt !== 1 && w > 1.3) {
    f.block(mid - 0.131, mid + 0.131, b + 0.068, b + 0.097, face - 0.287, face - 0.091, 0x303738)
    f.rail(mid - 0.041, mid + 0.041, b + 0.095, b + 0.327, face - 0.23, face - 0.17, 0x222629)
    f.block(mid - 0.271, mid + 0.271, b + 0.224, b + 0.545, face - 0.268, face - 0.158, 0x212629, 0x546060)
    f.flat(mid - 0.053, mid + 0.053, b + 0.36, b + 0.378, face - 0.151, 0x738288)
  }
  if (salt === 1 || salt === 2) {
    const z = salt % 2 ? e - 0.27 : a + 0.27
    for (let j = 0; j < 3; j++) {
      let t = b + 0.627 + j * 0.371
      f.course(z - 0.237, z + 0.237, t - 0.038, t, rear, rear + 0.128, wood)
      for (let k = 0; k < 4; k++) {
        let u = z - 0.178 + 0.087 * k
        f.flat(
          u,
          u + 0.072,
          t,
          t + 0.189 + ((j + k) % 3) * 0.035,
          rear + 0.104,
          [0xbd8f6c, 0x97a4a3, 0x6a5843, 0xecdbc8][(j + k) % 4],
        )
      }
    }
  }
  const z = x + 0.082
  f.rail(z - 0.012, z + 0.012, Y - 0.329, Y, face - 0.107, face - 0.085, 0x343838)
  f.block(z - 0.133, z + 0.133, Y - 0.405, Y - 0.302, face - 0.202, face + 0.047, 0x534639)
  f.flat(z - 0.129, z + 0.129, Y - 0.432, Y - 0.403, face + 0.046, 0xf2dda7, -19)
}
