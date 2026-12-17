import assert from "node:assert/strict"
import {chassis} from './physics.js'
import {frame,boundary,post,box} from './contact.js'
const pad=()=>({x:0,z:0,a:0})
function testTrack(options={}){
 let c={houses:options.houses||[],solid:options.walls||[],cars:options.cars||[],trees:options.trees||[],water:[]}
 let d={wet:options.wet||0,at:()=>c,cover:(x,z,X,Z,fn)=>fn(c),height:(x,z)=>-z*(options.grade||0),surface:(x,z)=>({y:-z*(options.grade||0),kind:options.surface||0})}
 let p=pad(),drifts=[],impacts=[];
 let h=chassis(d,p,options.flow,{impact:q=>impacts.push(q),endDrift:(chain,crash)=>drifts.push({...chain,crash})})
 function drive(sec,keys,rate=60){
  for(let i=0;i<Math.round(sec*rate);i++){
   h.update(1/rate,{forward:keys.includes('w'),back:keys.includes('s'),turn:keys.includes('d')?1:keys.includes('a')?-1:0,hand:keys.includes(' '),nitro:keys.includes('n')})
   if(!Number.isFinite(p.x+p.z+p.v+p.a+p.y))throw Error("Nonfinite state")
  }
 }
 return {drive,p,drifts,impacts,h}
}
{
 const {drive,p,impacts,h}=testTrack({trees:[0,-30,19]})
 p.vz=-55
 drive(1.0,"w",20)
 assert.equal(impacts.length,1)
 assert.equal(impacts[0].prop,'tree')
 assert(p.z<-39&&p.damage>0&&p.damage<.13&&p.v>30)
 h.reset();h.contacts.invalidate();assert.equal(h.contacts.hit({x:0,z:-30,y:0,a:0}),undefined)
}
let expected
for(let hz of [30,60,120,144]){
 const {drive,p,drifts}=testTrack()
 drive(2.5,"w",hz)
 assert(p.v>15&&p.v<19)
 drive(1,"wd ",hz)
 assert(p.slip>.39&&p.slip<1.17&&p.v>7)
 drive(2,"w",hz)
 assert(Math.abs(p.slip)<.035&&drifts.length===1&&drifts[0].meters>9)
 if(expected)assert(Math.hypot(p.x-expected.x,p.z-expected.z)<.02)
 expected={...p}
 console.log(hz,"Hz",drifts[0].meters.toFixed(2),"m",drifts[0].maxAngle.toFixed(1),"°")
}
for(const [type,opts] of [
 ['post',{walls:[{x:0,z:-30,r:.08,kind:"post"}]}],
 ['column',{walls:[{x:0,z:-30,r:.25,kind:'concrete'}]}],
 ['rail',{walls:[{x:-90,z:-30,X:90,Z:-30,r:.03,kind:'rail'}]}],
 ['facade',{houses:[Object.assign([0,10,1,[-50,-30,50,-30,50,-60,-50,-60]],{bounds:[-50,-60,50,-30]})]}],
 ['car',{cars:[{x:0,z:-30,ux:0,uz:-1}]}]
]){
 const {drive,p,impacts,h}=testTrack(opts);
 p.vz=-55;
 drive(1.0,"w",20);
 assert(p.z> -28&&impacts.length>=1&&p.damage>.3&&p.v<13)
 console.log(type,impacts[0].speed.toFixed(1),'m/s',p.z.toFixed(2));
 h.reset();assert(p.damage===0&&p.vz===0);
}
{
 const target={x:0,z:-6,y:0,ux:0,uz:1,group:{visible:true},vx:0,vz:2,inverseMass:1};
 let flow={fleet:[target],push(o,x,z){o.vx+=x;o.vz+=z}};
 const {drive,p,impacts}=testTrack({flow})
 p.vz=-23;drive(.084,'',120)
 assert(impacts.length>0&&target.vz< -6&&Math.abs(p.vz)<17)
 console.log("car/car",p.vz,target.vz)
}
{
 let {p,drive,impacts}=testTrack({walls:[{x:-90,z:-30,X:90,Z:-30,r:.03,kind:"wall"}]})
 p.a=.72;drive(4,"w")
 assert(impacts.length&&p.a>1.3&&p.x>32&&p.z>=-29.08)
}
for (const grade of [.12,-.12]){
 let {p,drive}=testTrack({grade})
 drive(2,'w')
 assert(Math.abs(Math.tan(p.pitch)-grade)<1e-4)
 assert(Math.abs(p.y+p.z*grade)<1e-4)
 assert(grade>0?p.v<14:p.v>15)
}
for(const surface of [0,1,2,3,4]){
 let {p,drive,h}=testTrack({surface})
 drive(2,"w");console.log("surface",surface,p.v.toFixed(1))
 drive(1.5," ");assert(p.v===0)
 drive(.5,"s");assert(p.v<-.2)
 drive(1,"w");assert(p.v>.2)
}
let stops=[]
for (let wet of [0,.82,1]){
 const {drive,p}=testTrack({wet})
 drive(2.5,"w")
 const z=p.z,v=p.v
 for(let i=0;i<340&&p.v>.1;i++)drive(1/120,"s",120)
 assert(Math.abs(p.v)<.18)
 stops.push(z-p.z)
 console.log("wetness",wet,(v*3.6).toFixed(2),"km/h braking",(z-p.z).toFixed(2),"m")
}
assert(stops[2]>stops[1]&&stops[1]>stops[0]*1.15)
console.log("Vehicle dynamics OK")
for(const rate of [30,60,120,144]){
 const boost=testTrack(),normal=testTrack()
 boost.drive(4,"wn",rate);normal.drive(4,"w",rate)
 assert(boost.p.v>normal.p.v*1.72&&boost.p.injecting&&boost.p.nitro===1)
 console.log('nitro',rate,Math.round(boost.p.v*3.6),Math.round(normal.p.v*3.6))
 boost.drive(8,"n",rate)
 assert(boost.p.injecting&&boost.p.nitro===1&&boost.p.boost>.999)
 boost.drive(.1,"w",rate);assert(!boost.p.injecting)
 boost.drive(.1,"wn",rate)
 assert(boost.p.injecting)
 boost.drive(.1,"sn",rate);assert(!boost.p.injecting)
 boost.h.reset();assert(boost.p.nitro===1&&!boost.p.injecting)
 boost.drive(2,"sn",rate);assert(boost.p.v<0&&boost.p.nitro===1)
 boost.h.reset();boost.drive(2,"n",rate);assert(boost.p.v>27&&boost.p.injecting)
 boost.drive(.5,' ',rate);assert(!boost.p.injecting)
}
{
 let b=testTrack()
 b.drive(2,'nw');b.drive(1,'wd ');b.drive(3,'w')
 assert(b.drifts[0]?.score>0&&b.p.nitro===1)
 console.log('drift score',Math.round(b.drifts[0].score))
 let h=testTrack({walls:[{x:0,z:-176,r:.08,kind:'concrete'}]})
 h.drive(5.5,'wn')
 assert(h.impacts.length&&h.impacts[0].speed>52&&h.p.z>=-174)
 console.log("high speed impact",Math.round(h.impacts[0].speed*3.6))
}
