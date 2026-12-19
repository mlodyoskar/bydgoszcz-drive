import { iron, pale, zinc } from './gorzShopsFrame.js'
import {
  wall,
  pipe,
  exit,
  louvre,
  shutter,
  canopy,
  photovoltaic,
  condenser,
  flatRoof,
  parapet,
} from './gorzShopsMetal.js'
import { displayFront } from './gorzShopsInside.js'
import { cartBay,bayPart } from './gorzShopsCarts.js'
import { sign } from './gorzShopsBrand.js'
import { plaster, steel, red, bankomat, board, flag, ladder, eave } from './gorzShopsMarket.js'

function tent(f, setup) {
  // A white double-pitched shelter lies in the central row in the
  // orthophoto. Leave the forecourt by the delivery dock clear for vans.
  const x = 20.593,
    a = x - 2.67,
    e = x + 2.67,
    v = 12.888,
    V = 22.377
  cartBay(f, x, 18.673, 5, 11, red, setup)
  cartBay(f.turn(x, 16.498, 2), 0, 0, 5, 11, red, setup)
  for (let u of [a, e]) {
    // Keep only the real canopy supports rigid. Each glazed side bay
    // and its rails can shear away, leaving a gap between the columns.
    for(let j=0;j<=4;j++){
      const t=v+(V-v)*j/4
      if(setup)f.barrier(u,t,u,t,.061,'filar',2.129)
      if(!j)continue
      const start=t-(V-v)/4,first=f.g?.count
      if(!setup){
        f.bar(u,.672,start,u,.672,t,.03,zinc)
        f.bar(u,.228,start,u,.228,t,.029,steel)
        if(f.detail)f.side(u+(u===a?-.026:.026),.898,1.047,start+.053,t-.053,red)
      }
      const glass=!setup&&[f.p(u,.187,start+.045),f.p(u,.187,t-.045),f.p(u,1.912,t-.045),f.p(u,1.912,start+.045)]
      bayPart(f,first,u,start,u,t,.048,"fence","osłona wiaty",1.92,.68,glass)
    }
    if(setup)continue
    for (let j = 0; j <= 4; j++) {
      const z = v + ((V - v) * j) / 4
      f.pole(u, f.ground(u, z) - 0.13, z, 2.117, 0.05, tin, 6)
      if (f.detail) {
        f.bar(u, 2.057, z, x, 2.973, z, 0.055, tin)
        f.bar(u, 1.644, z, u + (x - u) * 0.298, 2.327, z, 0.037, tin, 4)
        if (u === a) f.bar(a, 2.021, z, e, 2.021, z, 0.036, zinc)
      }
    }
    f.bar(u, 2.057, v, u, 2.057, V, 0.054, tin, 6)
    f.g.quad(
      f.p(u, 2.102, v - 0.14),
      f.p(x, 3.015, v - 0.14),
      f.p(x, 3.015, V + 0.14),
      f.p(u, 2.102, V + 0.14),
      19,
      0xe6e5df,
    )
    f.side(u, 1.946, 2.119, v - 0.14, V + 0.14, 0xd3d0c8)
    if (f.detail) {
      for (let j = 1; j < 4; j++) {
        const z = v + ((V - v) * j) / 4
        f.g.quad(
          f.p(u, 2.114, z - 0.02),
          f.p(x, 3.026, z - 0.02),
          f.p(x, 3.026, z + 0.021),
          f.p(u, 2.114, z + 0.021),
          19,
          0xc0beba,
        )
      }
    }
  }
  if (setup) return
  for (let z of [v - 0.138, V + 0.138]) {
    f.relief(
      [
        [a, 2.027],
        [x, 3.015],
        [e, 2.027],
      ],
      z,
      z,
      pale,
    )
    const F = z < v ? f.turn(e, z, 2) : f.turn(a, z)
    F.flat(0.12, 5.22, 2.086, 2.169, 0.014, red)
    if (f.detail) F.word('WÓZKI', 2.67, 2.271, 0.028, 0.306, steel, 1.917)
  }
}
const tin = 0x9b9e9d
function roof(f) {
  // The smaller rear block and sunken strip by the tall front are not
  // on the main roof plane.
  const top = (u, v) => 5.084 + 0.005 * v
  flatRoof(f, -0.047, 36.591, -19.51, -0.04, top, 0xd8d8d1)
  parapet(f, -0.049, 36.64, -19.531, -0.187, top, 5.396)
  flatRoof(f, 36.6, 39.774, -19.509, -0.048, 3.89, 0x8b908f)
  flatRoof(f, 39.71, 42.508, -19.552, -0.071, 5.616, 0x959694)
  f.side(39.73, 3.838, 5.618, -19.457, -0.013, steel)
  f.side(36.56, 3.838, 5.132, -19.462, -0.013, 0xb3b4ac)
  f.flat(36.521, 39.774, 3.814, 5.314, -0.169, tin)
  flatRoof(f, -6.588, 7.458, -25.542, -6.847, 3.522, 0xc3c3bd)
  flatRoof(f, 7.389, 38.094, -24.037, -19.51, 3.533, 0xbbbbb3)
  f.side(-0.045, 3.443, 5.198, -19.49, -6.792, plaster)
  const back = f.turn(42.554, -19.521, 2)
  back.fill(0, 2.916, 3.55, 5.73, steel)
  back.fill(2.839, 6.019, 3.496, 3.92, tin)
  back.fill(5.961, 42.607, 3.486, 5.369, plaster)
  // Four groups and two short infill rows arranged around the ventilation bank.
  photovoltaic(f, 1.472, -9.376, 14, 4, top, 1.112, 1.812, 0.134)
  photovoltaic(f, 18.325, -9.379, 16, 4, top, 1.099, 1.816, 0.141)
  photovoltaic(f, 20.129, -17.438, 14, 4, top, 1.121, 1.81, 0.139)
  photovoltaic(f, 18.268, -13.728, 2, 2, top, 1.12, 1.806, 0.136)
  photovoltaic(f, 12.667, -11.843, 4, 1, top, 1.109, 1.806, 0.134)
  photovoltaic(f, 15.076, -13.692, 2, 1, top, 1.11, 1.81, 0.136)
  for (let x of [-2.445, 1.777, 5.068, 20.642, 24.298, 28.093]) condenser(f, x, -22.961, 3.474, 1.681, 1.055, 1.309)
  for (let x of [3.451, 7.037, 10.261]) condenser(f, x, -15.674, 4.981, 1.425, 0.541, 1.512)
}
function dock(f) {
  const left = f.turn(-6.555, -25.544, 1)
  const rear = f.turn(38.121, -24.015, 2)
  const gable = f.turn(-0.015, -6.835, 1)
  wall(gable, 0, 6.866, 5.385, plaster)
  wall(f.turn(-6.589, -6.84), 0, 6.626, 3.62, plaster)
  wall(left, -0.01, 18.732, 3.617, 0xc0c0b9, true)
  wall(f.turn(7.465, -25.541, 2), 0, 14.078, 3.632, 0xcdcbc4, true)
  wall(f.turn(7.455, -24.028, -1), 0, 1.525, 3.648, plaster)
  wall(rear, 0.011, 30.683, 3.632, 0xcacbc3)
  wall(f.turn(38.119, -19.504, -1), 0, 4.531, 3.625, 0xbbbab4)
  wall(f.turn(42.53, -19.517, 2), 0, 4.444, 3.623, steel, true)
  shutter(f, -3.338, 3.495, 3.029, -6.814)
  exit(left, 6.817)
  exit(rear, 8.514)
  for (let u of [1.681, 17.432]) pipe(left, u, 0, 3.589)
  for (let u of [2.068, 15.263, 28.414]) pipe(rear, u, 0, 3.58)
  if (f.detail) {
    for (let x of [12.014, 15.02]) louvre(left, x, 1.048, 2.459, 1.162)
    for (let x of [1.516, 4.033, 16.873]) louvre(rear, x, 0.817, 2.086, 1.23)
    ladder(rear, 11.233, 0.931, 3.645)
    pipe(gable, 4.684, -0.09, 5.323)
  }
}
export function zwirki(f, setup) {
  tent(f, setup)
  cartBay(f, 1.723, 1.238, 2, 10, red, setup, true)
  if (setup) return
  roof(f)
  dock(f)
  wall(f, -0.038, 25.675, 5.41, plaster)
  for (let u of [0.473, 13.067, 24.491]) pipe(f, u, 0, 5.291)
  exit(f, 8.561)
  for (let i = 0; i < 3; i++) board(f, 15.854 + i * 3.301, 1.278, 0.012, 2.965, i)
  displayFront(f, 25.665, 39.761, 0.016, 3.423, -0.052, 'grocery', 37.699, { width: 3.34, pitch: 1.817 })
  f.fill(39.732, 42.577, -1.416, 3.66, steel)
  bankomat(f, 40.641, 0.014)
  eave(f, 25.634, 39.751, 3.417, 5.398, 0.064, 0x5c6363)
  eave(f, 39.669, 42.587, 3.604, 5.662, 0.046, steel)
  canopy(f, 33.348, 42.947, 3.49, -0.006, 1.619, 0.369, steel, 4)
  sign(f, 'market', 35.534, 3.907, 0.188, 1.479, true)
  const end = f.turn(42.554, 0.024, -1)
  wall(end, 0, 19.561, 5.674, 0x616664, true)
  eave(end, 0.061, 19.616, 3.701, 5.748, 0.068, 0x595e5d)
  sign(end, 'market', 7.586, 3.857, 0.165, 1.721, true)
  flag(f, 41.861, 2.306, 0.011, '11C')
  exit(end, 16.427)
  pipe(end, 18.822, -0.011, 5.59)
  if (f.detail) {
    for (let j = 0; j < 3; j++) board(end, 3.517 + j * 4.141, 1.183, 0.12, 3.276, [1, 0, 2][j])
    louvre(end, 13.698, 1.12, 1.149, 0.86)
    end.pole(0.311, -0.094, 0.171, 5.557, 0.104, iron, 7)
  }
}
