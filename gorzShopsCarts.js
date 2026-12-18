import {recordPart} from './fittings.js'
import {fixtureGlass} from './fixtureGlass.js'
import { iron, zinc, pale } from './gorzShopsFrame.js'
import { canopy } from './gorzShopsMetal.js'

// The same survey runs before terrain generation and again at either
// level of detail. Use the actual occupied span, never a full bay polygon.
export function bayPart(f,first,u,v,U,V,r,fragile,kind,height,resistance,glass){
  const [x,,z]=f.p(u,0,v),[X,,Z]=f.p(U,0,V)
  if(!f.g){
    f.d.obstacle({x,z,X,Z,r,kind,height,fragile,resistance})
    return
  }
  const cx=(x+X)*.5,cz=(z+Z)*.5
  recordPart(f.g,first,cx,cz,fragile,null,f.d.ground(cx,cz))
  if(glass&&f.detail)fixtureGlass(f.g,cx,cz,fragile,[glass])
}
function cartsInLine(f, x, v, n, color) {
  const h = f.ground(x, v)
  if (!f.detail) {
    f.box(x - 0.258, x + 0.258, h + 0.315, h + 0.857, v - 0.834, v + 0.262 * n, zinc, pale)
    return
  }
  const wheel = 0x323234
  for (let i = 0; i < n; i++) {
    const z = v + i * 0.248,
      y = f.ground(x, z)
    const frame = 0x929996
    // Only the first basket is fully exposed when the trolleys nest.
    const s = i === 0 ? 0.81 : 0.251
    for (let j of [-1, 1]) {
      let a = x + j * 0.27,
        e = x + j * (i === 0 ? 0.196 : 0.246)
      f.bar(a, y + 0.398, z, e, y + 0.437, z - s, 0.016, frame, 4)
      f.bar(a, y + 0.803, z, e, y + (i === 0 ? 0.724 : 0.781), z - s, 0.018, zinc, 4)
      f.bar(a, y + 0.396, z, a, y + 0.804, z, 0.015, pale, 4)
      f.bar(a, y + 0.103, z - 0.088, a, y + 0.403, z, 0.019, frame, 4)
      f.bar(a, y + 0.408, z - 0.047, a, y + 0.972, z + 0.114, 0.016, frame, 4)
      f.bar(a, y + 0.177, z - 0.05, e, y + 0.161, z - s, 0.019, zinc, 4)
      f.bar(a - 0.024, y + 0.084, z - 0.073, a + 0.025, y + 0.084, z - 0.073, 0.067, wheel, 6)
      if (!i) {
        f.bar(e - 0.025, y + 0.083, z - s, e + 0.026, y + 0.083, z - s, 0.069, wheel, 6)
        f.bar(e, y + 0.428, z - s, e, y + 0.716, z - s, 0.015, zinc, 4)
        for (let r = 1; r < 5; r++) {
          const d = r / 5,
            w = a + (e - a) * d
          f.bar(w, y + 0.406, z - d * s, w, y + 0.805 - d * 0.081, z - d * s, 0.009, pale, 3)
        }
      }
      if (i === n - 1)
        for (let k = 0; k < 2; k++) {
          let t = y + 0.539 + k * 0.121
          f.bar(a, t, z, e, t - 0.025, z - s, 0.011, zinc, 4)
        }
    }
    f.bar(x - 0.283, y + 0.975, z + 0.116, x + 0.283, y + 0.975, z + 0.116, 0.024, color, 5)
    f.bar(x - 0.248, y + 0.798, z, x + 0.249, y + 0.798, z, 0.014, pale, 4)
    if (i === n - 1) {
      for (let j = -2; j < 3; j++) {
        let u = x + j * 0.083
        f.bar(u, y + 0.398, z, u, y + 0.792, z, 0.012, zinc, 4)
      }
      f.bar(x - 0.265, y + 0.394, z, x + 0.265, y + 0.394, z, 0.017, zinc)
      f.block(x - 0.205, x + 0.205, y + 0.507, y + 0.614, z, z + 0.012, color)
    }
  }
}
export function cartBay(f, x, z, lanes, n, color, setup, roof = false) {
  const width = lanes * 0.691 + 0.17
  const a = x - width * 0.5,
    e = x + width * 0.5
  const v = z - 0.962,
    V = z + 0.254 * n + 0.133
  // Nested carts move together. Adjacent rows keep their own contacts.
  for(let i=0;i<lanes;i++){
    const u=x+(i-(lanes-1)*.5)*.696,count=Math.max(3,n-(i*7)%3)
    const first=f.g?.count
    if(!setup)cartsInLine(f,u,z,count,color)
    bayPart(f,first,u,z-.554,u,z+(count-1)*.248-.134,.273,"rack","wózki",1.034,.38+count*.039)
  }
  const y=setup?0:f.ground(x,z)
  for(const u of [a,e]){
    if(roof){
      for(const t of [v,V]){
        if(setup)f.barrier(u,t,u,t,.058,"filar",2.45)
        else f.pole(u,y-.188,t,y+2.447,.042,zinc,6)
      }
    }
    const first=f.g?.count
    if(!setup){
      if(!roof)for(const t of [v,V])f.pole(u,y-.188,t,y+.91,.042,zinc,6)
      f.bar(u,y+.87,v,u,y+.87,V,.043,zinc)
      f.bar(u,y+.414,v,u,y+.414,V,.029,iron)
      if(roof)f.side(u+.016,y+1.182,y+1.318,v+.05,V-.05,color)
    }
    const glass=roof&&!setup&&[f.p(u,y+.491,v+.05),f.p(u,y+.491,V-.05),f.p(u,y+2.364,V-.05),f.p(u,y+2.364,v+.05)]
    bayPart(f,first,u,v,u,V,.059,roof?"fence":"rack","barierka",roof?2.36:.91,.68,glass)
  }
  if(!roof)return
  if(!setup)canopy(f,a-.097,e+.097,y+2.408,v-.143,V+.167,.156,color,Math.ceil(width*.5))
  const first=f.g?.count
  if(!setup){
    f.flat(a+.046,e-.046,y+1.18,y+1.311,v+.015,color)
    f.bar(a,y+.872,v,e,y+.872,v,.045,zinc)
    f.bar(a,y+2.35,v,e,y+2.35,v,.039,zinc)
  }
  const glass=!setup&&[f.p(a+.041,y+.483,v),f.p(e-.041,y+.483,v),f.p(e-.041,y+2.377,v),f.p(a+.041,y+2.377,v)]
  bayPart(f,first,a,v,e,v,.064,"fence","osłona wiaty",2.377,.59,glass)
}
