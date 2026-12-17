import { TAU, lerp, clamp } from "./util.js"
import { group, batch, tools, profile, span, blend } from "./coach.js"
import { trimKit, windscreen } from "./vehicleTrim.js"

// A five-bolt headlock and staggered shoulder blocks. The tailgate carries
// an actual fifth wheel with a separate carrier, retaining nut and cover.
function offroadTire(parent, m, s, spare = false) {
  const { tube, disc, box, shell, ring } = tools(parent)
  const hoop = profile([
    [0, -0.116, 0.201],
    [0.09, -0.139, 0.234],
    [0.23, -0.147, 0.337],
    [0.34, -0.13, 0.401],
    [0.45, -0.08, 0.424],
    [0.5, 0, 0.427],
    [0.55, 0.08, 0.424],
    [0.66, 0.13, 0.401],
    [0.77, 0.147, 0.337],
    [0.91, 0.139, 0.234],
    [1, 0.116, 0.201],
  ])
  const polar = (x, r, t) => [s * x, r * Math.cos(t), r * Math.sin(t)]
  shell(m.rubber, 54, 23, (u, v) => {
    let [x, r] = hoop(v)
    return polar(x, r, u * TAU)
  })
  for (let k = 0; k < 36; k++)
    for (let q of [-1, 1]) {
      let t = ((k + (q === 1 ? 0.411 : 0)) * TAU) / 36
      let row = box(m.rubber, ...polar(q * 0.097, 0.416, t), 0.094, 0.04, 0.055)
      row.rotation.order = "XYZ"
      row.rotation.x = t
      row.rotation.z = -s * q * 0.171
      row.rotation.y = q * s * 0.14
      let tread = box(m.rubber, ...polar(q * 0.032, 0.426, t - 0.027), 0.079, 0.024, 0.044)
      tread.rotation.x = t - 0.027
      tread.rotation.y = -q * s * 0.321
      const lug = box(m.rubber, ...polar(q * 0.136, 0.358, t + 0.012), 0.026, 0.082, 0.046)
      lug.rotation.x = t + 0.012
      lug.rotation.z = q * s * 0.097
    }
  disc(m.black, 0, 0, 0, 0.219, 0.224, parent, "x", 40)
  disc(m.alloy, s * 0.074, 0, 0, 0.185, 0.021, parent, "x", 36)
  disc(m.seal, s * 0.099, 0, 0, 0.173, 0.026, parent, "x", 36)
  for (let [r, x, b, k] of [
    [0.217, 0.129, 0.012, m.brushed],
    [0.227, 0.133, 0.008, m.trim],
    [0.201, 0.13, 0.017, m.trim],
    [0.247, 0.141, 0.004, m.seal],
    [0.309, 0.145, 0.004, m.seal],
    [0.334, 0.147, 0.005, m.trim],
  ])
    ring(k, x * s, 0, 0, r, b, parent, "x", 40, 5)
  for (let i = 0; i < 20; i++) {
    let t = (i * TAU) / 20
    disc(m.brushed, ...polar(0.146, 0.2, t), 0.006, 0.009, parent, "x", 6)
    if (i % 2 !== 0) continue
    const spoke = box(m.trim, ...polar(0.132, 0.137, t), 0.041, 0.149, 0.049, 0.008)
    spoke.rotation.x = t
    box(m.alloy, ...polar(0.154, 0.151, t), 0.004, 0.064, 0.033).rotation.x = t
  }
  disc(m.trim, s * 0.147, 0, 0, 0.092, 0.057, parent, "x", 24)
  disc(m.alloy, s * 0.178, 0, 0, 0.045, 0.009, parent, "x", 20)
  disc(m.black, s * 0.184, 0, 0, 0.029, 0.007, parent, "x", 26)
  for (let i = 0; i < 5; i++)
    disc(m.brushed, ...polar(0.176, 0.066, (i * TAU) / 5), 0.011, 0.023, parent, "x", 6)
  if (spare) {
    box(m.seal, 0.19, 0, 0, 0.034, 0.223, 0.223, 0.011).rotation.x = 0.784
    box(m.brushed, 0.211, 0, 0, 0.011, 0.088, 0.088).rotation.x = 0.784
    box(m.seal, 0.22, 0, 0, 0.011, 0.064, 0.064).rotation.x = 0.784
  }
  batch(parent, false)
  for (let o of parent.children) o.castShadow = o.material === m.rubber
}
export function trailWheels(root, m) {
  let wheels = []
  for (let s of [-1, 1])
    for (let z of [-1.405, 1.405]) {
      const wheel = group(root, s * 0.857, 0.439, z),
        rot = group(wheel)
      offroadTire(rot, m, s)
      wheels.push({ wheel, rot, z, s })
    }
  return wheels
}
export function trailBody(body, glazing, m) {
  const { paint, carbon, seal, trim, alloy, brushed, black, sideGlass, white, led, red, reverse, lamp } = m
  const { box, disc, ring, tube, shell, ellipsoid } = tools(body)
  const { sign, plates, pipes, mirror } = trimKit(body, m)
  const pane = windscreen(body, glazing, m, true)
  const orange = m.sky(0xfa6b17, 0.23, 0.31, 0.89)
  const gold = m.lit(0xff9a22, 0.89)
  const steel = m.sky(0x454e52, 0.67, 0.311, 0.72)
  const stripes = m.sky(0x283335, 0.31, 0.467, 0.69)
  // Ladder rails, two live axle casings and protective skid plates.
  box(black, 0, 0.102, 0, 1.481, 0.167, 4.105, 0.053)
  for (let s of [-1, 1]) {
    const z = s * 1.405
    disc(trim, 0, 0.077, z, 0.073, 1.598, body, "x", 16)
    ellipsoid(trim, s * 0.12, 0.063, z, 0.212, 0.149, 0.16)
    box(trim, s * 0.52, 0.012, 0, 0.12, 0.143, 3.951, 0.028)
    for (let q of [-1, 1]) {
      disc(alloy, s * 0.649, 0.272, q * 1.405, 0.047, 0.327, body, "y", 12)
      tube(
        orange,
        span(60, (t) => [
          s * 0.649 + 0.083 * Math.sin(t * TAU * 5),
          0.107 + 0.297 * t,
          q * 1.405 + 0.083 * Math.cos(t * TAU * 5),
        ]),
        0.012,
        body,
        5,
        60,
      )
    }
  }
  const z0 = -2.116,
    z1 = 2.027
  // Wheel wells are cut into the body contour, including a dark recessed
  // liner and a flared outer moulding bolted along each arch.
  const waist = profile([
    [z0, 0.855, 0.769],
    [-2.023, 0.918, 0.811],
    [-1.765, 0.947, 0.841],
    [-1.146, 0.936, 0.864],
    [-0.733, 0.927, 0.868],
    [1.67, 0.931, 0.881],
    [1.957, 0.915, 0.874],
    [z1, 0.841, 0.842],
  ])
  let zs = [z0, z1, ...span(41, (t) => lerp(z0, z1, t))]
  for (let a of [-1.405, 1.405])
    zs.push(a - 0.4931, a + 0.4931, ...span(28, (t) => a + 0.493 * Math.cos(t * Math.PI)))
  zs.sort((a, b) => a - b)
  const low = (z) => {
    let dx = Math.abs(Math.abs(z) - 1.405)
    return Math.abs(dx) < 0.493 ? 0.077 + Math.sqrt(0.493 ** 2 - dx ** 2) : 0.072
  }
  function side(s, z, y) {
    let [w, h] = waist(z)
    return [
      s * (w - 0.027 * clamp((0.36 - y) * 4, 0, 1) - 0.012 * Math.cos(clamp((h - y) * 15, 0, Math.PI))),
      y,
      z,
    ]
  }
  for (let s of [-1, 1]) {
    shell(
      paint,
      13,
      zs.length - 1,
      (u, v) => {
        let z = zs[Math.round(v * (zs.length - 1))]
        return side(s, z, lerp(waist(z)[1], low(z), u ** 1.25))
      },
      body,
      s === 1,
    )
    for (let a of [-1.405, 1.405]) {
      disc(black, s * 0.679, 0.135, a, 0.431, 0.036, body, "x", 44)
      function lip(r, t, dx = 0) {
        let z = a + Math.cos(Math.PI * t) * r,
          y = 0.077 + Math.sin(Math.PI * t) * r
        return [side(s, z, y)[0] + s * dx, y, z]
      }
      shell(black, 1, 39, (u, v) => lip(0.496, v, -0.299 * u))
      shell(trim, 8, 39, (u, v) => lip(0.481 + 0.105 * u, v, 0.022 + 0.071 * clamp((1 - u) * 2, 0, 1)))
      shell(seal, 1, 39, (u, v) => lip(0.481, v, 0.095 - 0.12 * u))
      shell(trim, 1, 39, (u, v) => lip(0.586, v, 0.022 - 0.061 * u))
      tube(
        steel,
        span(38, (t) => lip(0.568, t, 0.048)),
        0.007,
        body,
        5,
        38,
      )
      for (let j = 0; j <= 8; j++)
        disc(alloy, ...lip(0.526, 0.046 + (0.908 * j) / 8, 0.096), 0.01, 0.013, body, "x", 6)
      box(seal, s * 0.867, 0.028, a + 0.507, 0.239, 0.278, 0.043, 0.012).rotation.x = -0.063
    }
    box(trim, s * 0.919, 0.149, 0.001, 0.114, 0.19, 1.773, 0.027)
    box(steel, s * 0.947, 0.057, 0.003, 0.198, 0.051, 1.887, 0.024)
    tube(
      brushed,
      [
        [s * 0.828, 0.023, -0.853],
        [s * 1.012, 0.011, -0.624],
        [s * 1.012, 0.011, 0.636],
        [s * 0.824, 0.023, 0.852],
      ],
      0.027,
      body,
      10,
      17,
    )
    for (let j = 0; j < 20; j++) box(seal, s * 0.997, 0.092, -0.741 + 0.078 * j, 0.083, 0.012, 0.022)
    for (let z of [-0.856, 0.249, 0.868]) {
      const seam = span(19, (t) => {
        let [x, y, z0] = side(s, z, 0.216 + 0.64 * t)
        return [x + s * 0.004, y, z0]
      })
      tube(black, seam, 0.005)
      if (z > 0) {
        box(black, s * 0.947, 0.759, z - 0.14, 0.031, 0.051, 0.172, 0.022)
        box(brushed, s * 0.97, 0.762, z - 0.14, 0.028, 0.024, 0.154, 0.008)
      }
    }
    for (let z of [-0.832, 0.281])
      for (let y of [0.413, 0.695]) {
        box(trim, s * 0.953, y, z, 0.035, 0.057, 0.084, 0.013)
        disc(steel, s * 0.978, y, z, 0.013, 0.067, body, "y", 11)
      }
    for (let j = 0; j < 3; j++)
      box(trim, s * 0.949, 0.701, -1.301 + j * 0.091, 0.025, 0.089, 0.056, 0.008).rotation.x = 0.181
    let line = span(56, (t) => {
      let z = lerp(z0 + 0.117, z1 - 0.081, t)
      let a = side(s, z, waist(z)[1] - 0.065)
      a[0] += s * 0.005
      return a
    })
    tube(stripes, line, 0.012, body, 6, 56)
    // Window band with separate door frames, B and C pillars, and rear quarter glass.
    const band = (z, t) => [s * lerp(0.882, 0.787, t), lerp(0.862, 1.381, t), z]
    for (let [l, r, mat] of [
      [-0.992, 0.164, sideGlass],
      [0.164, 0.266, seal],
      [0.266, 0.954, sideGlass],
      [0.954, 1.054, paint],
      [1.054, 1.827, sideGlass],
      [1.827, 1.955, paint],
    ]) {
      const glass = mat === sideGlass
      shell(
        mat,
        6,
        3,
        (u, v) => {
          let a = band(lerp(l, r, u), v)
          if (l < 0) a = blend(pane(s > 0 ? 1 : 0, v), band(r, v), u)
          a[0] += s * (glass ? 0 : 0.012)
          return a
        },
        glass ? glazing : body,
        s < 0,
      )
      for (let edge of [0, 1]) {
        let x = [l, r][edge]
        if (x < -0.923) continue
        tube(seal, [band(x, 0), band(x, 1)], 0.014)
      }
    }
    const top = (t, u) => {
      let z = lerp(-1.021, 1.983, t),
        y = waist(z)[1]
      return blend(side(s, z, y), [s * 0.884, 0.863, z], u)
    }
    shell(paint, 30, 1, top)
    tube(
      seal,
      [
        [s * 0.819, 0.841, -1.015],
        [s * 0.89, 0.862, -0.681],
        [s * 0.889, 0.863, 1.874],
        [s * 0.847, 0.865, 1.963],
      ],
      0.017,
    )
    tube(
      trim,
      [
        [s * 0.775, 1.369, -0.229],
        [s * 0.79, 1.375, 0.53],
        [s * 0.79, 1.373, 1.897],
      ],
      0.021,
    )
    box(paint, s * 0.818, 1.119, 1.913, 0.149, 0.552, 0.152, 0.036).rotation.z = s * 0.121
    mirror(s, true)
  }
  // Bonnet centre with two ridges. Join the curved lower windscreen exactly.
  const bonnet = (u, v) => {
    let a = pane(u, 0),
      x = 2 * u - 1
    let z = lerp(z0, a[2], v)
    return [
      x * lerp(0.845, 0.805, v),
      lerp(0.771, 0.847, v) +
        0.031 * Math.sin(Math.PI * v) -
        x * x * 0.016 +
        0.013 * Math.exp(-((Math.abs(x) - 0.694) ** 2) * 460),
      z,
    ]
  }
  shell(paint, 44, 22, bonnet, body, true)
  for (let s of [-1, 1]) {
    shell(paint, 20, 4, (u, v) => {
      let e = bonnet(s > 0 ? 1 : 0, u)
      return blend(e, side(s, e[2], waist(e[2])[1]), v)
    })
    tube(
      seal,
      span(22, (t) => bonnet(0.5 + s * 0.449, t)),
      0.005,
    )
    box(trim, 0.619 * s, 0.857, -1.299, 0.133, 0.022, 0.209, 0.016).rotation.x = -0.052
    for (let j = 0; j < 5; j++) box(steel, 0.619 * s, 0.871, -1.369 + j * 0.035, 0.107, 0.008, 0.013)
  }
  // Two-tone floating roof. A luggage tray has a true slatted floor and rails.
  box(trim, 0, 1.397, 0.853, 1.675, 0.127, 2.284, 0.049, body, 3)
  box(seal, 0, 1.332, 0.87, 1.589, 0.033, 2.139, 0.016)
  for (let q of [-1, 1]) {
    for (let z of [0.11, 1.533]) {
      box(steel, q * 0.669, 1.496, z, 0.081, 0.116, 0.12, 0.017)
      if (q === 1) box(trim, 0, 1.537, z, 1.619, 0.041, 0.087, 0.013)
    }
    for (let y of [1.579, 1.674])
      tube(
        trim,
        [
          [0.549 * q, y, -0.149],
          [0.752 * q, y, -0.116],
          [0.773 * q, y, 0.151],
          [0.773 * q, y, 1.628],
          [0.744 * q, y, 1.838],
          [0.526 * q, y, 1.873],
        ],
        0.022,
        body,
        7,
        31,
      )
    for (let j = 0; j < 5; j++) box(trim, 0.771 * q, 1.627, 0.093 + 0.395 * j, 0.028, 0.097, 0.052, 0.006)
    for (let y of [1.58, 1.673]) box(trim, 0, y, 0.865 + 1.01 * q, 1.14, 0.033, 0.039, 0.013)
  }
  for (let j = 0; j < 10; j++) box(steel, 0, 1.571, -0.057 + j * 0.201, 1.522, 0.028, 0.083, 0.009)
  box(trim, 0, 1.61, -0.183, 1.384, 0.104, 0.083, 0.015)
  for (let j = 0; j < 20; j++) {
    box(alloy, -0.631 + 0.0664 * j, 1.609, -0.231, 0.059, 0.071, 0.016, 0.005)
    box(white, -0.631 + 0.0664 * j, 1.609, -0.242, 0.042, 0.044, 0.008, 0.003)
  }
  // Tailgate, glass, demister, spare wheel mount and chassis-mounted bumper.
  box(paint, 0, 0.5, 1.967, 1.74, 0.768, 0.144, 0.049)
  box(trim, 0, 1.106, 1.933, 1.644, 0.546, 0.116, 0.051)
  box(sideGlass, 0, 1.109, 1.992, 1.541, 0.429, 0.016, 0.008, glazing)
  for (let i = 0; i < 8; i++) box(steel, 0, 0.937 + i * 0.049, 2.001, 1.492, 0.002, 0.001)
  box(trim, 0, 1.352, 2.003, 1.367, 0.059, 0.081, 0.019)
  box(m.stop, 0, 1.353, 2.046, 0.504, 0.023, 0.009, 0.004)
  box(black, 0.082, 0.624, 2.063, 0.323, 0.41, 0.13, 0.023)
  const spare = group(body, 0.146, 0.801, 2.151)
  spare.rotation.y = -Math.PI * 0.5
  spare.scale.setScalar(0.944)
  offroadTire(spare, m, 1, true)
  box(trim, -0.507, 0.498, 2.059, 0.577, 0.568, 0.063, 0.029)
  box(paint, -0.507, 0.479, 2.074, 0.527, 0.472, 0.056, 0.022)
  box(trim, -0.532, 0.611, 2.121, 0.226, 0.041, 0.071, 0.017)
  sign("T R A I L", -0.51, 0.393, 2.104, 0.391, 0.078, "#f1f3eb", "#1b2529")
  box(trim, -0.558, 1.023, 2.018, 0.117, 0.037, 0.057, 0.011)
  tube(
    black,
    [
      [-0.55, 1.019, 2.055],
      [-0.424, 0.956, 2.051],
      [-0.292, 0.96, 2.047],
    ],
    0.0125,
  )
  box(seal, -0.405, 0.956, 2.047, 0.504, 0.013, 0.017)
  for (let s of [-1, 1]) {
    box(trim, s * 0.809, 0.557, 2.041, 0.176, 0.552, 0.106, 0.039)
    box(lamp, s * 0.809, 0.575, 2.099, 0.129, 0.481, 0.047, 0.018)
    for (let j of [0, 1, 2]) {
      let Y = 0.409 + j * 0.161
      box(j === 0 ? reverse : red, s * 0.809, Y, 2.115, 0.101, 0.117, 0.031, 0.009)
      if (j > 0) {
        for (let q of [-1, 1]) box(led, s * 0.809 + 0.043 * q, Y, 2.139, 0.015, 0.106, 0.015, 0.007)
        box(led, s * 0.809, Y + 0.047, 2.139, 0.096, 0.014, 0.014, 0.006)
        box(m.stop, s * 0.809, Y, 2.139, 0.047, 0.054, 0.013, 0.006)
      }
    }
    box(seal, s * 0.902, 0.561, 1.951, 0.048, 0.52, 0.171, 0.022)
    box(trim, s * 0.841, 0.217, 2.006, 0.274, 0.224, 0.319, 0.047)
    box(red, s * 0.787, 0.225, 2.172, 0.153, 0.031, 0.014, 0.004)
    box(paint, s * 0.899, 0.48, -2.011, 0.121, 0.579, 0.209, 0.046)
  }
  box(steel, 0, 0.192, 2.082, 1.699, 0.247, 0.211, 0.041)
  box(trim, 0, 0.11, 2.177, 1.062, 0.062, 0.105, 0.021)
  pipes(0.606, 0.039, 2.197, 0.057)
  // Round LED projectors, deep vertical radiator vanes, recovery shackles.
  box(paint, 0, 0.47, -2.071, 1.796, 0.626, 0.142, 0.054, body, 2)
  box(trim, 0, 0.599, -2.132, 1.696, 0.376, 0.12, 0.057, body, 2)
  box(black, 0, 0.581, -2.184, 0.947, 0.309, 0.031, 0.014)
  for (let i = -5; i <= 5; i++) box(steel, i * 0.079, 0.583, -2.202, 0.034, 0.287, 0.04, 0.011)
  for (let s of [-1, 1]) {
    let x = s * 0.651
    disc(seal, x, 0.628, -2.187, 0.162, 0.083, body, "z", 32)
    ring(alloy, x, 0.628, -2.228, 0.141, 0.012, body, "z")
    disc(m.mirror, x, 0.628, -2.231, 0.127, 0.016, body, "z", 32)
    ring(white, x, 0.628, -2.246, 0.112, 0.009, body, "z")
    disc(black, x, 0.628, -2.238, 0.084, 0.029, body, "z", 23)
    box(white, x, 0.626, -2.26, 0.162, 0.016, 0.016, 0.005)
    box(gold, x, 0.441, -2.212, 0.211, 0.029, 0.022, 0.007)
    box(trim, s * 0.811, 0.237, -2.072, 0.313, 0.208, 0.351, 0.059)
    disc(brushed, s * 0.792, 0.245, -2.248, 0.064, 0.031, body, "z", 21)
    disc(white, s * 0.792, 0.245, -2.269, 0.048, 0.014, body, "z", 18)
    box(black, s * 0.439, 0.119, -2.224, 0.134, 0.072, 0.089, 0.02)
    ring(orange, s * 0.439, 0.086, -2.275, 0.052, 0.013, body, "z", 16)
    box(black, s * 0.42, 0.131, 2.19, 0.095, 0.086, 0.057, 0.013)
    ring(orange, s * 0.42, 0.098, 2.228, 0.047, 0.013, body, "z", 16)
  }
  sign("B R D A", 0, 0.613, -2.223, 0.362, 0.069, "#e7ebdf", "#121618", true)
  box(steel, 0, 0.249, -2.127, 1.71, 0.239, 0.224, 0.068, body, 2)
  box(brushed, 0, 0.036, -2.078, 0.751, 0.092, 0.446, 0.016).rotation.x = -0.361
  for (let j = -3; j <= 3; j++)
    box(black, 0.082 * j, 0.077, -2.239, 0.049, 0.034, 0.096, 0.008).rotation.x = -0.361
  plates("CB  4X4TL", [0, 0.229, -2.266], [0, 0.218, 2.204])
}
