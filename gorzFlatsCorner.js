// Jaskółcza 30 has a two-storey timber ribbon wrapping the south-eastern
// corner. Frosted glass on the eastern return hangs between steel cramps.
function screen(f, a, e, y, t, d, m) {
  const n = Math.max(1, Math.round((e - a) / 1.32)),
    step = (e - a) / n
  const v = d + 0.019
  for (let j = 0; j < n; j++) {
    const l = a + j * step,
      r = l + step
    f.flat(l + 0.007, r - 0.007, y + 0.023, t - 0.014, v, 0xd1d4ce)
    if (!f.detail) continue
    f.flat(l + 0.017, r - 0.019, t - 0.019, t, v + 0.009, 0xeaefed)
    f.flat(l, l + 0.023, y - 0.07, t, v - 0.058, m)
    for (const z of [y + 0.12, t - 0.119]) {
      f.block(l - 0.052, l + 0.053, z - 0.029, z + 0.027, v - 0.066, v + 0.021, 0x848786)
    }
    f.flat(l + 0.015, l + 0.028, y + 0.044, t - 0.049, v + 0.011, 0xb6b9b4)
  }
  f.flat(e - 0.016, e + 0.016, y - 0.07, t, v - 0.049, m)
}
export function cedarCorner(f, span, bottom, top, level, count) {
  const south = f.face === 2,
    d = 1.6,
    tint = 0x59483c,
    m = 0x443832
  const a = south ? 0.081 : -d - 0.018,
    e = south ? f.l + d + 0.024 : span.end - 0.088
  const y = 3.264 * level + 0.186,
    t = y + 1.079
  if (level === count - 1) {
    if (!south) return
    f.block(a, 3.54, y - 0.195, y, -0.021, d, tint, 0xbcafa2, 0x695a4d)
    f.block(a, 3.54, top - 0.189, top, -0.012, d + 0.036, 0x68605b, 0x535150, 0x91857c)
    screen(f, a, 3.54, y, t, d, m)
    f.side(a, y + 0.036, t, 0.036, d, 0xcacbc6)
    f.course(a, 3.56, t - 0.034, t + 0.012, d - 0.058, d + 0.034, m)
    return
  }
  const l = south ? a : 0.025
  f.block(l, e, y - 0.205, y, -0.031, d, tint, 0xb5afa5, 0x675448)
  f.flat(a, e, y - 0.247, y - 0.187, d - 0.013, m)
  if (south) {
    f.boards(a, e, y - 0.19, t, d + 0.024)
    f.boards(0.011, d + 0.019, y - 0.19, t, a, true)
    if (f.detail) {
      for (let i = 0; i < 4; i++) {
        const u = e - 0.426 - i * 3.395
        f.flat(u - 0.007, u + 0.007, y - 0.18, t, d + 0.032, 0x71412e)
      }
    }
  } else {
    f.flat(a, e, y - 0.191, y + 0.058, d + 0.019, 0x795742)
    screen(f, a, e, y, t, d, m)
    f.side(e, y + 0.019, t, 0.021, d, 0xcfd1cb)
  }
  f.course(a, e, t - 0.021, t + 0.014, d - 0.112, d + 0.036, m)
}
