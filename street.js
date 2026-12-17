import {lightClearance} from "./laneSpace.js"
import {recordPart,markPart} from "./fittings.js"
import {tramway} from "./railway.js"
import {underpass} from "./underpasses.js"
import {vehicle} from "./motors.js"
import {clearLot} from "./gardens.js"
import {bridge} from "./bridge.js"
import { rng, hash, lerp, clamp, TAU, near } from "./util.js";
const metal = 0x323839,
  steel = 0x969b98,
  warm = 0xffefb5,
  white = 0xe5e2d7;
export function lamp(g, x, z, ux, uz, old) {
  const first=g.count;
  (g.bulbs??=[]).push({x:x+(old?0:1.94*ux),z:z+(old?0:1.94*uz),y:(g.drape?g.drape(x,z):g.base)+(old?4.7:8.06),old})
  if (old) {
    g.pole(x, z, 0, 0.32, 0.28, 0.21, metal, 8);
    g.pole(x, z, 0.31, 1.3, 0.15, 0.105, metal);
    g.pole(x, z, 1.3, 4.4, 0.098, 0.066, metal);
    for (let y of [1.32, 3.8, 4.32])
      g.pole(x, z, y, y + 0.09, 0.15, 0.15, metal);
    for (let sign of [-1, 0, 1]) {
      let X = x + ux * sign * 0.62,
        Z = z + uz * sign * 0.62,
        Y = sign ? 4.26 : 4.71;
      g.bar([x, 3.77, z], [X, Y, Z], 0.047, metal);
      g.pole(X, Z, Y, Y + 0.18, 0.08, 0.23, metal, 6);
      g.pole(X, Z, Y + 0.18, Y + 0.68, 0.21, 0.27, warm, 6,-23);
      g.pole(X, Z, Y + 0.68, Y + 0.97, 0.326, 0.044, metal, 6);
      g.pole(X, Z, Y + 0.97, Y + 1.12, 0.043, 0.01, metal);
      for (let j = 0; j < 4; j++) {
        let dx = Math.cos((j * TAU) / 4) * 0.193,
          dz = Math.sin((j * TAU) / 4) * 0.193;
        g.pole(X + dx, Z + dz, Y + 0.11, Y + 0.72, 0.023, 0.023, metal, 4);
      }
    }
  } else {
    g.pole(x, z, 0, 7.63, 0.092, 0.057, steel, 6);
    g.pole(x, z, 0, 0.79, 0.146, 0.13, metal, 6);
    g.bar([x, 7.6, z], [x + ux * 1.76, 8.12, z + uz * 1.76], 0.055, steel);
    g.block(
      x + ux * 1.94,
      8.08,
      z + uz * 1.94,
      0.97,
      0.135,
      0.355,
      metal,
      19,
      Math.atan2(uz, ux),
    );
    g.block(
      x + ux * 1.94,
      8.049,
      z + uz * 1.94,
      0.85,
      0.063,
      0.272,
      warm,
      -24,
      Math.atan2(uz, ux),
    );
  }
  recordPart(g,first,x,z,"lamp",g.bulbs.at(-1))
}
// Include the full parking bay, not just its centre. This tests angled
// driveways and the ends of small turning circles against the whole body.
function bay(d,x,z,ux,uz,s){
 const c=d.at(x,z),h=d.ground(x,z)
 for(let r of c.r){
   if(r===s||r.cl===8&&!r.cycle)continue
   if(r.y!=null&&Math.abs(d.deckY(r,x,z)-h)>3.15)continue
   if(near(x,z,r.x,r.z,r.X,r.Z).d>144)continue
   const gap=(r.cl===9?2.54:r.cl===8?1.82:Math.max(3.55,r.w*.5+1.11))
   if(Math.min(near(x+ux*2.39,z+uz*2.39,r.x,r.z,r.X,r.Z).d,
      near(x-ux*2.39,z-uz*2.39,r.x,r.z,r.X,r.Z).d,
      near(x,z,r.x,r.z,r.X,r.Z).d)<gap*gap)return false
   if(near(r.x,r.z,x-ux*2.39,z-uz*2.39,x+ux*2.39,z+uz*2.39).d<gap*gap||
      near(r.X,r.Z,x-ux*2.39,z-uz*2.39,x+ux*2.39,z+uz*2.39).d<gap*gap)return false
 }
 for(let sign of [-1,1])for(let t of [-2.32,0,2.32]){
   const X=x+ux*t-sign*uz*.95,Z=z+uz*t+sign*ux*.95
   if(Math.abs(d.ground(X,Z)-h)>.29||d.blocking(X,Z))return false
 }
 for(let j=0;j<c.trees.length;j+=3){
   if(near(c.trees[j],c.trees[j+1],x-ux*2.45,z-uz*2.45,x+ux*2.45,z+uz*2.45).d<2.11)return false
 }
 for(let p of c.props||[])if(near(p.x,p.z,x-ux*2.42,z-uz*2.42,x+ux*2.42,z+uz*2.42).d<(p.type<3?10.7:1.75))return false
 return true
}
export function road(g, props, shade, s, detail, d,f) {
  if(s.fordonSpan)return
  let { x, z, X, Z, len, flags, w, cl, ux, uz, offset } = s;
  let cross = flags & 2,
    stone = flags & 4,
    dirt = flags & 8,
    old = Math.abs(x) < 575 && z > -420 && z < 590;
  props.drape=g.drape=null;shade.drape=d.ground
  if(s.r.bore){if(s.first)underpass(props,d,s.r,detail);return}
  if (cl ===9){
   if(s.tram&&s.line)return tramway(g,s,detail,d)
   if(cross&&s.y!=null){
    g.drape=(xx,zz)=>d.deckY(s,xx,zz)
    g.path(x,z,X,Z,-.04,3.12,16,0x999995)
   }else g.drape=d.trackHeight
   if(detail)for(let k=0;k<len;k+=2.6){
    let u=Math.min(len,k+2.6)
    for(let side of [-.72,.72])g.path(x+ux*k-side*uz,z+uz*k+side*ux,x+ux*u-side*uz,z+uz*u+side*ux,.037,.072,19,0x777577)
   }
   g.drape=null;return
  }
  if (cross){bridge(props,s,detail,d,f);return}
  if(!detail||cl>=5||dirt||s.track)return
  for (let u = 13 - (offset % 31); u < len; u += 31)
    if (u > 0) {
      let side = Math.round((offset + u) / 31) % 2 ? 1 : -1,
        b = w * 0.5 + 0.63,
        xx = x + ux * u - side * b * uz,
        zz = z + uz * u + side * b * ux;
      if (lightClearance(d,xx,zz)&&!d.at(xx,zz).signs?.some(p=>Math.hypot(p.x-xx,p.z-zz)<2.06)&&!(flags&1024)&&!(flags&16)&&!d.at(xx,zz).lamps?.some(p=>Math.hypot(xx-p.x,zz-p.z)<25)&&clearLot(d,xx,zz,.21)&&!d.hazard(xx, zz) && d.nearest(xx, zz).d > (b - .22) ** 2) {
        props.base=d.ground(xx,zz)
        if(d.ceiling(xx,zz,props.base,2.1)<props.base+(old?5.4:8.83))continue
        lamp(props,xx,zz,uz*side,-ux*side,old)
        if(!s.parkingDone)d.obstacle({x:xx,z:zz,y:props.base,r:old?.18:.121,kind:"latarnia"})
      }
    }
  if ((cl == 3 || cl == 4) && len > 10 && !(flags&16) && !stone && !(x>370&&x<4100&&z< -5570&&z> -8580)) {
    let rand = rng(hash(x, z));
    for (let u = 5; u < len - 4; u += 7) {
      if (rand() > 0.26) continue;
      let side = rand() < 0.5 ? 1 : -1,
        off = w / 2 + 1.65,
        xx = x + ux * u - side * off * uz,
        zz = z + uz * u + side * off * ux;
      if (
        clearLot(d,xx,zz,1.08)&&clearLot(d,xx+ux*2,zz+uz*2,1.08)&&clearLot(d,xx-ux*2,zz-uz*2,1.08)&&
        !d.hazard(xx, zz) &&
        !d.hazard(xx + ux * 2, zz + uz * 2) &&
        !d.hazard(xx - ux * 2, zz - uz * 2) &&
        d.nearest(xx, zz).d > (off - 0.45) ** 2 && bay(d,xx,zz,ux,uz,s)
      ) {
        props.base=d.ground(xx,zz)
        if(d.ceiling(xx,zz,props.base,2.1)<props.base+2.35)continue
        props.drape=d.ground
        const {halfLength,halfWidth}=vehicle(props, xx, zz, ux * side, uz * side, hash(xx, zz));
        props.drape=null
        if (!s.parkingDone)
          d.cover(xx - 3, zz - 3, xx + 3, zz + 3, (c) =>
            c.cars.push({ x: xx, z: zz, ux, uz, y:props.base,halfLength,halfWidth }),
          );
        shade.quad(
          [xx - uz * 1.65 - ux * 3, 0.041, zz + ux * 1.65 - uz * 3],
          [xx + uz * 1.65 - ux * 3, 0.041, zz - ux * 1.65 - uz * 3],
          [xx + uz * 1.65 + ux * 3, 0.041, zz - ux * 1.65 + uz * 3],
          [xx - uz * 1.65 + ux * 3, 0.041, zz + ux * 1.65 + uz * 3],
        );
      }
    }
  }
  s.parkingDone=true
}
