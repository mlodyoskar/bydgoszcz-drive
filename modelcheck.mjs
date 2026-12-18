import assert from "node:assert/strict"
import { chassis } from "./physics.js"
const pad = () => ({ x: 0, z: 0, a: 0 })
function testTrack(options = {}) {
  let c = {
    houses: options.houses || [],
    solid: options.walls || [],
    cars: options.cars || [],
    trees: options.trees || [],
    water: [],
  }
  let d = {
    wet: options.wet || 0,
    at: () => c,
    cover: (x, z, X, Z, fn) => fn(c),
    height: (x, z) => -z * (options.grade || 0),
    surface: (x, z) => ({ y: -z * (options.grade || 0), kind: options.surface || 0 }),
  }
  let p = pad(),
    drifts = [],
    impacts = []
  let h = chassis(d, p, options.flow, {
    impact: (q) => impacts.push(q),
    endDrift: (chain, crash) => drifts.push({ ...chain, crash }),
  })
  function drive(sec, keys, rate = 60) {
    for (let i = 0; i < Math.round(sec * rate); i++) {
      h.update(1 / rate, {
        forward: keys.includes("w"),
        back: keys.includes("s"),
        turn: keys.includes("d") ? 1 : keys.includes("a") ? -1 : 0,
        hand: keys.includes(" "),
        nitro: keys.includes("n"),
      })
      if (!Number.isFinite(p.x + p.z + p.v + p.a + p.y)) throw Error("Nonfinite state")
    }
  }
  return { drive, p, drifts, impacts, h }
}
import { models, transmission } from "./models.js"
function metric(id, surface, hz) {
  const { drive, p } = testTrack({ surface })
  p.vehicle = id
  p.z = 7500 // Leave enough flat road for one minute at full RS boost.
  drive(4, "w", hz)
  const four = p.v
  drive(48, "w", hz)
  const top = p.v
  drive(4, "wn", hz)
  const boost = p.v
  for (let second = 4; second < 60; second++) {
    // The test strip is shorter than a full KX minute at maximum boost.
    if(p.z < -9000) p.z = 7500
    drive(1, "n", hz)
    assert(p.injecting && p.boost > .999 && p.nitro === 1 && p.v >= boost - .01)
  }
  drive(.1, "", hz)
  assert(!p.injecting)
  drive(.1, "n", hz)
  assert(p.injecting && p.nitro === 1)
  assert(Number.isFinite(transmission(p, p.v)) && p.gear > 0)
  return [four, top, boost]
}
for (const hz of [30, 60, 120, 144]) {
  const [gt, trail, rs, kx] = models.map((spec) => metric(spec.id, 0, hz))
  assert(kx[1] > rs[2] && kx[2] > kx[1])
  console.log("KX cruise / nitro", kx.slice(1).map(n=>(3.6*n).toFixed(2)))
  const [slow, quick] = [0, 1].map((id) => metric(id, 3, hz))
  for (let i = 0; i < 3; i++) assert(Math.abs(rs[i] - 2 * gt[i]) < 0.000001)
  assert(quick[0] > 2.5 * slow[0] && quick[1] > 4 * slow[1] && quick[1] > 36)
  console.log(
    hz,
    "Hz • GT / RS paved • GT / Trail grass",
    [gt, rs, slow, quick].map((values) => values.map((v) => +(v * 3.6).toFixed(2))),
  )
}
for (const spec of models) {
  for (let surface = 0; surface <= 5; surface++) {
    const { drive, p, h, drifts } = testTrack({ surface })
    p.vehicle = spec.id
    drive(3, "wn")
    drive(0.7, "wd ")
    drive(2, "w")
    assert(Math.abs(p.slip) < 0.19)
    if (surface === 0) assert(drifts.length === 1)
    h.reset()
    assert(p.vehicle === spec.id && p.damage === 0 && p.v === 0 && p.nitro === 1)
    drive(1.7, "s")
    assert(p.v < -0.2)
    drive(4, "wn")
    assert(p.v > 0)
  }
  for (const wall of [
    { x: 0, z: -25, X: 19, Z: -25, r: 0.009, kind: "barrier" },
    { x: 0, z: -25, r: 0.072, kind: "pole" },
    { x: -11, z: -25, X: 11, Z: -25, r: 0, kind: "building" },
  ]) {
    const { p, drive, impacts } = testTrack({ walls: [wall] })
    p.vehicle = spec.id
    p.vz = -spec.max
    drive(0.4, "wn", 20)
    assert(p.z > -23 && impacts.length && p.damage > 0.56 && !p.injecting)
    console.log(spec.name, wall.kind, Math.round(impacts[0].speed * 3.6), "km/h")
  }
}
