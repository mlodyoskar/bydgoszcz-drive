import * as T from "three"
import { TAU, lerp, canvas } from "./util.js"
import { span, tools } from "./coach.js"

// Badges, plate holders and paired exhausts on both new bodies. Front is -Z.
export function trimKit(body, m) {
  const { disc, ring, box, mesh, tube } = tools(body)
  function sign(text, x, y, z, w, h, fg, bg, front = false) {
    const map = canvas(768, 144, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, 768, 144)
      c.font = "900 italic 113px Arial"
      c.textAlign = "center"
      c.textBaseline = "middle"
      c.fillStyle = fg
      c.fillText(text, 384, 79, 728)
    })
    let ink = m.mat(0xffffff, 0.131, 0.396, { map })
    mesh(ink, new T.PlaneGeometry(w, h), x, y, z).rotation.y = front ? Math.PI : 0
  }
  const plateMap = canvas(1024, 215, (c) => {
    c.fillStyle = "#f1f3eb"
    c.fillRect(0, 0, 1024, 215)
    c.fillStyle = "#173a87"
    c.fillRect(0, 0, 95, 215)
    c.fillStyle = "#ffdd3d"
    for (let j = 0; j < 12; j++) {
      let a = (j * TAU) / 12
      c.beginPath()
      c.arc(47 + 28 * Math.cos(a), 57 + 28 * Math.sin(a), 3.7, 0, TAU)
      c.fill()
    }
    c.textAlign = "center"
    c.fillStyle = "#fff"
    c.font = "bold 44px Arial"
    c.fillText("PL", 48, 177)
  })
  function plates(text, ...p) {
    const c = plateMap.image.getContext("2d")
    c.fillStyle = "#171b22"
    c.font = "bold 175px Arial"
    c.textAlign = "center"
    c.fillText(text, 552, 173, 854)
    c.fillStyle = "#555"
    c.fillRect(358, 88, 21, 39)
    const plate = m.mat(0xfafafa, 0.083, 0.46, { map: plateMap, emissiveMap: plateMap, emissive: 0x272727 })
    for (let [x, y, z] of p) {
      const s = Math.sign(z)
      box(m.seal, x, y, z - s * 0.022, 0.552, 0.134, 0.043, 0.009)
      mesh(plate, new T.PlaneGeometry(0.526, 0.112), x, y, z + s * 0.001).rotation.y = s < 0 ? Math.PI : 0
      for (let q of [-1, 1]) {
        box(m.black, x + q * 0.196, y + 0.068, z, 0.077, 0.014, 0.028, 0.005)
        box(m.brushed, x + q * 0.196, y + 0.063, z + 0.014 * s, 0.032, 0.006, 0.004)
      }
    }
  }
  function pipes(x, y, z, r) {
    for (let s of [-1, 1])
      for (let i = 0; i < 2; i++) {
        const X = s * (x + i * r * 2.174)
        disc(m.brushed, X, y, z - 0.084, r, 0.159, body, "z", 24, true)
        ring(m.silver, X, y, z - 0.004, r - 0.003, 0.0056, body, "z", 24)
        disc(m.black, X, y, z - 0.028, r - 0.006, 0.032, body, "z", 24)
        ring(m.trim, X, y, z - 0.006, r - 0.011, 0.0046, body, "z", 24)
      }
  }
  function mirror(s, trail, parent = body) {
    const { tube, box } = tools(parent)
    tube(
      m.trim,
      [
        [s * 0.806, 0.907, -0.768],
        [s * 0.897, 0.927, -0.739],
        [s * 0.993, 0.986, -0.711],
      ],
      0.024,
    )
    const h = trail ? 0.171 : 0.119
    box(m.trim, s * 1.014, 0.996, -0.715, 0.243, h, 0.131, 0.05, parent, 3)
    box(trail ? m.trim : m.paint, s * 1.014, 1.027, -0.736, 0.252, h * 0.73, 0.123, 0.049, parent, 2)
    box(m.mirror, s * 1.012, 0.998, -0.645, 0.21, h * 0.769, 0.022, 0.011, parent, 2)
    tube(
      m.alloy,
      [
        [s * 1.141, 1.006, -0.73],
        [s * 1.131, 1.002, -0.78],
        [s * 0.999, 1.001, -0.8],
      ],
      0.006,
    )
  }
  return { plates, sign, pipes, mirror }
}

// The two windshields share the cockpit and wiper sweep. Explicitly connect
// the edge nodes to the outer A-pillars, the glass and the side windows.
export function windscreen(body, glazing, m, trail) {
  const { shell, tube } = tools(body)
  const roof = trail ? 1.39 : 1.324,
    edge = trail ? 0.777 : 0.683
  function pane(u, v) {
    let x = 2 * u - 1,
      w = lerp(0.804, edge, v)
    return [
      w * x,
      0.847 + v * (roof - 0.847) + 0.011 * Math.sin(Math.PI * v) - x * x * (0.017 + 0.022 * v),
      -1.159 + 0.897 * v + 0.137 * x * x * (1 - 0.79 * v),
    ]
  }
  shell(m.glass, 26, 16, pane, glazing, true)
  for (let v of [0, 1])
    tube(
      m.seal,
      span(28, (u) => pane(u, v)),
      0.012,
      body,
      6,
      28,
    )
  for (let s of [-1, 1]) {
    let p = span(14, (v) => pane(s > 0 ? 1 : 0, v))
    tube(m.seal, p, 0.028, body, 7, 17)
    tube(
      m.paint,
      p.map(([x, y, z]) => [x + s * 0.031, y + 0.003, z]),
      0.034,
      body,
      9,
      17,
    )
  }
  return pane
}
