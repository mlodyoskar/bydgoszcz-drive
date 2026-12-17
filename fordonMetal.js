// The steel is painted a weathered blue-green. Edges catch the sky,
// undersides retain darker primer, occasional bolt heads show oxide.
export const footA = -8.513,
  footB = 3.887
export const deep = 0x304950,
  shade = 0x3e696c,
  paint = 0x588f93,
  highlight = 0x83a8a8,
  edge = 0x7da8a7
export const seam = 0x3c656a,
  rust = 0x805843,
  blue = 0x64979e,
  dark = 0x273b3d
export const C = (footA + footB) * 0.5
export function stud(g, p, x, y, r, t = 0.0) {
  const m = (Math.abs(x * 41 + y * 57) | 0) % 17 === 2 ? rust : seam
  g.quad(p(x - r, y, t), p(x, y + r, t), p(x + r, y, t), p(x, y - r, t), 19, m)
}
