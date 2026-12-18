import { ridgeFrame } from './shell.js'
import { glass } from './fenestraWindows.js'
import { lerp } from './util.js'

// Stary Port 5 and 7. Follow the measured slopes, including the slight
// asymmetry of the end walls. The timber verge stays below the roof plane.
export function portVerge(f) {
  const { b, h, l, s } = f
  const { x, z, u, v, w } = ridgeFrame(b[3])
  const offset = (f.z - z) * u - (f.x - x) * v
  const slope = f.uz * u - f.ux * v
  const peak = -offset / slope
  if (!(peak > 0 && peak < l)) return
  const height = a => h + b.rise * Math.max(0, 1 - Math.abs(offset + slope * a) / w)
  for (const [a, e] of [[0, peak], [peak, l]]) {
    const y = height(a), t = height(e)
    f.g.quad(f.p(a, y - .215, .035), f.p(e, t - .215, .035),
      f.p(e, t - .105, .035), f.p(a, y - .105, .035), 19, s.line)
    f.g.quad(f.p(a, y - .105, .035), f.p(e, t - .105, .035),
      f.p(e, t - .043, .137), f.p(a, y - .043, .137), 19, s.sash)
  }
}

// Retain the same display bays and awnings across the river without
// loading shop interiors, individual door fittings or a transparent pass.
function displays(f, floor, top, five) {
  const { l, s } = f
  const end = five ? l * (1 - .177) : l
  const count = five ? 3 : 4
  if (five) {
    f.fill(end, l, floor, top)
    f.flat(end + .33, l - .33, f.grade, top - .38, .041, s.door)
    f.flat(end + .51, l - .51, top - 1.24, top - .55, .058, 0x363b3e)
    const center = (end + l) / 2
    for (const x of [center - .54, center + .54]) {
      f.flat(x - .38, x + .38, f.grade + .24, top - 1.49, .078, 0x643e2a)
      f.flat(x - .38, x + .38, f.grade + .79, f.grade + .93, .108, s.door)
    }
    f.flat(center - .046, center + .046, f.grade, top - .38, .076, 0x312d2b)
  }
  for (let j = 0; j < count; j++) {
    const a = j * end / count, e = (j + 1) * end / count, c = (a + e) / 2
    const l = a + .213, r = e - .213, ground = f.ground(c) + .103
    const t = Math.min(top - .554, ground + 3.26), y = ground + .397
    const m = five ? 0x623631 : j < 2 ? 0x2f4d45 : 0xcac0ad
    f.bay(a, e, floor, top, l, r, ground, t)
    f.ring(l, r, ground, t, .041, -.205, .061, m, 0x2d3233)
    f.flat(l + .061, r - .061, ground + .061, y, -.2, m)
    glass(f, l + .061, r - .061, y, t - .061, -.205, 2)
    const access = j === 0 || (!five && j === 2)
    const left = l + (!five && access ? 1.21 : .08)
    const right = r - (five && access ? 1.21 : .08)
    if (access) {
      const door = five ? r - .65 : l + .65
      f.flat(door - .56, door + .56, ground + .105, t - .07, -.15, m)
      glass(f, door - .458, door + .458, ground + .25, t - .24, -.119, 3, 0x3c4041)
      f.flat(door - .414, door + .414, ground + 1.35, ground + 1.47, -.08, 0x9b896d)
    }
    if (five || j >= 2) {
      for (let shelf of [y + .48, y + 1.02]) {
        f.flat(left, right, shelf - .08, shelf, -.133, 0x524535)
        for (let k = 0; k < 5; k++) {
          const u = lerp(left, right, (k + .19) / 5)
          f.flat(u, u + (right - left) * .14, shelf, shelf + .24 + f.R() * .134, -.157,
            [0x454549, 0x55403a, 0x51483e][(k+j) % 3])
        }
      }
    }
    const mid = (left + right) * .5
    f.flat(mid - .048, mid + .048, y, t, -.086, m)
    f.flat(l, r, t - .445, t - .357, -.073, m)
    f.flat(l - .118, r + .118, t - .031, t + .438, .115, m)
    if (j === (five ? 1 : 0)) f.flat(c - .71, c + .71, t + .026, t + .402, .162, 0xffffff, five ? 74 : 118)
    if (!five && j >= 2) continue
    const n = five ? 15 : 1
    for (let k = 0; k < n; k++) {
      const x = lerp(l - .073, r + .073, k / n), X = lerp(l - .073, r + .073, (k + 1) / n)
      const fabric = k % 2 ? 0xede1ca : s.awning
      f.lip(x, X, t, .078, 1.224, fabric, t - .323)
      f.flat(x, X, t - .466, t - .323, 1.224, fabric)
    }
  }
}

export function portFront(f, start, n, first, story, { cols, width }) {
  const { h, l, s } = f, five = f.b.index === 2561
  displays(f, start, first, five)
  f.course(0, l, h - .15, h, 0, .261, s.sash)
  f.course(0, l, h - .31, h - .22, 0, .151, s.line)
  for (const x of [0, l - .241]) f.flat(x, x + .241, f.grade, h - .31, .068, s.sash)
  if (five) {
    for (let i = 1; i < cols; i++) {
      const x = width * i
      f.flat(x - .13, x + .13, first, h - .31, .092, s.sash)
      f.flat(x - .18, x + .18, first, first + .21, .129, s.line)
    }
  }
  for (let i = 1; i < n; i++) {
    const base = first + story * (i - 1), top = base + story
    f.course(0, l, base - .058, base + .041, 0, i === 1 ? .217 : .078, s.line)
    for (let j = 0; j < cols; j++) {
      const a = width * j, e = a + width, c = (a + e) / 2
      const balcony = five && i === 1 && j === 2
      const half = ((five ? 1.67 : 1.539) + (balcony ? .243 : 0)) * .5
      const left = c - half, right = c + half
      const b = base + (balcony ? .107 : story * .227), t = base + story * .797
      const reveal = five ? .226 : .184, cross = t - (t - b) * .284
      f.bay(a, e, base, top, left, right, b, t)
      f.ring(left - .114, right + .114, b - .114, t + .114, .014, .062, .114, s.sash, s.line)
      f.ring(left, right, b, t, .062, -reveal, .087, s.frame, s.stile)
      glass(f, left + .087, right - .087, b + .087, t - .087, -reveal)
      f.flat(c - .04, c + .04, b, t, .036 - reveal, s.frame)
      f.flat(left, right, cross - .046, cross + .046, .044 - reveal, s.frame)
      f.flat(left - .17, right + .17, b - .098, b, .197, s.sash)
      f.lip(left - .17, right + .17, b, 0, .197, s.sash)
      if (i === (five ? 2 : 1)) {
        const point = (k, y) => f.p(c + (half + .136) * k, t + y - .211 * k * k, .125)
        for (let k = -1; k < 1; k += .5) {
          f.g.quad(point(k, .019), point(k + .5, .019), point(k + .5, .103), point(k, .103), 19, s.sash)
        }
        f.flat(c - .075, c + .075, t - .076, t + .17, .157, s.sash)
      } else if (i === 1 && five) {
        f.g.tri(f.p(left - .18, t + .13, .108), f.p(right + .18, t + .13, .108),
          f.p(c, t + .49, .108), 19, s.sash)
        f.g.tri(f.p(left + .06, t + .161, .157), f.p(right - .06, t + .161, .157),
          f.p(c, t + .395, .157), 19, s.line)
      } else {
        f.flat(left - .17, right + .17, t + .108, t + .186, .14, s.sash)
      }
      if (balcony) {
        f.course(left - .293, right + .293, base - .12, base + .06, 0, .89, s.sash)
        f.flat(left - .293, right + .293, base + .94, base + 1.01, .85, s.iron)
        for (let x = left - .26; x < right + .29; x += .177)
          f.flat(x, x + .048, base, base + 1, .85, s.iron)
      }
    }
  }
}

