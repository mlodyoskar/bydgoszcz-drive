import assert from "node:assert/strict"
import {fixture} from "./fixture.mjs"
import {Batch} from "./geo.js"
import {walkHeight} from "./people/routes.js"
import {footWorld} from "./foot/ground.js"
import {stairs} from "./embankment.js"
import {quay,first,lip} from "./mostowa.js"
const d=fixture(),g=new Batch(),faces=[]
const emit=g.quad.bind(g)
g.quad=(a,b,c,e,k,m,...rest)=>{
 if(k===53&&[0xe7dcd0,0xf0e7dc,0xd4cabe,0xeee7db].includes(m)){
  faces.push({a,b,c,e,k:m})
 }
 emit(a,b,c,e,k,m,...rest)
}
stairs(g,d)
function floorFace(x,z,k){
 for(const f of faces){
  if(k!==f.k)continue
  const {a,b,c,e}=f
  const p=x-a[0],q=z-a[2]
  if(Math.abs(p)>5||Math.abs(q)>5)continue
  for(const [B,C] of [[b,c],[c,e]]){
   const u=B[0]-a[0],v=B[2]-a[2],r=C[0]-a[0],s=C[2]-a[2],det=u*s-r*v
   if(Math.abs(det)<.01)continue
   const l=(p*s-q*r)/det,t=(q*u-p*v)/det
   if(l>=0&&t>=0&&l+t<=1)return a[1]+l*(B[1]-a[1])+t*(C[1]-a[1])
  }
 }
}
const world=footWorld(d)

// Sample the triangular terrain hidden by the pavement independently.
// Foot clamping to drawY alone could pass even if the slab was invisible.
function terrain(x,z){
 const u=Math.floor(x/2)*2,v=Math.floor(z/2)*2,a=(x-u)*.5,b=(z-v)*.5
 const l=d.terrainY(u,v),r=d.terrainY(u+2,v+2)
 return a>b?l*(1-a)+r*b+d.terrainY(u+2,v)*(a-b):l*(1-b)+r*a+d.terrainY(u,v+2)*(b-a)
}
const tests=new Map()
function measure(x,h,z,tile){
 const q=d.surface(x,z,h),floor=world.level(x,z,h).floor
 const y=walkHeight(d,x,z,q.bridge)
 const result=tests.get(tile)||{points:0,walk:0,feet:0,deck:0,terrain:-Infinity}
 result.points++
 const err=Math.abs(h+.013-y)
 if(err>result.walk){result.walk=err;result.worst=[x,h,z,y]}
 const df=Math.abs(h+.013-floor)
 if(df>result.feet)result.lowest=[x,h,z,floor]
 result.feet=Math.max(result.feet,df)
 result.deck=Math.max(result.deck,Math.abs(h-d.height(x,z,h,q.bridge)))
 const clash=terrain(x,z)-h
 if(clash>result.terrain){result.terrain=clash;result.at=[x,h,z]}
 tests.set(tile,result)
}
const {xyz,idx}=g.buffer
for(let i=0;i<g.count;i+=3){
 const k=idx[i]
 if(k!==-63&&k!==-64)continue
 for(const [a,b] of [[.33,.33],[.963,.021],[.023,.962],[.022,.025],[.477,.5]]){
  const at=n=>xyz[i*5+n]*a+xyz[(i+1)*5+n]*b+xyz[(i+2)*5+n]*(1-a-b)
  measure(at(0),at(1),at(2),k)
 }
}
for(let i=0;i<27;i++)for(const r of [.11,.43,.89]){
 const v=5+i+r
 for(let j=0;j<22;j++){
  const lower=j>=8,a=lower?lip(v):first(v),b=lower?a+3.27:lip(v)
  const u=a+(b-a)*((lower?j-8:j)+.5)/(lower?14:8)
  const [x,,z]=quay(u,0,v)
  // Evaluate the top of this tread using the four corners that the
  // render mesh has emitted, independently of the footstep code.
  const key=lower?0xe7dcd0:0xf0e7dc
  const mesh=floorFace(x,z,key)
  assert.ok(mesh!=null,"missing tread")
  measure(x,mesh,z,lower?"lower":"upper")
 }
}
for(const f of faces){
 if(f.k!==0xeee7db&&f.k!==0xd4cabe)continue
 for(const a of [.13,.5,.89])for(const b of [.023,.5,.96]){
  const at=i=>(1-a)*(b*f.a[i]+(1-b)*f.b[i])+a*((1-b)*f.c[i]+b*f.e[i])
  measure(at(0),at(1),at(2),"park")
 }
}
for(const [key,r] of tests){
 console.log(key,r.points,"contacts, max error",Math.round(r.feet*10000)/10,"mm, substrate margin",Math.round(-r.terrain*1000),"mm")
 assert.ok(r.points>30&&r.feet<.004&&r.walk<.004&&r.deck<.17&&r.terrain<-.012,JSON.stringify(r))
}
assert.equal(tests.size,5)
assert.equal(d.submerged(94.2,201.015),false)
assert.equal(d.submerged(61.5,167),true)

