import {strict as assert} from 'node:assert'
import {Scene,Box3} from 'three'
import {heliShape} from '../helicopterModel.js'
import {startDive,deploy,fold,fly,createCanopy} from './index.js'

const rates=[20,30,60,90,120,144,240]
const close=(v,expected,tol)=>assert(Math.abs(v-expected)<tol,v+' ≈ '+expected)
function hop(hz,options,fall,keys,tail=6){
 const p={x:22,z:3,y:900},dt=1/hz
 startDive(p,options)
 const step=(input,agl=Infinity)=>{
  fly(p,input,dt,agl)
  assert(Number.isFinite(p.vx+p.vy+p.vz+p.a+p.speed))
 }
 for(let i=0;i<hz*fall;i++)step({})
 const free=p.vy
 assert.equal(p.mode,'freefall')
 assert(deploy(p));assert(!deploy(p))
 let loss=0,prior=0
 for(let i=0;i<hz*tail;i++){
  step(keys)
  loss-=p.vy*dt
  assert(p.open>=prior&&p.open<=1)
  prior=p.open
 }
 assert.equal(p.mode,'chute')
 assert.equal(p.open,1)
 assert.equal(p.x,22);assert.equal(p.z,3);assert.equal(p.y,900)
 return {p,free,loss,step}
}
for(const hz of rates){
 const heli={a:0,helicopter:true,vx:4,vz:3,vy:0}
 const normal=hop(hz,heli,12,{})
 assert(normal.free< -47&&normal.loss<63)
 close(normal.p.speed,11.4,.001);close(normal.p.vy,-3.48,.001)
 const vertical=startDive({},{...heli})
 let y=1000
 for(let k=0;k<hz*15;k++){fly(vertical,{dive:true},1/hz);y+=vertical.vy/hz}
 assert(vertical.dive>.999&&vertical.vy< -81&&vertical.vy> -85&&y>155)
 const brakeDive={...vertical}
 for(let k=0;k<2*hz;k++)fly(brakeDive,{down:1,dive:true},1/hz)
 assert(brakeDive.vy> -50&&brakeDive.dive<.001)
 const down=vertical.vy
 assert(deploy(vertical));assert.equal(vertical.vy,down)
 for(let k=0;k<hz*3;k++){fly(vertical,{dive:true},1/hz);y+=vertical.vy/hz}
 assert(y>55&&vertical.open===1&&vertical.dive===0&&vertical.vy> -4)
 assert(fold(vertical))
 fly(vertical,{dive:true},.2)
 assert.equal(vertical.dive,0)
 fly(vertical,{dive:true},1)
 assert(vertical.dive>.94&&vertical.vy< -13)
 const boost=hop(hz,{a:1,v:274},0,{up:1}).p
 const slow=hop(hz,{a:1,v:274},0,{down:1}).p
 close(slow.speed,3.9,.001);close(boost.speed,18,.001)
 assert(slow.vy>normal.p.vy&&normal.p.vy>boost.vy)
 // Folding and opening are both reversible, including in the first
 // half-second, and neither edit the three axes of velocity on a key press.
 const toggle=hop(hz,heli,1,{})
 const body=toggle.p
 for(let cycle=0;cycle<4;cycle++){
  const before=[body.vx,body.vy,body.vz,body.open]
  assert(fold(body));assert(!fold(body))
  assert.equal(body.mode,'freefall')
  assert.deepEqual([body.vx,body.vy,body.vz,body.open],before)
  for(let i=0;i<hz*1.5;i++)toggle.step({})
  assert.equal(body.open,0);assert(body.vy< -15.7)
  const descent=body.vy
  assert(deploy(body));assert.equal(body.vy,descent)
  for(let i=0;i<hz*2;i++)toggle.step({})
  assert.equal(body.open,1);assert(body.vy> -4)
 }
 assert(fold(body))
 fly(body,{},.19)
 const partial=body.open
 assert(partial>.5&&partial<.7);assert(deploy(body))
 assert.equal(body.open,partial)
 fly(body,{},.09)
 assert(body.open>partial&&body.open<1);assert(fold(body))
 fly(body,{},.68)
 assert.equal(body.open,0)
 const armed=startDive({},heli)
 assert(deploy(armed));armed.deploySound=true
 fly(armed,{},.032)
 assert(fold(armed)&&!armed.deploySound)
 fly(armed,{},2)
 assert.equal(armed.open,0);assert(armed.vy< -14)
 const left=hop(hz,heli,1,{turn:-1},3).p
 const right=hop(hz,heli,1,{turn:1},3).p
 assert(left.bank<0&&right.bank>0)
 close(left.a,-right.a,.0001)
 for(let i=0;i<5*hz;i++)normal.step({up:1},.74)
 assert(normal.p.speed<2.8&&normal.p.vy> -1.6&&normal.p.vy< -1.2)
 // Pulling just before impact must not cancel an already fast descent.
 const last=startDive({},heli)
 for(let i=0;i<12*hz;i++)fly(last,{},1/hz)
 assert.equal(last.rotorWait,0)
 assert(deploy(last))
 fly(last,{},.23,9)
 assert(last.open>0&&last.vy< -42)
 const jet=startDive({},{a:1,v:277,vy:-66})
 assert(jet.vy===-24&&jet.speed<72)
 assert(deploy(jet))
 fly(jet,{},1/hz)
 assert(jet.open>0)
}
const scene=new Scene()
// Press deploy at ejection, including in a descending, banked helicopter.
// Compare the actual moving pilot chute and lines with the lowest point of
// the tilted disk. Include the unattended aircraft's climb from foot/driver.
const fast=createCanopy(scene,{remote:true})
for(const [vy,bank,pitch] of [[0,0,0],[-4,.45,0],[-12.556,0,0],[-12.556,.566,.375],[15.7,.45,.34]]){
 const s={x:0,y:-.92,z:0}
 startDive(s,{helicopter:true,vy,bank,pitch})
 assert(deploy(s))
 assert.equal(s.mode,'chute')
 const wait=s.rotorWait
 const tilt=Math.hypot(bank,pitch)
 const rim=heliShape.hub.y*Math.cos(tilt)-heliShape.rotorRadius*Math.sin(tilt)
 let separation=Infinity
 for(let k=1;k<=180&&s.open<1;k++){
  const t=k/90
  fly(s,{down:1},1/90)
  s.y+=s.vy/90
  if(t<wait)assert.equal(s.open,0)
  fast.update(s,1/90)
  const low=rim+Math.max(-4,Math.min(12,vy))*t+.975*t*t
  for(const mesh of fast.root.children.slice(1)){
   if(!mesh.visible)continue
   const g=mesh.geometry,p=g.attributes.position
   const n=Math.min(p.count,g.drawRange.count)
   for(let j=0;j<n;j++)separation=Math.min(separation,low-s.y-p.getY(j))
  }
 }
 assert(Number.isFinite(separation)&&separation>1,'Wirnik zbyt blisko czaszy')
 assert.equal(s.open,1)
 fast.hide()
}
fast.dispose()
for(const remote of [false,true]){
 const chute=createCanopy(scene,{remote})
 const s={x:0,y:0,z:0,a:0,v:94}
 startDive(s)
 chute.update(s,.03)
 assert(chute.root.visible)
 deploy(s)
 for(let i=0;i<=36;i++){
  s.open=i/36
  chute.update(s,1/30)
  for(const m of chute.root.children){
   if(!m.visible)continue
   const g=m.geometry
   if(Number.isFinite(g.drawRange.count))assert(g.drawRange.count<=g.attributes.position.count)
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  }
 }
 const bounds=new Box3().setFromObject(chute.root,true)
 assert(bounds.max.x-bounds.min.x>7&&bounds.max.y<7.3)
 if(remote)Object.assign(s,{mode:'swim',y:-1.7,waterY:-.3})
 else Object.assign(s,{mode:'walk',y:-.3})
 chute.update(s,.6);assert(chute.root.visible)
 close(chute.root.position.y,-.3,.001)
 chute.update(s,.51);assert(!chute.root.visible)
 chute.dispose()
 assert(!scene.children.length)
}
console.log('Spadochron · 7 częstotliwości, nurkowanie, zwijanie w locie, ponowne otwarcie, wirnik, późne otwarcie, sterowanie, flara, lądowanie i wodowanie')
