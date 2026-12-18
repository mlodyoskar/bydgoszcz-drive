import assert from "node:assert/strict"
import {actor} from "./people/behavior.js"
import {stand,stride,skeleton,advanceBody,recover} from "./people/body.js"
import {react} from "./people/impact.js"
import {releasePose,pushUpPose} from "./people/gait.js"
import {writeWalkers,walkSize} from "./net/walkWire.js"

// Use the same height source as the root, but allow a shoe to land on
// either side of the kerb. Exercise both transitions at many step phases.
const kerb=(x,z)=>z< -1.7&&z> -4.3?.125:0
const flat=()=>0
const stats={}
for(const mode of ["flat","turn","step","corner","halt","stumble"]){
 const skid=[]
 let support=0,loaded=0,pelvis=0,toe=0,knee=0,stretch=0,depth=0
 for(const hz of [30,60,144])for(let n=0;n<32;n++){
  const dt=1/hz,s=.92+.165*((n*3)%23)/22
  const p=actor(0,55,{x:0,z:0,a:0,y:0,phase:n/32,size:s,speed:1.39})
  p.sole=mode==="step"?kerb:flat
  const prev=skeleton()
  for(let i=0;i<5*hz;i++){
   const t=i/hz
   let a=mode==="turn"?t*1.25:0
   if(mode==="corner")a=t>1.6?(t>3.1?3:1.62):0
   if(mode==="halt")p.speed=t>1.7&&t<3?0:1.39
   if(mode==="stumble"&&t>1.5){
    p.stumble=Math.max(0,2.01-t);p.brace=Math.min(1,Math.max(0,2.5-t)*2)
    p.speed=2.83*Math.exp(-(t-1.5)*2.2);a=1.6
   }
   if(!p.stumble)p.a+=(a-p.a)*(1-Math.exp(-dt*10.4))
   p.vx=p.speed*Math.sin(a);p.vz=-p.speed*Math.cos(a)
   p.x+=p.vx*dt;p.z+=p.vz*dt
   p.y=p.sole(p.x,p.z);p.life+=dt
   p.phase=(p.phase+p.speed*dt/(s*stride(p.speed/s)))%1
   const j=stand(p)
   if(i>8){
    pelvis=Math.max(pelvis,Math.abs(j[0].y-prev[0].y)/dt)
    assert(j[13].distanceTo(j[14])>.09)
    for(let f=0;f<2;f++){
     const k=p.gait.feet[f],ankle=j[13+f],tip=j[15+f]
     toe=Math.max(toe,tip.distanceTo(prev[15+f])/dt)
     knee=Math.max(knee,j[11+f].distanceTo(prev[11+f])/dt)
     stretch=Math.max(stretch,j[9+f].distanceTo(j[11+f])/(.433*s),j[11+f].distanceTo(ankle)/(.433*s))
     if(k.t>.15&&k.t<.26&&p.speed>.9){
      skid.push(ankle.distanceTo(prev[13+f])/dt)
      support+=(j[0].x-p.x)*(2*f-1)/s;loaded++
     }
     if(mode==="step"){
      const sn=(tip.y-ankle.y+.049*s)/(.177*s),cs=Math.sqrt(Math.max(0,1-sn*sn))
      for(const u of [-.079,.19]){
       const shift=s*(u*cs+.094*sn)
       const grade=kerb(0,ankle.z-Math.cos(k.dir)*shift)
       depth=Math.max(depth,grade-(ankle.y+s*(u*sn-.094*cs)))
      }
     }
    }
   }
   for(let h=0;h<j.length;h++)prev[h].copy(j[h])
   if(i%53===0)assert.deepEqual(stand(p),prev,"A second camera must see the same pose")
  }
 }
 const slip=skid.sort((a,b)=>a-b)[Math.floor(skid.length*.95)]
 assert(stretch<1.001&&pelvis<2.1&&toe<8.5&&depth<.015,mode)
 if(mode==="turn")assert(slip<.055)
 if(mode==="flat")assert(support/loaded>.022&&knee<4.5)
 stats[mode]=[pelvis,knee,toe,stretch,depth,slip].map(x=>+x.toFixed(4))
}
console.log("Peak pelvis, knee and toe speeds (m/s), leg stretch ratio, sink (m), stance slip p95 (m/s)",stats)

// The first few frames of the transition into a fall are visual only.
const w=actor(0,35820,{x:0,z:0,a:.3,y:0,phase:.71,speed:1.4,brace:.8})
stand(w)
react(w,{x:0,y:0,z:0,vx:0,vy:1,vz:-6,spin:0,pitch:.4,down:true})
const packet=()=>{
 const bytes=new ArrayBuffer(walkSize([w],w))
 writeWalkers(new DataView(bytes),0,[w],w)
 return new Uint8Array(bytes)
}
w.down.age=w.life=.016
const snap=w.joints.map(q=>q.clone()),before=packet(),j=skeleton()
assert(releasePose(w,j)>.9)
assert.deepEqual(j[0],w.joints[0])
assert(j[13].distanceTo(w.joints[13])>.05)
assert.deepEqual(w.joints,snap)
assert.deepEqual(before,packet())
w.down.age=w.life=.125
assert.equal(releasePose(w,j),0)
console.log("Contact transition preserves joints and packets")

const terrain={drawY:flat},free=()=>false
for(let i=0;i<180;i++)advanceBody(w,1/60,terrain,free)
recover(w)
const again=skeleton()
let contact=0
while(w.down.up<.64){
 advanceBody(w,1/60,terrain,free)
 const bytes=packet(),k=pushUpPose(w,j)
 assert.deepEqual(packet(),bytes)
 if(k==null)continue
 assert.equal(pushUpPose(w,again),k)
 assert.deepEqual(again,j)
 for(let i=5;i<=8;i++){
  const ratio=j[i].distanceTo(j[i-2])/((i<7?.318:.296)*w.size)
  assert(Math.abs(1-ratio)<.001)
  if(i>=7&&k>.96&&j[i].y-w.y<.071*w.size)contact++
 }
}
assert(contact>3)
console.log("Planted hands, arm reach and frozen recovery pose passed")

