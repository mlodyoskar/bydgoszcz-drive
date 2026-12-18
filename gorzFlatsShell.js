import { face, plane, projectedRoof, material } from './shell.js'
import { lobby } from './portals.js'

// Keep the survey's signed normals, polygon holes, sloping gables and
// stepped parapets. A measured wall may have several collinear base points.
export function sides(d, b) {
  const list = [],
    caps = []
  if (b.form === 6) {
    const mesh = d.shape(b)
    for (const rings of mesh.walls) {
      const ring = rings[0],
        n = plane(ring),
        dx = n[2],
        dz = -n[0]
      let l = Infinity,
        r = -Infinity,
        a,
        e,
        y = Infinity,
        Y = -Infinity
      for (const p of ring) {
        if (p[1] < 0.28) {
          const u = p[0] * dx + p[2] * dz
          if (u < l) {
            l = u
            a = p
          }
          if (u > r) {
            r = u
            e = p
          }
        } else y = Math.min(y, p[1])
        Y = Math.max(Y, p[1])
      }
      if (!a || !e || r - l < 0.075 || !Number.isFinite(y) || y < 1.6 || rings.length > 1) {
        caps.push(rings)
        continue
      }
      // The short eastern wing of Kossaka 51 meets the long courtyard
      // wall about 3 m below its roof. That lower junction is an extra
      // vertex on the end edge, not the eaves of the whole elevation.
      if (b.index === 4771 && r - l > 35 && r - l < 36 && Y - y > 2.8) y = Y
      list.push([a[0], a[2], e[0], e[2], y])
      if (Y - y > 0.003) caps.push([ring.map((p) => (p[1] < y ? [p[0], y, p[2]] : p))])
    }
    return { list, caps, roofs: mesh.roof }
  }
  const h = b[1] * 0.1
  for (const ring of [b[3], ...(b[4] || [])]) {
    let sum = 0
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2)
      sum += ring[j] * ring[i + 1] - ring[i] * ring[j + 1]
    const reverse = ring === b[3] ? sum > 0 : sum < 0
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const l = reverse ? i : j,
        r = reverse ? j : i
      if (Math.hypot(ring[r] - ring[l], ring[r + 1] - ring[l + 1]) < 0.055) continue
      list.push([ring[l], ring[l + 1], ring[r], ring[r + 1], h])
    }
  }
  return { list, caps }
}
export function shell(g, d, b, skin, detail, shape) {
  if (b.pass) lobby(g, b, skin, d, detail)
  const h = b[1] * 0.1
  if (!shape.roofs) {
    projectedRoof(g, b, h, skin, false)
    return
  }
  const surf = material(b)
  for (const rings of shape.caps) face(g, rings, skin.blank, skin.wall, 3.37)
  for (const rings of shape.roofs) {
    const n = face(g, rings, surf.tile, surf.color, 3.82, 3.61)
    if (detail && Math.abs(n[1]) < 0.98) {
      const loop = rings[0]
      for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
        const a = loop[i],
          e = loop[j]
        if (Math.abs(e[1] - a[1]) < 0.82 && Math.hypot(e[0] - a[0], e[2] - a[2]) > 2.65)
          g.bar(a, e, 0.054, surf.trim, 4)
      }
    }
  }
}
