import {oldTownFloor} from "./embankment.js"
import {clamp,contains} from "./util.js"

// The surface is not constant through locks and weirs. Use exactly the
// triangles that world.ground emits. The perimeter test includes islands.
function bed(a,x,z){
 const p=a[1]
 let inside=false,k=0
 for(const n of a[3]){
   if(contains(x,z,p,k*2,n*2))inside=!inside
   k=n
 }
 return inside
}
function elevation(a,d,x,z){
 if(!a[5]&&!a[6])return a.y
 const p=a[1],tri=a[2]
 for(let i=0;i<tri.length;i+=3){
   const b=tri[i],c=tri[i+1],e=tri[i+2]
   const u=p[2*b],v=p[2*b+1],dx=x-u,dz=z-v
   const ax=p[2*c]-u,az=p[2*c+1]-v,bx=p[2*e]-u,bz=p[2*e+1]-v
   const det=ax*bz-az*bx
   if(Math.abs(det)<1e-9)continue
   const s=(dx*bz-dz*bx)/det,t=(ax*dz-az*dx)/det
   if(s>=-1e-6&&t>=-1e-6&&s+t<1.000001)
     return (1-s-t)*d.pool(a,b)+s*d.pool(a,c)+t*d.pool(a,e)
 }
 return a.y
}
export function waterAt(d,x,z){
 // The footprint of the mapped water crosses under the stone abutment.
 if(x>75&&x<115&&z>193&&z<216&&oldTownFloor(x,z)!=null)return null
 // A few map areas overlap. Match the uppermost visible water surface.
 let y=-Infinity
 for(const a of d.at(x,z).water){
   const [l,t,r,b]=a.bounds
   if(x<l||x>r||z<t||z>b||!bed(a,x,z))continue
   y=Math.max(y,elevation(a,d,x,z))
 }
 return y===-Infinity?null:drift(d,x,z,y)
}
// Approximate surface flow, in map metres. These are tangents sampled from
// the course of the mapped channels, not a velocity survey. Velocities are
// intentionally well below the character's maximum swimming speed. Ponds
// outside the channel influence have no drift.
const cells=new Map()
function channel(speed,r,...path){
 const tangents=[]
 for(let i=0;i<path.length;i+=2){
   let vx=0,vz=0
   for(const step of [-2,2]){
     const j=i+step
     if(j<0||j>=path.length)continue
     const x=path[j]-path[i],z=path[j+1]-path[i+1],scale=Math.sign(step)/Math.hypot(x,z)
     vx+=x*scale;vz+=z*scale
   }
   const q=speed/Math.hypot(vx,vz)
   tangents.push(vx*q,vz*q)
 }
 for(let i=0;i<path.length-2;i+=2){
   const x=path[i],z=path[i+1],X=path[i+2],Z=path[i+3],dx=X-x,dz=Z-z
   const seg={x,z,dx,dz,u:tangents[i],v:tangents[i+1],du:tangents[i+2]-tangents[i],dv:tangents[i+3]-tangents[i+1],
     inv:1/(dx*dx+dz*dz),fall:1/(r*r)}
   for(let p=Math.floor((Math.min(x,X)-r)/128);p<=Math.floor((Math.max(x,X)+r)/128);p++){
     for(let q=Math.floor((Math.min(z,Z)-r)/128);q<=Math.floor((Math.max(z,Z)+r)/128);q++){
       const key=p*1024+q
       if(!cells.has(key))cells.set(key,[])
       cells.get(key).push(seg)
     }
   }
 }
}
// The northern Brda, then the narrow bends upstream of the city.
channel(.27,110,
  -4568,-9900,-4637,-9706,-4564,-9570,-4438,-9330,-4399,-9150,-4242,-8953,-3922,-8789,-3906,-8646,
  -3733,-8514,-3641,-8537,-3534,-8680,-3505,-8850,-3293,-8956,-3088,-8964,-2928,-9015,-2838,-9123,
  -2800,-9268,-2674,-9336,-2489,-9317,-2278,-9246,-1995,-9253,-1927,-9189,-1952,-8878,-1801,-8763,
  -1735,-8633,-1766,-8430,-1698,-8264,-1698,-8081,-1801,-7708,-1951,-7668,-2158,-7658,-2240,-7511)
channel(.49,52,
  -2228,-7469,-2113,-7284,-2169,-7202,-2354,-7073,-2505,-7002,-2557,-6928,-2560,-6820,-2611,-6728,
  -2709,-6711,-2775,-6520,-2745,-6400,-2751,-6254,-2711,-6043,-2618,-5913,-2803,-5735,-2856,-5584,
  -2818,-5501,-2663,-5358,-2658,-5300,-2756,-5172,-2817,-5021,-2932,-4910,-3006,-4789,-3154,-4710,
  -3182,-4658,-3165,-4572,-3077,-4487,-2954,-4189,-2879,-4099,-2782,-4048,-2699,-3911,-2622,-3847,
  -2519,-3821,-2424,-3842,-2361,-3889,-2328,-3880,-2292,-3812,-2200,-3734,-2170,-3679,-2173,-3553,
  -2248,-3408,-2264,-3261,-2246,-3198,-2166,-3113,-2151,-3063,-2198,-2954,-2205,-2861,-2190,-2822,
  -2052,-2740,-2006,-2691,-1996,-2618,-2054,-2509,-2109,-2356,-2045,-1962,-2056,-1854,-1990,-1607,
  -1919,-1478,-1691,-1328,-1245,-1068,-1088,-974,-980,-803,-902,-734,-601,-633,-454,-586,
  -385,-545,-339,-485,-307,-399,-302,-292)
// Bydgoszcz Canal, old canal, then water split at the weirs.
channel(.097,39,
  -9030,-2484,-8570,-2524,-8203,-2490,-3566,-963,-3255,-946,-2358,-1195,-2124,-1291,-1910,-1356,
  -1754,-1344)
channel(.047,25,-3364,-890,-3230,-815,-3050,-777,-2231,-511,-2160,-451,-2064,-416,-1998,-422,-1511,-266,-1366,-274)
channel(.3,29,
  -315,-307,-301,-227,-319,-162,-346,-33,-358,78,-374,150,-399,224,-403,291,
  -388,334,-351,364,-309,381,-267,382,-232,365,-196,344,-149,322,-136,294,
  -134,232,-121,207,-99,200,-61,193,-21,184,29,181,62,177)
channel(.44,14,-210,351,-201,276,-196,228,-181,197,-165,178,-149,156)
channel(.53,16,-362,161,-349,168,-341,192,-308,178,-271,151)
channel(.43,18,-347,111,-293,125,-233,136)
channel(.64,18,-284,-282,-275,-204,-267,-166,-264,-127)
channel(.37,44,
  -267,-165,-270,-80,-278,17,-274,73,-254,111,-224,134,-196,147,-166,151,
  -139,145,-94,142,-40,142,8,148,42,158,73,175,114,191)
// City centre, the meanders and Łęgnowo.
channel(.392,53,
  60,169,121,194,327,281,379,307,476,397,528,431,578,442,628,435,
  732,388,814,376,893,395,993,454,1055,472,1127,465,1244,432,1316,438,
  1438,476,1513,470,1690,420,1765,413,1838,429,1977,541,2045,566,2218,570,
  2394,638,2599,669,2697,661,2805,643,2896,659,2997,714,3064,723,3200,693,
  3497,679,3772,732,4000,857,4148,886,4233,888,4319,857,4379,793,4464,647,
  4588,549,4779,499,4914,549,5074,545,5383,449,5493,402,5646,309,5753,257,
  5887,238,5996,261,6129,352)
channel(.265,30,4448,668,4526,489,4600,422,4687,412,4808,491,4924,552)
channel(.186,110,5622,358,5646,167,5661,63,5744,-60,5917,-76,6071,-36,6223,60,6233,129,6152,304,6201,449)
channel(.253,164,
  6072,312,6229,491,6437,577,6754,620,6960,716,7043,910,7217,1020,7428,1193,
  7711,1394,7884,1551,8005,1565)
channel(.367,44,8035,1561,8206,1460,8237,1343,8240,1249,8490,946,8582,831,8562,686,8803,342,8898,233,8961,158)
// The Vistula flows north, more quickly than the sheltered city channels.
channel(.633,454,
  14353,3734,13112,3623,11502,3487,10383,3085,9745,2607,9237,1903,9025,989,9126,217,
  9440,-632,10055,-1341,10952,-1822,11858,-2379,12589,-2940,13086,-3815,13509,-4789,13407,-5560,
  12946,-7121,12851,-8110,13371,-10078)

export function localFlow(x,z,out={}){
 const candidates=cells.get(Math.floor(x/128)*1024+Math.floor(z/128))
 let vx=0,vz=0,w=0
 if(candidates)for(const e of candidates){
   const dx=x-e.x,dz=z-e.z
   const t=clamp((dx*e.dx+dz*e.dz)*e.inv,0,1)
   const rx=dx-e.dx*t,rz=dz-e.dz*t,k=(rx*rx+rz*rz)*e.fall
   if(k>=1)continue
   const weight=(1-k)*(1-k)/(.024+k)
   vx+=(e.u+e.du*t)*weight
   vz+=(e.v+e.dv*t)*weight
   w+=weight
 }
 out.vx=vx/(w+.16);out.vz=vz/(w+.16)
 return out
}

// A clipped area can border water of the same height, especially around
// the two channels at Mill Island. A bank there would be a wall across the
// river. Sample both sides so this also accepts a shared edge split by an
// extra vertex in the neighbouring area. Preserve vertical drops at locks.
const seams=new WeakMap()
export function waterSeam(d,a,i,j){
 const p=a[1],x=p[2*i],z=p[2*i+1],X=p[2*j],Z=p[2*j+1]
 const clipped=(x===X&&x%320===0)||(z===Z&&z%320===0)
 let flags=seams.get(a)
 if(!flags)seams.set(a,flags=new Uint8Array(p.length/2))
 if(flags[i])return flags[i]===2
 flags[i]=1
 const mx=(x+X)*.5,mz=(z+Z)*.5,t=.016/Math.max(.01,Math.hypot(X-x,Z-z))
 const dx=(Z-z)*t,dz=(x-X)*t
 const areas=d.at(mx,mz).water
 for(const b of areas){
   if(b===a)continue
   const [l,h,r,k]=b.bounds
   if(mx<l-.01||mx>r+.01||mz<h-.01||mz>k+.01)continue
   if(!clipped&&Math.abs(elevation(b,d,mx,mz)-(d.pool(a,i)+d.pool(a,j))*.5)>.012)continue
   // Some ponds and old lock chambers are duplicated in the source.
   // Keep one real bank when both polygons lie on the same side.
   const plus=bed(b,mx+dx,mz+dz),minus=bed(b,mx-dx,mz-dz)
   if(!plus&&!minus)continue
   const otherSide=plus&&bed(a,mx-dx,mz-dz)||minus&&bed(a,mx+dx,mz+dz)
   if(!otherSide&&areas.indexOf(a)<areas.indexOf(b))continue
   flags[i]=2
   return true
 }
 return false
}

const edges=new WeakMap()
export function riverBanks(d,a){
 if(edges.has(a))return edges.get(a)
 const p=a[1],list=[]
 let k=0
 for(const n of a[3]){
   for(let i=k;i<n;i++){
     const j=i+1<n?i+1:k
     if(waterSeam(d,a,i,j))continue
     const x=p[2*i],z=p[2*i+1],X=p[2*j],Z=p[2*j+1],dx=X-x,dz=Z-z
     const len2=dx*dx+dz*dz
     if(len2<.0001)continue
     const y=d.pool(a,i),dy=d.pool(a,j)-y
     list.push({x,z,dx,dz,y,dy,inv:1/len2,shelf:null,l:Math.min(x,X),r:Math.max(x,X),t:Math.min(z,Z),b:Math.max(z,Z)})
   }
   k=n
 }
 edges.set(a,list)
 return list
}
// The survey contains bank elevations but no underwater depth grid. Extend
// a shelf from low banks, keeping a deep channel against retaining walls.
// Limit the longitudinal grade in both directions. A person walking past
// a vertex should not be switched abruptly between wading and swimming.
export function bankProfile(d,e){
 if(e.shelf)return e.shelf
 const length=Math.sqrt(1/e.inv),n=Math.ceil(length/.9)
 const shelf=new Float32Array(n+1),limit=.49*length/n
 for(let k=0;k<=n;k++){
   const t=k/n,y=e.y+t*e.dy
   const rise=d.drawY(e.x+t*e.dx,e.z+t*e.dz)-y
   const f=clamp((rise-.356)/.403,0,1)
   const depth=.15+2.95*f*f*(3-2*f)
   shelf[k]=k?Math.min(depth,shelf[k-1]+limit):depth
 }
 for(let k=n-1;k>=0;k--)shelf[k]=Math.min(shelf[k],shelf[k+1]+limit)
 return e.shelf=shelf
}
export function bankDepth(shelf,t,distance){
 const k=t*(shelf.length-1),a=Math.min(k|0,shelf.length-2)
 const base=shelf[a]+(shelf[a+1]-shelf[a])*(k-a)
 return Math.min(3.1,base+distance*(.212+.132*distance))
}
// Slow down along the banks, taking the normal component to zero first.
// This prevents an idle swimmer being pushed into the corner of a quay.
function drift(d,x,z,y){
 const v=localFlow(x,z,{y,depth:3.1})
 let d2=6.25,wall
 for(const a of d.at(x,z).water){
   const [l,t,r,b]=a.bounds
   if(l>x+4||t>z+4||r<x-4||b<z-4)continue
   for(const e of riverBanks(d,a)){
     if(e.l>x+4||e.t>z+4||e.r<x-4||e.b<z-4)continue
     const u=x-e.x,w=z-e.z,t=clamp((u*e.dx+w*e.dz)*e.inv,0,1)
     const q=(u-t*e.dx)**2+(w-t*e.dz)**2
     if(q<d2){d2=q;wall=e}
     if(q<16&&d.drawY&&Math.abs(e.y+t*e.dy-y)<.5){
       v.depth=Math.min(v.depth,bankDepth(bankProfile(d,e),t,Math.sqrt(q)))
     }
   }
 }
 if(wall){
   const q=Math.sqrt(d2)*.4,along=(v.vx*wall.dx+v.vz*wall.dz)*wall.inv
   const gain=q*(2-q)
   v.vx=gain*(q*v.vx+(1-q)*along*wall.dx)
   v.vz=gain*(q*v.vz+(1-q)*along*wall.dz)
 }
 return v
}
