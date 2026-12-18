import {clamp} from './util.js'

// A loose umbrella is top-heavy but its canvas does not behave like a
// solid plate. The linkage yields first on the side hit by the windscreen.
// Store the ribs' rest angles only for the short time in which they fold.
export function foldingCanopy(geo,hull,cx,cy,cz,high,h){
 const attr=geo.attributes.position.data,raw=attr.array
 const joint=high*.974-cy
 const bones=[],contacts=[]
 const speed=Math.min(45,h.incident)
 const bend=clamp(.24+(speed-1)*.056,.18,.93)
 const duration=.46-.16*bend
 // Angles are quantised into a small ring of 16 coupled stays. No work
 // is done for an intact shade or once the bent stays have settled.
 const n=16,unit=Math.PI*2/n
 const directions=Array.from({length:n},(_,i)=>{
   const x=Math.cos(unit*i),z=Math.sin(unit*i)
   const pressure=.5-.5*(x*h.ix+z*h.iz)
   return bend*(.47+.55*pressure+Math.sin(3*unit*i+h.twist)*.063)
 })
 function rib(x,y,z){
  const u=x+cx,w=z+cz,r=Math.hypot(u,w)
  if(y+cy<high*.541||r<.13)return
  const depth=joint-y,distance=Math.hypot(r,depth)
  const angle=Math.atan2(depth,r)
  const k=Math.atan2(w,u)/unit+n,i=Math.floor(k)%n
  const turn=directions[i]+(directions[(i+1)%n]-directions[i])*(k-Math.floor(k))
  return {x:u/r*distance,z:w/r*distance,distance,angle,turn:Math.max(0,Math.min(1.405-angle,turn))}
 }
 for(let i=0;i<raw.length;i+=5){
   const b=rib(raw[i],raw[i+1],raw[i+2])
   if(b)bones.push({...b,i})
 }
 for(const v of hull){
   const b=rib(v.x,v.y,v.z)
   if(b)contacts.push({...b,v})
 }
 if(!bones.length)return
 // Add samples along the outer edges of a pitched canopy. Keeping only
 // corners would let the bonnet pass through the middle of a wide hem.
 const seen=new Set()
 let radius=0
 for(const b of bones)radius=Math.max(radius,b.distance)
 for(const b of bones){
   if(b.distance<radius*.69||b.angle<.26)continue
   const dir=Math.round(Math.atan2(b.z,b.x)/unit)
   if(seen.has(dir))continue
   seen.add(dir)
   const v=hull[0].clone().set(raw[b.i],raw[b.i+1],raw[b.i+2])
   contacts.push({...b,v})
   hull.push(v)
 }
 const shade=geo.attributes.normal
 const first=Math.floor(bones[0].i/15)*15
 let previous=-1
 // At most one buffer upload per displayed frame. Collision probes follow
 // the same joints at the full solver rate.
 return function update(age,refresh){
    const t=clamp((age-.021)/duration,0,1)
    if(t===0)return true
    const amount=t*t*(3-2*t)+.079*Math.sin(t*Math.PI*2.7)*Math.sin(t*Math.PI)
    for(const b of contacts){
      const theta=b.angle+b.turn*amount,f=Math.cos(theta)
      b.v.set(b.x*f-cx,joint-Math.sin(theta)*b.distance,b.z*f-cz)
    }
    if(!refresh&&t<1)return true
    if(amount===previous)return t<1
    previous=amount
    for(const b of bones){
      const theta=b.angle+b.turn*amount,f=Math.cos(theta)
      raw[b.i]=b.x*f-cx
      raw[b.i+1]=joint-Math.sin(theta)*b.distance
      raw[b.i+2]=b.z*f-cz
    }
    updateNormals(raw,shade.array,first)
    attr.needsUpdate=shade.needsUpdate=true
    return t<1
 }
}

function updateNormals(a,ns,start){
 for(let i=start,k=start/5*3;i<a.length;i+=15,k+=9){
  const ux=a[i+5]-a[i],uy=a[i+6]-a[i+1],uz=a[i+7]-a[i+2]
  const vx=a[i+10]-a[i],vy=a[i+11]-a[i+1],vz=a[i+12]-a[i+2]
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
  const scale=127/Math.sqrt(x*x+y*y+z*z+1e-30)
  ns[k]=ns[k+3]=ns[k+6]=Math.round(x*scale)
  ns[k+1]=ns[k+4]=ns[k+7]=Math.round(y*scale)
  ns[k+2]=ns[k+5]=ns[k+8]=Math.round(z*scale)
 }
}

