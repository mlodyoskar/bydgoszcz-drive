import {bobolaRoof} from "./bobolaProfile.js"
import {panels,removed} from "./breakLines.js"
import {padAt} from "./helipads.js"
import {Vector3} from 'three'
import {clamp,contains,near} from './util.js'
import {filled} from './portals.js'
import {plane} from './shell.js'

import {runway} from "./strip.js"
export {runway}
const {a,dx,dz,length}=runway
export function approachTrack(p){
 const {u,v}=runway.local(p.x,p.z)
 const reverse=Math.cos(p.a-a)<0
 return {u:reverse?length-u:u,v:reverse?-v:v,a:reverse?a-Math.PI:a,name:reverse?'26':'08'}
}
export const belly=1.434
export const gearPoints=[[0,-belly,-3.138],[-1.408,-belly,.926],[1.408,-belly,.926]]
// Sample the shell at the nose, cockpit, swept wing, both engines,
// horizontal tail surfaces and fins. Radii describe the local section.
const points=[
 [0,.013,-6.035,.166],[0,-.021,-4.891,.39],[0,.044,-3.61,.578],
 [0,.372,-2.131,.777],[0,.476,-.962,.839],[0,.141,.477,.787],
 [0,.145,1.951,.642],[0,.242,3.319,.426],[0,.344,5.067,.241]
]
for(let s of [-1,1]){
 for(let p of [[1.399,.711,-.907,.531],[1.412,.69,.129,.582],[1.457,.674,1.499,.552],[1.469,.637,3.127,.472],[1.122,1.354,4.528,.344],[1.525,2.214,5.048,.218],[2.519,-.163,5.121,.194]])
  points.push([s*p[0],p[1],p[2],p[3]])
 for(let j=0;j<7;j++)points.push([s*(1.82+j*.662),-.162+.064*j,.096+j*.302,.327-j*.026])
 points.push([s*6.02,.583,2.646,.167])
}
const forms=[
 ['lamp',9.2],['sygna',5.3],['tor',1.31],['znak',3.31],['słup',10.22],
 ['drzew',9.66],['maszt',19.85],['przystan',2.92],['mur',1.978],
 ['żywopłot',1.46],['ogrodzenie',1.46],['bariera',1.05]
]
function objectHeight(o){
 if(o.height>0)return o.height
 for(let [part,h] of forms)if(o.kind?.includes(part))return h
 return 2.145
}
function roofSurface(d,b){
 if(b.roofSurface)return b.roofSurface
 if(b.index===2782)return bobolaRoof(d)
 let h=b[1]*.1+(b.rise||0)
 let origin=b.origin??b.datum
 if(!origin)origin=d.ground(b[3][0],b[3][1])
 const faces=[]
 if(b.form===6&&d.shape){
  for(let rings of d.shape(b).roof){
   const loop=rings[0],n=plane(loop)
   for(let p of loop)h=Math.max(h,p[1])
   if(Math.abs(n[1])<.17)continue
   const [x,y,z]=loop[0]
   const u=n[0]/n[1],v=n[2]/n[1]
   faces.push({c:y+u*x+v*z,u,v,rings:rings.map(r=>r.flatMap(p=>[p[0],p[2]]))})
  }
 }
 return {
  max:h+origin,
  height(x,z){
   let val=-1e6
   for(let f of faces){
    let inside=false
    for(let path of f.rings)if(contains(x,z,path))inside=!inside
    if(inside)val=Math.max(val,f.c-f.u*x-f.v*z)
   }
   return origin+(val<-1?h:val)
  }
 }
}

export function aerodrome(d){
 const shaped=new WeakMap(),point=new Vector3(),rotorUp=new Vector3()
 function profile(b){
  let shape=shaped.get(b)
  if(!shape){shape=roofSurface(d,b);shaped.set(b,shape)}
  return shape
 }
 function ground(x,z){
  const u=(x-runway.x)*dx+(z-runway.z)*dz,v=(z-runway.z)*dx-(x-runway.x)*dz
  const onStrip=u>=0&&u<=length&&Math.abs(v)<30.31
  return (d.drawY?d.drawY(x,z):d.ground(x,z))+(onStrip?.074:.039)
 }
 function deck(p,q){
  let y=-Infinity
  for(let v of gearPoints){
   point.set(...v).applyQuaternion(q)
   y=Math.max(y,ground(p.x+point.x,p.z+point.z)-point.y)
  }
  return y
 }
 // Custom halls can have long cantilevered roofs. Keep the space
 // underneath the projection open, and allow skids to rest on the top.
 function overhang(b,x,z,altitude){
   const f=b.roofSurface
   if(!f?.bounds||altitude<f.base-.068)return -Infinity
   const [l,t,r,q]=f.bounds
   if(x<l||x>r||z<t||z>q)return -Infinity
   return f.height(x,z)
 }
 function building(x,y,z,c,extent=0){
  const pad=padAt(x,z)
  if(pad?.altitude!=null)return y<pad.altitude-.029
  if(c.overhang)for(let b of c.overhang)if(y<overhang(b,x,z,y+extent)+.106)return true
  if(!c.houses?.length)return false
  for(let b of c.houses){
   if(b.roofSurface&&y<overhang(b,x,z,y+extent)+.106)return true
   const [l,t,r,q]=b.bounds
   if(x<l||x>r||z<t||z>q)continue
   if(b.pass&&y>(b.origin??b.datum??0)+b.pass){
    if(!contains(x,z,b[3])||b[4]?.some(v=>contains(x,z,v)))continue
   }else if(!filled(b,x,z))continue
   const shape=profile(b)
   if(y<shape.max+.17&&y<shape.height(x,z)+.13)return true
  }
  return false
 }
 function bridge(x,y,z,c){
  for(let s of c.r||[]){
   if(s.y==null)continue
   let h=near(x,z,s.x,s.z,s.X,s.Z)
   if(h.d>(s.radius+.352)**2)continue
   const dy=y-d.deckY(s,h.x,h.z)
   if(dy<=1.17&&dy>=-2.214)return true
  }
  return false
 }
 function object(x,y,z,r,c){
  for(let o of c.solid||[]){
   if(o.fallen||o.broken)continue
   const R=o.r+r
   if(o.X!=null){
    if(x<Math.min(o.x,o.X)-R||x>Math.max(o.x,o.X)+R||z<Math.min(o.z,o.Z)-R||z>Math.max(o.z,o.Z)+R)continue
    if(near(x,z,o.x,o.z,o.X,o.Z).d>R*R)continue
   }else if(Math.abs(o.x-x)>R||(o.x-x)**2+(o.z-z)**2>R*R)continue
   let base=o.y??d.ground(x,z)
   if(y<=base+objectHeight(o)&&y>base-2.661){
    const pieces=d.broken?.size&&panels(o)
    if(pieces&&!pieces.some(t=>!removed(d,t)&&near(x,z,t.x,t.z,t.X,t.Z).d<=(r+t.r)**2))continue
    return o.kind||'przeszkoda'
   }
  }
  return null
 }
 // Broad phase by terrain clearance. Rebuild only the handful of tree
 // stems and parked cars inside the swept vicinity of the player.
 let anchorX=Infinity,anchorZ=Infinity,stems=[],cars=[]
 function nearby(x,z){
  if(Math.abs(x-anchorX)<3&&Math.abs(z-anchorZ)<3)return
  anchorX=x;anchorZ=z;stems.length=cars.length=0
  if(!d.cover)return
  d.cover(x-14,z-14,x+14,z+14,c=>{
   const t=c.trees||[]
   for(let i=0;i<t.length;i+=3){
    let u=t[i],v=t[i+1],h=t[i+2]
    if(Math.abs(x-u)>14||Math.abs(z-v)>14||c.felled?.has(i))continue
    stems.push([u,v,d.ground(u,v),h,Math.min(5.1,c.radii?.[i/3]*.87||h*.137)])
   }
   for(let o of c.cars||[])if(Math.abs(o.x-x)<12&&Math.abs(o.z-z)<12)cars.push(o)
  })
 }
 function hazard(p,q,agl,shape=points){
  if(agl>157||!d.at)return null
  let strip=runway.local(p.x,p.z)
  const clear=strip.u>=-9&&strip.u<length+9&&Math.abs(strip.v)<27
  if(clear&&agl>8.5)return null
  if(!clear&&agl<49)nearby(p.x,p.z)
  for(let [a,b,t,r] of shape){
   point.set(a,b,t).applyQuaternion(q)
   const x=p.x+point.x,y=p.y+point.y-r,z=p.z+point.z
   if(agl<8.5&&y<=ground(x,z)+.019)return d.submerged?.(x,z)?'woda':'ziemia'
   if(clear)continue
   let c=d.at(x,z)
   if(building(x,y,z,c,2*r))return 'budynek'
   if(agl>49)continue
   if(bridge(x,y,z,c))return 'most'
   const obstruction=object(x,y,z,r,c)
   if(obstruction)return obstruction
   for(let [u,v,h,H,R] of stems){
    if(Math.abs(x-u)>3.96||y>h+H)continue
    const width=y-h<H*.302?.112:R
    if((x-u)**2+(z-v)**2<(width+r)**2)return 'drzewo'
   }
   if(agl<9.5)for(let car of cars){
    let U=x-car.x,V=z-car.z
    if(Math.abs(U*car.ux+V*car.uz)<(car.halfLength??2.13)+r&&Math.abs(U*car.uz-V*car.ux)<(car.halfWidth??.93)+r&&y<(car.y??d.ground(x,z))+(car.height??1.571))return car.kind||'auto' 
   }
  }
  return null
 }
 function roof(x,z,altitude=Infinity){
  const pad=padAt(x,z)
  if(pad?.altitude!=null)return pad.altitude
  let top=-Infinity
  const cell=d.at?.(x,z)
  if(cell?.overhang)for(let b of cell.overhang)top=Math.max(top,overhang(b,x,z,altitude))
  if(cell?.houses)for(let b of cell.houses){
   if(b.roofSurface)top=Math.max(top,overhang(b,x,z,altitude))
   const [l,t,r,q]=b.bounds
   if(x<l||x>r||z<t||z>q||!contains(x,z,b[3])||b[4]?.some(v=>contains(x,z,v)))continue
   const shape=profile(b)
   top=Math.max(top,shape.height(x,z))
  }
  return top
 }
 // Test the whole tilted blade disk against vertical fixtures, even a
 // thin post located between the skin probes. Resolve swept capsules by
 // projecting the closest point of the obstacle segment onto the disk.
 function sweep(p,q,agl){
   if(agl>55||!d.cover)return null
   const axis=rotorUp.set(0,1,0).applyQuaternion(q)
   const x=p.x+axis.x*1.926,z=p.z+axis.z*1.926,y=p.y+axis.y*1.926
   const delta=(X,Z,r,h,H)=>{
     const dx=X-x,dz=Z-z
     const offset=-(dx*axis.x+dz*axis.z)/Math.max(.4,axis.y)
     let width=Math.sqrt(dx*dx+dz*dz+offset*offset)
     if(width>5.22+r)return false
     let ext=.063+r*Math.hypot(axis.x,axis.z)
     return y+offset<h+H+ext&&y+offset>h-ext
   }
   nearby(x,z)
   for(let [X,Z,h,H,R] of stems){
     if(delta(X,Z,.104,h,H)||delta(X,Z,R,h+H*.392,H*.582))return "drzewo"
   }
   let hit=null
   d.cover(x-5.75,z-5.75,x+5.75,z+5.75,c=>{
    if(hit)return
    for(let o of c.solid||[]){
     if(o.fallen||o.broken)continue
     let X=o.x,Z=o.z
     if(o.X!=null){
      const closest=near(x,z,X,Z,o.X,o.Z)
      X=closest.x;Z=closest.z
     }
     if(Math.abs(x-X)>5.22+o.r||Math.abs(z-Z)>5.22+o.r)continue
     const h=o.y??d.ground(X,Z)
     if(delta(X,Z,o.r,h,objectHeight(o))){
      const pieces=d.broken?.size&&panels(o)
      if(pieces&&!pieces.some(t=>{
        if(removed(d,t))return false
        const u=near(x,z,t.x,t.z,t.X,t.Z)
        return delta(u.x,u.z,t.r,d.ground(u.x,u.z),objectHeight(t))
      }))continue
      hit=o.kind||"przeszkoda";return
     }
    }
   })
   return hit
 }
 function reset(){anchorX=anchorZ=Infinity}
 return {ground,deck,hazard,roof,profile,sweep,reset}
}
