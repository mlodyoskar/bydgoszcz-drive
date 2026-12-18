import {Group,Vector3,Quaternion,Euler} from "three"
import {bonnet} from "../foot/traffic.js"
import {createAvatar} from "../people/avatar.js"
import {createSuit} from "../sokol/index.js"
import {createJetpack} from "../jetpack/index.js"
import {createCanopy} from "../skydive/index.js"
import {assemble} from "../car.js"
import {models} from "../models.js"
import {colorways} from "../coach.js"
import {createHelicopter} from "../helicopterModel.js"
import {makeJet} from "../jet.js"
import {distances,COLORS,formatDistance} from "./wire.js"

const labelHeight=[1.89,2.38,1.82,4.35,3.54,3.55,4.12,2.035]
const elevation=new Vector3(),view=new Vector3(),tilt=new Euler(),q=new Quaternion()
const modelId=kind=>kind===6?3:kind
function release(entry,env){
 if(entry.dispose){entry.dispose();return}
 const items=new Set()
 entry.mesh.traverse(o=>{
  if(o.geometry)items.add(o.geometry)
  if(o.isInstancedMesh)items.add(o)
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   if(!mat||items.has(mat))continue
   items.add(mat)
   for(const v of Object.values(mat)){
    if(v?.isTexture&&v!==env&&v!==mat.envMap&&!v.isRenderTargetTexture)items.add(v)
   }
  }
 })
 for(const x of items)x.dispose()
 entry.mesh.removeFromParent()
}
function mount(parent,env,d,id){
 const mesh=new Group()
 mesh.name=id===7?"Postać gracza":"Pojazd gracza"
 parent.add(mesh)
 if(id===7){
  const avatar=createAvatar(mesh,{d,remote:true})
  let canopy,jetpack,suit
  function pose(p,dt){
   const elapsed=p.paused?0:dt
   if(p.mode==="jetpack"&&p.suit){
    if(p.age<.14)avatar.update(p,elapsed)
    else avatar.hide()
    canopy?.hide();jetpack?.hide()
    suit??=createSuit(mesh,{remote:true,env})
    suit.update(p,elapsed)
    return
   }
   suit?.hide()
   avatar.update(p,elapsed)
   if(p.mode==="jetpack"){
    canopy?.hide()
    jetpack??=createJetpack(mesh,{remote:true,env})
    jetpack.update(p,elapsed,avatar.anchors)
    return
   }
   jetpack?.hide()
   if(p.mode==="freefall"||p.mode==="chute")canopy??=createCanopy(mesh,{remote:true})
   canopy?.update(p,elapsed,avatar.anchors)
  }
  return {id,mesh,pose,anchors:avatar.anchors,get nozzles(){return suit?.root.visible?suit.nozzles:jetpack?.nozzles},repair(){avatar.hide();canopy?.hide();jetpack?.hide();suit?.hide()},impact(){},
    dispose(){avatar.dispose();canopy?.dispose();jetpack?.dispose();suit?.dispose();mesh.removeFromParent()}}
 }
 let car,heli,jet
 if(id===4)jet=makeJet(mesh,env,d,true)
 else if(id===5)heli=createHelicopter(mesh,env,d)
 else{
  car=assemble(env,models[id])
  mesh.add(car.root)
 }
 let spin=0
 function pose(p,dt,t,wet,rain){
  const f=p.flight
  if(p.paused)dt=0
  p.wet=wet;p.raining=rain;p.recoil=0;p.throttle=p.injecting||p.acc>1?1:0
  p.contactY=[p.y,p.y,p.y,p.y];p.rpm=Math.min(7000,920+51*Math.abs(p.v))
  spin+=dt*p.v*2.7
  f.spin=spin
  q.setFromEuler(tilt.set(p.pitch,-p.a,p.flying?-p.bank:p.bank,"YXZ"))
  if(jet){jet.step(p,{q},dt,t,false);return}
  mesh.quaternion.copy(q)
  mesh.position.set(p.x,p.y+(heli?-.046*f.compression:.007),p.z)
  if(heli){heli.step(p,dt,t,0,true);return}
  car.m.paint.color.set(colorways[p.paint][1])
  if(p.winged)car.airStep(p,dt,t,false,false)
  else{
   car.step(p,dt)
   car.nitro(p,t,false)
   car.wipe(rain,t)
   car.driver.driver?.pose(p.steer)
   car.driver.driver?.occupied?.(!p.vacant)
   car.doors?.set?.(p.door||0,p.side||-1)
  }
 }
 function impact(p,h){
  if(car&&id<=2&&!p.flying)car.dent(p,h)
 }
 return {id,mesh,pose,impact,repair:()=>car?.repair?.()}
}
// Keep only nearby models in memory. An idle hidden vehicle can be reused
// when someone switches back, without touching the local player's meshes.
export function avatars({scene,d,env,player,net,camera}){
 const root=new Group(),slots=new Map(),pool=[]
 const labels=document.getElementById("mpTags")
 const measure=document.createElement("canvas").getContext("2d")
 measure.font="700 12px system-ui, sans-serif"
 root.name="Brda · współgracze";scene.add(root)
 function retire(model){
  if(!model)return
  model.repair()
  model.mesh.visible=false
  model.idle=performance.now()
  pool.unshift(model)
  while(pool.length>3)release(pool.pop(),env)
 }
 function acquire(id){
  const index=pool.findIndex(m=>m.id===id)
  return index===-1?mount(root,env,d,id):pool.splice(index,1)[0]
 }
 function remove(id,s){
  s.el.remove()
  retire(s.model);retire(s.park)
  slots.delete(id)
 }
 function add(peer){
  const el=document.createElement("div"),title=document.createElement("b"),info=document.createElement("span")
  el.style.setProperty("--peer",COLORS[peer.id-1])
  el.append(title,info);labels.appendChild(el)
  title.textContent=peer.name
  const s={el,info,peer,width:Math.min(145,measure.measureText(peer.name).width)}
  slots.set(peer.id,s)
  return s
 }
 function sync(){
  for(const [id,s] of slots)if(net.peers.get(id)!==s.peer||!net.sharing)remove(id,s)
  if(!net.sharing)while(pool.length)release(pool.pop(),env)
 }
 function step(now,dt,t){
  sync()
  while(pool.length&&now-pool.at(-1).idle>12000)release(pool.pop(),env)
  if(!net.sharing)return
  let created=false
  for(const peer of net.peers.values()){
   if(peer.id===net.id)continue
   const last=peer.track.last
   if(!last)continue
   const rangeToContact=distances(last,player)-.28*(Math.abs(last.v)+Math.abs(player.v))
   const proximity=Math.max(0,Math.min(1,(83-rangeToContact)/54))
   const p=peer.track.sample(now,false,proximity,net.now())
   if(!p)continue
   const s=slots.get(peer.id)||add(peer)
   if(s.p&&s.p.damage>p.damage+.034)s.model?.repair()
   if(p.onFoot&&p.mode==="ragdoll")p.support=bonnet(p,player)
   s.p=p
   const range=s.range=distances(p,player),id=modelId(p.kind)
   const site=p.parked,parkId=site?modelId(site.kind):-1
   const nearPark=site&&distances(site,player)<490
   if(s.park&&(s.park.id!==parkId||!nearPark)){retire(s.park);s.park=null}
   if(nearPark){
    s.park??=acquire(parkId)
    s.park.mesh.visible=true
    s.park.pose({...site,vacant:true,side:p.side,door:p.door,flight:{...site.flight}},dt,t,player.wet||0,!!player.raining)
   }
   // In a powered chase the two pilots can separate by 350 m in a second.
   // Keep the low-poly airborne suit and its trail visible across the river.
   const visible=range<(player.flying||p.flying?2050:p.suit?1320:485)&&now-peer.track.at<15000
   if(s.model&&(s.model.id!==id||(!visible&&range>2600))){
    retire(s.model);s.model=null
   }
   if(!visible){if(s.model)s.model.mesh.visible=false;s.el.hidden=true;continue}
   if(!s.model&&!created){s.model=acquire(id);created=true}
   if(!s.model){s.el.hidden=true;continue}
   // Briefly hide a perfectly overlapping spawn in the view through our cab.
   s.model.mesh.visible=p.onFoot||player.onFoot||range>1.8||p.kind!==player.vehicle
   if(!s.model.mesh.visible)continue
   if(range>160&&now-(s.last||0)<55)continue
   const step=s.last?Math.min(.11,(now-s.last)/1000):dt
   s.model.pose(p,step,t,player.wet||0,!!player.raining)
   s.last=now
  }
 }
 function project(){
  if(!slots.size)return
  camera.updateMatrixWorld()
  camera.getWorldDirection(view)
  const used=[]
  for(const s of [...slots.values()].sort((a,b)=>a.range-b.range)){
   const {el,p,range}=s
   el.hidden=true
   if(!p||!s.model?.mesh.visible||range>(p.flying||player.flying?1530:p.suit?935:385))continue
   elevation.set(p.x,p.y+(p.onFoot&&p.down?.94:labelHeight[p.kind]),p.z)
   if((p.x-camera.position.x)*view.x+(elevation.y-camera.position.y)*view.y+(p.z-camera.position.z)*view.z<=0)continue
   elevation.project(camera)
   const x=(1+elevation.x)*innerWidth*.5,y=(1-elevation.y)*innerHeight*.5
   if(elevation.z>1||x<35||x>innerWidth-35||y<38||y>innerHeight-65)continue
   const text=p.flight.crashed?"Wrak":p.paused?"Pauza":formatDistance(range)
   if(s.info.textContent!==text){
    s.info.textContent=text
    s.distanceWidth=measure.measureText(text).width+8
   }
   const small=innerWidth<=700,half=(s.width+(small?17:24+s.distanceWidth))*.5
   // Try the closest free slot first. Check *all* previously placed tags
   // after every displacement, keeping the arrow above the vehicle.
   let slot=null
   for(let row=0;row<5&&!slot;row++){
    const top=y-8-row*35
    if(top<34)break
    for(const offset of [0,half-12,12-half]){
     const cx=Math.max(half+4,Math.min(innerWidth-half-4,x+offset))
     if(top<Math.max(108,innerWidth*.024+90)&&(cx-half<(small?155:268)||cx+half>innerWidth-(small?205:385)))continue
     if(used.every(b=>Math.abs(cx-b.cx)>half+b.half+3||Math.abs(top-b.top)>=34)){
      slot={cx,half,top};break
     }
    }
   }
   if(!slot)continue
   used.push(slot)
   el.hidden=false
   el.style.setProperty("--pin",(x-slot.cx).toFixed(1)+"px")
   el.style.transform="translate3d("+slot.cx.toFixed(1)+"px,"+slot.top.toFixed(1)+"px,0) translate(-50%,-100%)"
  }
 }
 function impact(m){
  for(const sgn of [1,-1]){
   const id=sgn===1?m.a:m.b,slot=slots.get(id)
   if(id!==net.id)net.peers.get(id)?.track.strike(m,sgn===1,performance.now())
   if(!slot?.model||!slot.p||slot.p.epoch!==(sgn===1?m.epochA:m.epochB))continue
   const [dx,dy,dz]=sgn===1?m.armA:m.armB
   const target=slot.p.onFoot?slot.park:slot.model
   target?.impact(slot.p.parked||slot.p,{dx,dy,dz,speed:m.speed,kind:"auto",nx:m.nx*sgn,nz:m.nz*sgn})
  }
 }
 return {root,slots,step,project,sync,impact}
}
