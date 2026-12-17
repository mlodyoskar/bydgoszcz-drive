import { lerp, clamp } from "./util.js"
import { span, blend, profile, tools, ease } from "./coach.js"
import { trimKit, windscreen } from "./vehicleTrim.js"

// Mid-engine fastback. The waist broadens at each axle, leaving space
// for the side intake behind the doors and a recessed engine cover.
const nose = -2.185,
  tail = 2.139
const form = profile([
  // station, half width, edge of side panel, fender crown, centre
  [nose, 0.842, 0.492, 0.601, 0.494],
  [-2.08, 0.923, 0.609, 0.672, 0.534],
  [-1.884, 0.98, 0.69, 0.777, 0.588],
  [-1.683, 1.001, 0.744, 0.836, 0.633],
  [-1.406, 1.009, 0.798, 0.882, 0.741],
  [-1.191, 0.979, 0.808, 0.887, 0.833],
  [-0.941, 0.943, 0.772, 0.864, 0.847],
  [-0.612, 0.915, 0.731, 0.872, 0.865],
  [0.102, 0.916, 0.741, 0.88, 0.915],
  [0.441, 0.953, 0.801, 0.897, 0.942],
  [0.829, 1.004, 0.84, 0.933, 0.965],
  [1.343, 1.033, 0.822, 0.988, 0.946],
  [1.681, 1.026, 0.793, 0.962, 0.905],
  [2.013, 0.968, 0.744, 0.909, 0.891],
  [tail, 0.914, 0.704, 0.852, 0.862],
])
function wall(s, y, z) {
  const [w, b] = form(z)
  const scoop = ease(0.041, 0.862, z) * ease(1.088, 0.892, z)
  const pinch = Math.sin(clamp((b - y) / (b - 0.112), 0, 1) * Math.PI)
  return [s * (w - (0.021 + 0.056 * scoop) * pinch - 0.024 * ease(0.358, 0.176, y)), y, z]
}
const shift = ([x, y, z], dx = 0, dy = 0, dz = 0) => [x + dx, y + dy, z + dz]
const base = (z) => 0.858 + 0.049 * ease(-0.678, 1, z)
function ridge(s, z, t) {
  const [w, b, h, k] = form(z)
  const sill = [s * (0.811 - 0.053 * ease(-1.04, 0.631, z)), base(z), z]
  const y = lerp(k, sill[1], ease(-1.157, -1.022, z) * ease(1.624, 1.178, z))
  return [
    s * lerp(Math.abs(sill[0]), w, Math.sin(t * 1.571)),
    lerp(y, b, t) + (h - 0.5 * (y + b)) * Math.sin(Math.PI * t),
    z,
  ]
}
export function rsBody(body, glazing, m) {
  const { black, seal, trim, alloy, led, white, red, reverse, brushed, carbon, paint, sideGlass } = m
  const { shell, tube, box, disc } = tools(body)
  const { plates, sign, pipes, mirror } = trimKit(body, m)
  const pane = windscreen(body, glazing, m, false)
  const ruby = m.lit(0xe31624, 0.739)
  const gun = m.sky(0x42494f, 0.758, 0.218, 0.863)
  const face = (s, t, y, q = 0) => {
    let z = s > 0 ? tail : nose,
      x = wall(1, y, z)[0] * t
    return [x, y, z + s * (1 - t * t) * (s > 0 ? 0.066 : 0.072) + q * s]
  }
  const zs = [nose, tail, ...span(55, (t) => lerp(nose, tail, t))]
  for (let a of [-1.405, 1.405])
    zs.push(a - 0.4021, a + 0.4021, ...span(29, (t) => a + 0.402 * Math.cos(t * Math.PI)))
  zs.sort((a, b) => a - b)
  const bottom = (z) => {
    let dx = Math.abs(Math.abs(z) - 1.405)
    return dx < 0.402 ? 0.35 + Math.sqrt(0.402 ** 2 - dx ** 2) : 0.126
  }
  const edge = profile([
    [-0.262, 0.683, 1.285],
    [0.087, 0.662, 1.316],
    [0.364, 0.647, 1.304],
    [0.618, 0.634, 1.251],
    [0.932, 0.621, 1.152],
    [1.463, 0.553, 0.976],
    [1.694, 0.541, 0.91],
  ])
  const crown = (u, z) => {
    let [w, y] = edge(z),
      x = 2 * u - 1
    return [w * x, y + 0.039 * (1 - x ** 4), z + 0.029 * x * x]
  }
  const arch = (s, a, t, r, d = 0) => {
    let q = Math.PI * t
    return shift(wall(s, 0.35 + r * Math.sin(q), a + r * Math.cos(q)), s * d)
  }
  for (let s of [-1, 1]) {
    shell(
      paint,
      13,
      zs.length - 1,
      (u, v) => {
        let z = zs[Math.round(v * (zs.length - 1))]
        return wall(s, lerp(form(z)[1], bottom(z), u ** 1.21), z)
      },
      body,
      s === 1,
    )
    shell(paint, 16, 92, (u, t) => ridge(s, lerp(nose, tail, t), u), body, s === 1)
    for (let a of [-1.405, 1.405]) {
      disc(black, s * 0.678, 0.358, a, 0.394, 0.021, body, "x", 44)
      shell(black, 3, 42, (u, v) => arch(s, a, v, 0.403, -u * 0.238))
      shell(
        paint,
        5,
        39,
        (u, v) => arch(s, a, v, 0.399 + u * 0.026, 0.008 + 0.01 * Math.sin(u * Math.PI)),
        body,
        s < 0,
      )
      tube(
        trim,
        span(39, (t) => arch(s, a, t, 0.399, 0.007)),
        0.008,
      )
      for (let q of [-1, 1])
        shell(black, 1, 1, (u, v) => shift(wall(s, 0.124 + 0.234 * v, a + q * 0.402), -s * 0.219 * u))
    }
    const key = s > 0 ? 1 : 0
    // Separate tinted quarter lights, flush frameless doors and black A posts.
    const side = (u, v) => {
      const sill = ridge(s, lerp(-1.022, 0.911, u), 0)
      const rail = crown(key, lerp(-0.262, 0.911, u))
      const q = blend(sill, rail, v)
      return [q[0] + s * (0.017 * Math.sin(Math.PI * v)), q[1], q[2]]
    }
    for (let [l, r, mat] of [
      [0, 0.018, trim],
      [0.018, 0.633, sideGlass],
      [0.633, 0.679, seal],
      [0.679, 0.811, sideGlass],
      [0.811, 1, paint],
    ]) {
      shell(mat, 11, 9, (u, v) => side(lerp(l, r, u), v), mat === sideGlass ? glazing : body, s < 0)
    }
    shell(paint, 2, 14, (u, v) => blend(pane(key, v), side(0, v), u))
    tube(
      trim,
      span(34, (t) => side(t, 0)),
      0.014,
    )
    tube(
      carbon,
      span(32, (t) => side(t, 1)),
      0.027,
    )
    tube(
      seal,
      span(10, (t) => side(0.642, t)),
      0.012,
    )
    shell(
      paint,
      12,
      23,
      (u, v) => {
        const z = lerp(0.891, 1.698, v),
          q = blend(crown(key, z), ridge(s, z, 0), u)
        q[1] += 0.076 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)
        return q
      },
      body,
      s === 1,
    )
    tube(
      carbon,
      span(21, (t) => crown(key, lerp(0.633, 1.701, t))),
      0.026,
    )
    // Door shut lines, blade in the rear fender inlet and side splitters.
    for (let [z, e] of [
      [-0.875, 0],
      [0.589, 1],
    ]) {
      const f = span(12, (t) => shift(ridge(s, z, t), 0.002 * s, 0.002))
      const q = span(14, (t) => {
        let h = lerp(form(z)[1], 0.203, t)
        return shift(wall(s, h, z + (e ? -0.161 : 0.021) * t), s * 0.004)
      })
      tube(seal, [...f, ...q], 0.0042, body, 5, 34)
    }
    tube(
      seal,
      span(24, (t) => shift(wall(s, 0.201, lerp(-0.854, 0.428, t)), s * 0.003)),
      0.004,
    )
    const handle = wall(s, 0.729, 0.398)
    box(black, handle[0] + s * 0.011, 0.719, 0.382, 0.023, 0.039, 0.159, 0.011).rotation.x = 0.117
    box(brushed, handle[0] + s * 0.025, 0.721, 0.381, 0.012, 0.014, 0.137, 0.005).rotation.x = 0.117
    const intake = (u, v, d = 0.013) => {
      let z = lerp(0.183 + 0.497 * v, 0.833 + 0.108 * v, u),
        y = 0.204 + 0.577 * v
      return shift(wall(s, y, z), d * s)
    }
    shell(black, 14, 18, intake)
    shell(carbon, 6, 20, (u, v) => intake(0.81 + 0.207 * u, v, 0.017 + 0.047 * u))
    tube(
      paint,
      span(24, (t) => intake(1, t, 0.079)),
      0.024,
    )
    tube(
      gun,
      span(20, (t) => intake(t, 0.999, 0.022)),
      0.0092,
    )
    for (let i = 0; i < 5; i++)
      tube(
        trim,
        span(9, (u) => intake(u * 0.831, 0.118 + i * 0.168, 0.027)),
        0.007,
      )
    shell(carbon, 7, 26, (u, v) => {
      let z = lerp(-1.051, 1.024, v)
      let y = 0.097 + 0.114 * u + 0.237 * (1 - u) * v ** 9
      return shift(wall(s, y, z), s * (0.053 - 0.046 * u))
    })
    tube(
      trim,
      span(24, (v) => {
        let z = lerp(-1.051, 1.024, v)
        return shift(wall(s, 0.119, z), s * 0.061)
      }),
      0.022,
    )
    // Pressure vents over the front tyres.
    for (let j = 0; j < 4; j++)
      tube(
        trim,
        span(11, (t) => shift(ridge(s, -1.491 + j * 0.058 - 0.035 * t, 0.237 + 0.439 * t), 0, 0.0055)),
        0.014,
        body,
        6,
        11,
      )
    mirror(s, false)
  }
  // Crown in forged carbon and the glazed engine hatch between flying buttresses.
  shell(carbon, 28, 21, (u, v) => crown(u, lerp(-0.262, 0.608, v)), body, true)
  shell(seal, 19, 10, (u, v) => shift(crown(u, lerp(-0.262, 0.608, v)), 0, -0.013))
  shell(sideGlass, 24, 17, (u, v) => crown(u, lerp(0.608, 1.699, v)), glazing, true)
  tube(
    seal,
    span(20, (u) => crown(u, 0.608)),
    0.013,
  )
  tube(
    m.stop,
    span(18, (u) => shift(crown(0.331 + 0.338 * u, 0.644), 0, 0.009)),
    0.01,
  )
  for (let j = 0; j < 7; j++) {
    const z = 0.829 + j * 0.12
    shell(carbon, 22, 4, (u, v) => shift(crown(0.036 + 0.928 * u, z + 0.077 * v), 0, 0.011 + 0.036 * v))
    tube(
      trim,
      span(22, (t) => shift(crown(0.036 + 0.928 * t, z + 0.076), 0, 0.049)),
      0.006,
    )
  }
  box(black, 0, 0.187, -0.003, 1.55, 0.138, 4.274, 0.064)
  // Two louvred heat extractors flank the stripes on the shallow bonnet.
  function hood(u, v) {
    let x = u * 2 - 1,
      q = pane(u, 0),
      z = lerp(nose, q[2], v)
    const center = form(z)[3]
    let edge = ridge(1, z, 0)
    let y = lerp(center, edge[1], x * x)
    return [x * lerp(0.811, 0.804, v), lerp(y, q[1], ease(0.73, 1, v)) + 0.008 * Math.sin(v * Math.PI), z]
  }
  shell(paint, 43, 33, hood, body, true)
  for (let s of [-1, 1]) {
    let k = s > 0 ? 1 : 0
    shell(paint, 3, 28, (u, v) => {
      let p = hood(k, v)
      return blend(p, ridge(s, p[2], 0), u)
    })
    tube(
      trim,
      span(24, (v) => shift(hood(0.5 + s * 0.434, v), 0, 0.004)),
      0.005,
    )
    const opening = (u, v) =>
      shift(hood(0.5 + s * lerp(0.076 + 0.035 * v, 0.197 + 0.093 * v, u), 0.349 + 0.421 * v), 0, 0.008)
    shell(trim, 9, 13, opening)
    for (let j = 0; j < 5; j++)
      tube(
        carbon,
        span(9, (t) => shift(opening(t, 0.12 + 0.181 * j), 0, 0.009)),
        0.01,
      )
    shell(carbon, 4, 30, (u, v) => shift(hood(0.5 + s * (0.011 + 0.04 * u), v), 0, 0.005))
  }
  // Rear deck joining a swept roof edge to the tall rear fenders.
  shell(
    paint,
    36,
    16,
    (u, v) => {
      let x = u * 2 - 1,
        a = Math.abs(x)
      let p =
        a < 0.68
          ? crown(0.5 + x / (0.68 * 2), 1.694)
          : blend(crown(x < 0 ? 0 : 1, 1.694), ridge(Math.sign(x), 1.694, 0), (a - 0.68) / 0.32)
      return blend(p, [0.758 * x, 0.862, tail], v)
    },
    body,
    true,
  )
  for (let s of [-1, 1]) {
    const z = s > 0 ? tail : nose,
      [w, b] = form(z)
    shell(paint, 46, 16, (u, v) => face(s, 2 * u - 1, lerp(0.133, b, v)), body, s < 0)
    shell(paint, 46, 6, (u, v) => {
      let k = 2 * u - 1,
        a = Math.abs(k),
        q = k < 0 ? -1 : 1,
        ratio = s > 0 ? 0.758 / w : 0.811 / w
      let p =
        a > ratio
          ? ridge(q, z, (a - ratio) / (1 - ratio))
          : s > 0
            ? [w * k, 0.862, z]
            : hood(0.5 + (0.5 * k) / ratio, 0)
      return blend(face(s, p[0] / w, b), p, v)
    })
    shell(carbon, 47, 7, (u, v) => face(s, 2 * u - 1, 0.084 + 0.151 * v, 0.057 - 0.036 * v))
  }
  // Splitter and twin radiator ducts in the nose.
  for (let s of [-1, 1]) {
    const intake = (u, v, d = 0.017) =>
      face(-1, s * (0.282 + u * (0.63 - 0.116 * v) + 0.071 * v), 0.171 + 0.236 * v, d)
    shell(black, 24, 11, intake)
    for (let j = 0; j < 9; j++)
      tube(
        gun,
        span(8, (t) => intake(0.051 + 0.107 * j, t, 0.024)),
        0.005,
      )
    for (let i of [0, 1])
      tube(
        carbon,
        span(20, (t) => intake(i, t, 0.033)),
        0.018,
      )
    tube(
      carbon,
      span(20, (u) => intake(u, 0.996, 0.029)),
      0.015,
    )
    function lamp(u, v, r = 0) {
      let x = 0.464 + 0.381 * u + 0.011 * v
      return [s * x, 0.498 + 0.148 * u + 0.064 * v + r, -2.209 + 0.248 * u ** 2 + 0.031 * v - r]
    }
    shell(trim, 24, 6, (u, v) => lamp(u, v, 0.013))
    for (let j = 0; j < 2; j++)
      tube(
        white,
        span(24, (t) => lamp(0.038 + 0.93 * t, 0.21 + 0.51 * j, 0.019)),
        0.009,
      )
    tube(
      white,
      span(9, (t) => lamp(0.953, t, 0.018)),
      0.008,
    )
    for (let i = 0; i < 3; i++)
      tube(
        alloy,
        span(13, (t) => face(-1, s * (0.77 + 0.173 * t), 0.438 - i * 0.047, 0.034)),
        0.007,
      )
  }
  plates("CB  8VRS", [0, 0.345, -2.317], [0, 0.388, 2.214])
  box(brushed, 0, 0.549, -2.079, 0.067, 0.012, 0.067, 0.005).rotation.y = 0.785
  // The LED blades sweep out from either side of the centre exhaust.
  const tailPanel = (u, v, d = 0.016) => {
    let x = 2 * u - 1
    return face(1, x, 0.443 + v * 0.258 + 0.027 * x * x, d)
  }
  shell(carbon, 44, 7, tailPanel)
  tube(
    trim,
    span(35, (t) => tailPanel(t, 0.003, 0.026)),
    0.011,
  )
  for (let s of [-1, 1]) {
    const path = (t, v, d) => tailPanel(0.5 + s * 0.478 * t, 0.849 - 0.117 * t ** 3 + v, d)
    tube(
      black,
      span(23, (t) => path(0.36 + 0.64 * t, 0, 0.027)),
      0.044,
    )
    tube(
      led,
      span(23, (t) => path(0.36 + 0.64 * t, 0.031, 0.067)),
      0.011,
    )
    tube(
      ruby,
      span(23, (t) => path(0.36 + 0.64 * t, -0.072, 0.066)),
      0.006,
    )
    for (let j = 0; j < 4; j++) {
      let u = 0.657 + j * 0.081
      tube(
        m.stop,
        span(7, (t) => path(u + 0.039 * t, -0.463 + 0.341 * t, 0.054)),
        0.021,
      )
      tube(
        led,
        span(7, (t) => path(u + 0.039 * t, -0.463 + 0.341 * t, 0.076)),
        0.006,
      )
    }
    tube(
      reverse,
      span(11, (t) => path(0.651 + 0.23 * t, -0.652, 0.041)),
      0.009,
    )
    for (let j = 0; j < 6; j++)
      tube(
        black,
        span(6, (t) => face(1, s * (0.399 + 0.447 * t), 0.238 + 0.029 * j, 0.036)),
        0.009,
      )
  }
  box(trim, 0, 0.653, 2.212, 0.642, 0.186, 0.056, 0.043)
  pipes(0.073, 0.658, 2.271, 0.06625)
  sign("B R D A      R S", 0, 0.514, 2.227, 0.366, 0.059, "#dfdfdf", "#10151a")
  for (let j = -4; j <= 4; j++) {
    let x = j * 0.183
    let f = box(carbon, x, 0.154, 2.187 - 0.13 * x * x, 0.024, 0.153, 0.247, 0.009)
    f.rotation.x = -0.174
    f.rotation.y = x * 0.292
  }
  // Airfoil with twin swan-neck mounts, curved endplates and a fine exit edge.
  for (let s of [-1, 1]) {
    box(carbon, 0.429 * s, 0.903, 1.875, 0.103, 0.057, 0.342, 0.022)
    for (let q of [-1, 1])
      tube(
        gun,
        [
          [0.429 * s + 0.024 * q, 0.903, 1.904],
          [0.442 * s + 0.024 * q, 1.063, 1.828],
          [0.442 * s + 0.024 * q, 1.183, 1.957],
          [0.444 * s + 0.024 * q, 1.167, 2.051],
        ],
        0.017,
      )
    box(trim, s * 0.994, 1.124, 2.057, 0.022, 0.139, 0.328, 0.011).rotation.x = -0.136
    box(brushed, s * 0.996, 1.145, 2.218, 0.012, 0.014, 0.023)
    box(red, s * 0.993, 1.089, 2.228, 0.012, 0.035, 0.021)
  }
  for (let q of [-1, 1])
    shell(carbon, 39, 9, (u, v) => {
      let x = u * 2 - 1
      return [
        x * 0.986,
        1.119 + 0.042 * v - 0.042 * x * x + q * (0.005 + 0.019 * Math.sin(v * Math.PI)),
        1.921 + 0.247 * v,
      ]
    })
  tube(
    trim,
    span(28, (u) => [1.978 * (u - 0.5), 1.158 - 0.041 * (u * 2 - 1) ** 2, 2.169]),
    0.009,
  )
}
