import { retailBay } from './gorzFlatsGround.js'
import { inscription } from './gorzFlatsType.js'
import { sides } from './gorzFlatsShell.js'
import { residences } from './gorzFlatsData.js'
import { glass } from './fenestraWindows.js'
import { clamp, near } from './util.js'
import { bush, tuft } from './wood.js'

// Podniebne Ogrody, service bays along Żwirki i Wigury. Register the
// three public locations on their own entrance intervals. Empty and
// screened units between them use glazing, not additional shop signs.
const pattern = {
  65939: [
    [6.12, 'frost'],
    [13.39, 'counter'],
    [22.435, 'shade'],
  ],
  64005: [
    [6.14, 'counter'],
    [9.433, 'shade'],
    [15.981, 'post'],
    [22.76, 'frost'],
    [31.75, 'frost'],
    [38.5, 'shade'],
  ],
  65942: [
    [10.498, 'market'],
    [16.221, 'shade'],
    [22.424, 'counter'],
  ],
  53340: [
    [8.31, 'shade'],
    [14.32, 'frost'],
    [22.05, 'counter'],
    [28.11, 'shade'],
    [33.9, 'frost'],
    [41.8, 'shade'],
  ],
  53342: [
    [6.87, 'frost'],
    [14.718, 'shade'],
    [20.184, 'counter'],
    [24.271, 'shade'],
    [31.82, 'salon'],
  ],
}
const iron = 0x424442,
  frame = 0x333632,
  white = 0xf6f5ee
export function arcadeSide(s, id, k) {
  return !!pattern[id] && k === s.primary
}

// The continuous concrete front edge is higher than a mountable curb.
// At the drive into the court of 54C the paving rounds off just
// short of the end wall. The barrier ends on the same line.
function endInset(id) {
  return Number(id) === 65942 ? 0.388 : 0
}
export function registerArcades(d) {
  for (const i of Object.keys(pattern)) {
    const [x, z, X, Z] = sides(d, d.buildings[i]).list[residences[i][3]]
    const l = Math.hypot(X - x, Z - z),
      dx = (X - x) / l,
      dz = (Z - z) / l
    d.obstacle({
      x: x - 0.941 * dz + 0.151 * dx,
      z: z + 0.941 * dx + 0.151 * dz,
      X: X - 0.941 * dz - (0.151 + endInset(i)) * dx,
      Z: Z + 0.941 * dx - (0.151 + endInset(i)) * dz,
      r: 0.122,
      height: 0.837,
      kind: 'podest',
    })
  }
}

function locker(f, a, e, y, Y, v, V) {
  const x = (a + e) * 0.5,
    w = e - a
  const d = V + 0.54,
    h = Math.min(2.077, Y - y - 0.144)
  f.flat(a, e, y, Y, V, 0xa69e90)
  f.lip(a, e, y, V, v, 0x948b81)
  f.lip(a, e, Y, V, v, 0xe5e1db)
  for (let u of [a, e]) f.side(u, y, Y, V, v, 0xaba8a6)
  const n = Math.max(2, Math.floor(w / 0.441)),
    step = (w - 0.117) / n,
    unit = h / 11.74
  f.block(a + 0.034, e - 0.037, y + 0.026, y + h, V + 0.019, d, 0x393e3d)
  for (let j = 0; j < n; j++) {
    const l = a + 0.058 + j * step,
      r = l + step
    const screen = j === 1
    const layout = screen
      ? [2.46, 1.08, 2.77, 1.133, 1, 1.067, 1.15]
      : j % 2
        ? [2, 1.64, 0.77, 0.81, 0.82, 0.83, 1.127, 1.149, 1.56]
        : [2.12, 1.774, 0.781, 0.881, 0.761, 0.867, 0.885, 1.129, 1.022]
    let b = y + 0.107
    for (let k = 0; k < layout.length; k++) {
      const t = b + unit * layout[k]
      const panel = screen && k === 2
      const m = panel ? 0x202120 : screen ? 0xffbe18 : j % 2 ? 0xf2f1e7 : 0xe6e5df
      f.block(l + 0.007, r - 0.007, b + 0.008, t - 0.008, d, d + 0.041, m)
      if (panel) {
        f.flat(l + 0.046, r - 0.047, b + 0.037, t - 0.071, d + 0.048, 0x858d90, -19)
        f.flat(l + 0.084, r - 0.074, b + 0.106, b + 0.152, d + 0.054, 0xf5c03a)
        f.flat(l + 0.089, r - 0.091, t - 0.158, t - 0.128, d + 0.055, 0x373c3c)
      } else f.flat(l + 0.038, l + 0.094, t - 0.053, t - 0.031, d + 0.057, 0x777975)
      b = t
    }
    f.flat(l, r, y + h - 0.034, y + h + 0.005, d + 0.03, 0xffcb49)
  }
  f.block(a + 0.021, e - 0.02, y + h - 0.012, y + h + 0.061, V + 0.018, d + 0.139, 0x474846)
  f.flat(x - 0.17, x + 0.17, Y - 0.131, Y - 0.081, d + 0.016, 0xf8dcb8, -19)
}
function shopDoor(f, a, e, b, t) {
  f.ring(a, e, b, t, 0.022, -0.076, 0.08, frame)
  const u = e - 0.244
  glass(f, a + 0.071, e - 0.074, b + 0.078, t - 0.076, -0.073, 1, 0x52636c)
  f.flat(a + 0.066, e - 0.063, b + 0.903, b + 0.949, -0.02, 0xc0c1ba)
  f.block(a + 0.072, e - 0.072, b + 0.033, b + 0.122, -0.077, 0.026, iron)
  f.g.bar(f.p(u, b + 0.698, 0.063), f.p(u, b + 1.53, 0.063), 0.023, 0xd7d6cf, 6)
  for (let y of [b + 0.738, b + 1.469]) f.g.bar(f.p(u, y, -0.066), f.p(u, y, 0.066), 0.024, 0x878987, 5)
  f.course(a, e, t - 0.221, t - 0.157, -0.121, 0.031, iron)
  f.flat(a + 0.134, a + 0.299, b + 1.422, b + 1.606, -0.023, 0xcecec7)
  f.flat(a + 0.144, a + 0.29, b + 1.48, b + 1.507, -0.017, 0x536273)
  f.lip(a - 0.062, e + 0.042, b, -0.118, 0.381, 0x8c8681, b - 0.029)
}
function screen(f, a, e, b, t, kind) {
  f.ring(a, e, b, t, 0, -0.077, 0.082, iron)
  glass(f, a + 0.079, e - 0.078, b + 0.076, t - 0.077, -0.076, 1, kind === 'shade' ? 0x39464d : 0x68828b)
  if (!f.detail) return
  const x = (a + e) * 0.5
  f.rail(x - 0.032, x + 0.032, b + 0.083, t - 0.079, -0.078, 0.041, iron)
  f.flat(a + 0.056, e - 0.053, t - 0.458, t - 0.396, -0.013, iron)
  if (kind === 'frost') {
    for (let i = 0; i < 6; i++) {
      const h = b + 0.306 + i * 0.139
      f.flat(a + 0.095, e - 0.095, h, h + 0.085, -0.031, 0x94a19f)
    }
  } else {
    const v = b + 0.157 + (t - b) * 0.26 * f.R()
    f.flat(a + 0.079, e - 0.079, v, t - 0.083, -0.044, 0x5d5c57)
    for (let y = v + 0.11; y < t - 0.108; y += 0.154) f.flat(a + 0.076, e - 0.074, y, y + 0.018, -0.029, 0x787874)
  }
}
function boutique(f, a, e, low, t, kind, plants) {
  const m = 0x958779,
    w = e - a,
    h = t - 0.482
  let ground = -Infinity
  for (let u = a + 0.042; u < e; u += 0.677)
    ground = Math.max(ground, f.ground(u, -1.89), f.ground(u, -0.83), f.ground(u, 0.17))
  const b = clamp(ground + 0.062, low + 0.037, h - 1.978)
  const blank = kind === 'shade' || kind === 'frost',
    door = kind !== 'shade'
  const post = kind === 'post',
    salon = kind === 'salon',
    market = kind === 'market'
  const count = Math.max(1, Math.round((w - (door ? 1.236 : 0)) / 2.823))
  const width = (w - (door ? 1.236 : 0)) / count
  let x = a,
    doorU = -Infinity
  for (let j = 0; j < count + (door ? 1 : 0); j++) {
    const isDoor = door && j === (market ? 1 : salon ? count : 0)
    const r = x + (isDoor ? 1.236 : width),
      L = x + 0.066,
      R = r - 0.066
    f.bay(x, r, low, t, L, R, b, h, m, -37)
    if (isDoor) {
      doorU = (L + R) * 0.5
      shopDoor(f, L, R, b, h)
    } else if (blank) screen(f, L, R, b, h, kind)
    else retailBay(f, L, R, b, h, iron, post ? locker : salon ? 118 : market ? 114 : 116)
    if (f.detail) {
      f.rail(x - 0.047, x + 0.061, b - 0.146, h + 0.066, -0.013, 0.126, iron)
      f.course(x, r, h - 0.042, h + 0.035, -0.028, 0.116, frame)
      if (!isDoor && market) f.flat(L + 0.058, R - 0.064, b + 0.577, b + 0.637, 0.047, 0x238353)
    }
    x = r
  }
  platform(f, a, e === f.l ? e - endInset(f.b.index) : e, b, doorU, plants, kind)
  f.course(a, e, h + 0.064, t - 0.032, -0.059, 0.234, 0xb7aa9e)
  if (!f.detail) return
  f.course(a, e, t - 0.041, t + 0.014, -0.056, 0.361, 0x393937)
  f.rail(e - 0.064, e + 0.026, b - 0.149, h + 0.064, -0.033, 0.132, frame)
  if (!post && !market && !salon) return
  const sign = market ? 'ŻABKA' : post ? 'INPOST' : 'FRYZJER'
  const c = market ? a + 5.416 : post ? a + 3.031 : e - 3.746
  const color = market ? 0x09794b : post ? 0xffca1f : 0x333032
  const ink = post ? 0x262727 : white
  const r = market ? 1.737 : post ? 1.629 : 2.029
  f.block(c - r, c + r, h - 0.323, t - 0.061, 0.223, 0.326, color, white)
  f.flat(c - r + 0.065, c + r - 0.063, h - 0.276, t - 0.107, 0.331, color)
  if (salon) {
    inscription(f, 'J', c - 1.679, h - 0.089, 0.345, 0.296, 0xf3dec9, 0.023, 0.185)
    inscription(f, 'S', c - 0.984, h - 0.089, 0.345, 0.296, 0xf3dec9, 0.023, 0.209)
    const line = [
      [0.31, 0.019],
      [0.134, 0.221],
      [0.137, 0.275],
      [0.191, 0.298],
      [0.239, 0.261],
      [0.224, 0.226],
      [0.094, 0.132],
      [0.078, 0.072],
      [0.115, 0.019],
      [0.192, 0.018],
      [0.259, 0.085],
      [0.291, 0.167],
    ]
    for (let i = 1; i < line.length; i++) {
      const p = line[i - 1],
        q = line[i]
      f.g.bar(
        f.p(c - 1.53 + p[0], h - 0.091 + p[1], 0.361),
        f.p(c - 1.53 + q[0], h - 0.091 + q[1], 0.361),
        0.017,
        0xf3dec9,
        5,
      )
    }
  }
  inscription(
    f,
    sign,
    c + (salon ? 0.517 : 0),
    h - 0.128,
    0.343,
    market ? 0.358 : salon ? 0.291 : 0.315,
    ink,
    0.028,
    market ? 2.456 : 2.326,
  )
  for (let x of [c - r + 0.179, c + r - 0.171]) {
    f.block(x - 0.075, x + 0.076, h - 0.428, h - 0.362, 0.224, 0.319, iron)
    f.flat(x - 0.056, x + 0.056, h - 0.411, h - 0.373, 0.331, 0xf4deb6, -19)
  }
}
export function arcade(f, low, t, plants) {
  const list = pattern[f.b.index]
  let a = 0
  for (let i = 0; i < list.length; i++) {
    const [u, kind] = list[i],
      e = i + 1 === list.length ? f.l : u
    boutique(f, a, e, low, t, kind, plants)
    a = e
  }
}

// The street falls away along Żwirki i Wigury. Keep each vestibule level
// over its full depth, and return individual short flights to the pavement.
function platform(f, a, e, y, doorU, plants, kind) {
  const n = Math.max(1, Math.ceil((e - a) / 1.333))
  const reach = 1.063,
    h = y - 0.032
  let bottom = Infinity
  for (let j = 0; j <= n; j++) bottom = Math.min(bottom, f.ground(a + ((e - a) * j) / n, reach) - 0.122)
  f.block(a, e, Math.min(h - 0.105, bottom), h, -0.072, reach, 0x84827e, 0xb8b4ac)
  if (!f.detail) return
  for (let i = 0; i < n; i++) {
    const l = a + ((e - a) * i) / n,
      r = a + ((e - a) * (i + 1)) / n
    f.lip(l + 0.009, r - 0.009, h + 0.007, 0.029, reach, i % 3 ? 0xbebbb3 : 0xc2bdb5)
  }
  f.flat(a, e, h - 0.061, h - 0.017, reach + 0.009, 0xb8b7b2)
  if (Number.isFinite(doorU)) {
    const l = doorU - 0.79,
      r = doorU + 0.79
    let grade = f.ground(doorU, reach + 0.38)
    const n = clamp(Math.round((h - grade) / 0.159), 1, 7)
    const depth = 0.279
    grade = f.ground(doorU, reach + (n - 0.69) * depth)
    const rise = Math.max(0.083, (h - grade) / n)
    for (let i = 1; i < n; i++) {
      const t = h - i * rise
      f.block(
        l,
        r,
        Math.min(t - 0.087, grade - 0.248),
        t,
        reach + (i - 1) * depth - 0.014,
        reach + i * depth,
        0x81807d,
        0xc0bbb4,
      )
      f.flat(l, r, t - 0.038, t - 0.016, reach + i * depth + 0.006, 0xa9a59e)
    }
    if (n > 2)
      for (let u of [l + 0.093, r - 0.093]) {
        const end = reach + (n - 1) * depth
        for (const [d, b] of [
          [0.694, h],
          [end, grade + rise],
        ]) {
          f.g.bar(f.p(u, b - 0.073, d), f.p(u, b + 0.848, d), 0.022, 0x656866, 5)
        }
        f.g.bar(f.p(u, h + 0.848, 0.694), f.p(u, grade + rise + 0.848, end), 0.027, 0x737572, 5)
      }
  }
  if (!plants || e - a < 4.2 || kind === 'post' || kind === 'market' || kind === 'salon') return
  const x = a + (e - a) * 0.733,
    v = reach + 0.331
  const [X, , Z] = f.p(x, 0, v)
  if (
    Math.abs(x - doorU) < 1.9 ||
    f.d.at(X, Z).r.some((r) => r.cl <= 7 && near(X, Z, r.x, r.z, r.X, r.Z).d < (r.w * 0.5 + 1.341) ** 2)
  )
    return
  const l = x - 1.084,
    r = x + 1.084,
    grade = f.ground(x, v)
  const t = Math.max(grade + 0.463, h + 0.227)
  f.block(l, r, grade - 0.197, t, reach - 0.074, v + 0.382, 0x908e87, 0x464237)
  f.block(l - 0.052, r + 0.052, t - 0.071, t + 0.027, v - 0.452, v + 0.418, 0xb9b4ac, 0x736855)
  for (let j = 0; j < 4; j++) {
    const [u, , z] = f.p(l + 0.311 + j * 0.528, 0, v)
    bush(plants, u, f.g.base + t - 0.138, z, 0.912, 0.57 + 0.151 * (j % 3), 5, 0xc3ca8b, j)
    tuft(plants, u, f.g.base + t - 0.128, z, 0.859, 0.944, 6, 1.592 + j, 0xe7d199)
  }
}
