import {applyRecoil} from "../people/impact.js"
import {validCode} from "./wire.js"
import {reach} from "./hulls.js"
import {launchSite,freeSpace,formation} from "./formation.js"
import {playerContacts} from "./contacts.js"
import {sharedTraffic} from "./streets.js"
import {sprint} from "./sprint.js"
import {breakData,applyBreak,batchLimit} from "./damage.js"
import {connection} from "./connect.js"
import {roomPanel} from "./panel.js"
import {avatars} from "./vehicles.js"
import {mapMarkers} from "./markers.js"
import {clamp} from "../util.js"

const signals=["Klakson","Jedziemy!","Poczekaj!","Jestem tutaj!","Dzięki!","Wracam"]
export function onlineDrive(context){
 const {d,gamepad,player,conditions,jump,pois}=context
 const net=connection({...context,mode:gamepad.mode,emit})
 const panel=roomPanel({...context,net,meet,signal})
 const cars=avatars({...context,net})
 const contacts=playerContacts({...context,net,cars})
 const race=sprint({...context,net,panel})
 const streets=sharedTraffic({...context,net})
 const debris=[]
 let lastBreak=-Infinity,solo
 let previousMap=0,follow=-1,share=null,lastHorn=-Infinity
 const maps=mapMarkers(net,pois,id=>{
   if(!id&&net.target){gamepad.map.close();gamepad.map.routeTo(pois[net.target.index]);return}
   panel.reveal(id)
 })
 function announce(s){
  if(panel.visible())panel.problem(s)
  else if(gamepad.mode()==="drive")gamepad.toast(s)
 }
 function signal(index){
  if(!net.active||performance.now()-lastHorn<1250)return
  lastHorn=performance.now()
  net.send({t:"signal",index})
 }
 function meet(peer,joining=false){
  const q=peer?.track.last
  if(!q||!net.active)return false
  const seat=joining?net.id:2
  const a=q.a,fx=Math.sin(a),fz=-Math.cos(a)
  const clear=(x,z)=>freeSpace(net,x,z,player.vehicle||0)
  let arrival
  const headroom=q.flying?Math.max(0,q.flight.agl):0
  if(q.flying&&headroom>22&&!q.flight.crashed){
   for(const [dist,lateral] of formation(seat,true,q.kind===4)){
    const x=clamp(q.x-fx*dist-fz*lateral,-8750,13950),z=clamp(q.z-fz*dist+fx*lateral,-9650,8650)
    if(!freeSpace(net,x,z,q.kind===4?4:5,true))continue
    gamepad.fly({heli:q.kind!==4,air:true,x,z,a,height:Math.max(48,headroom),speed:clamp(q.v,85,229)})
    gamepad.toast("W locie obok · "+peer.name)
    return true
   }
   return false
  }
  // Prefer an open spot facing the leader, with room for both to drive off.
  for(const [length,side] of formation(seat)){
   const x=q.x-fx*length-fz*side,z=q.z-fz*length+fx*side
   const site={x,z,a:length<0?a+Math.PI:a,vehicle:player.vehicle}
   if(clear(x,z)&&d.clearPose(site,1)){arrival=site;break}
  }
  if(!arrival)for(const offset of [16,34,-26,68]){
   const site=d.safe(q.x-fx*offset,q.z-fz*offset,{a})
   if(site&&clear(site.x,site.z)){arrival=site;break}
  }
  if(!arrival)return false
  if(player.flying)gamepad.ground()
  gamepad.map.cancel()
  jump(arrival.x,arrival.z,arrival.a,arrival)
  gamepad.toast("W pobliżu · "+peer.name)
  return true
 }
 let lastSpace=-Infinity,retries=0
 function makeSpace(m){
  if(m.epoch!==net.epoch||player.onFoot||player.flying||m.kind!==(player.vehicle||0)||Math.abs(player.v)>.4)return
  const now=performance.now()
  if(now-lastSpace>1800)retries=0
  if(++retries>4)return
  lastSpace=now
  const {x,z,a,y}=player
  const allowed=(X,Z)=>Math.hypot(X-m.x,Z-m.z)>reach[m.kind]+reach[m.other]+.45&&freeSpace(net,X,Z,m.kind)
  if(allowed(x,z))return
  const surface=d.surface(x,z)
  let q
  if(surface.runway){
   for(const [dist,side] of formation(net.id)){
    const X=x-dist*Math.sin(a)+side*Math.cos(a),Z=z+dist*Math.cos(a)+side*Math.sin(a)
    const p={x:X,z:Z,a,vehicle:m.kind}
    if(allowed(X,Z)&&d.surface(X,Z).runway&&d.clearPose(p)){q=p;break}
   }
  }
  q??=d.safe(x,z,{a,y,vehicle:m.kind,allowed})
  if(q&&Math.hypot(q.x-x,q.z-z)<120)jump(q.x,q.z,q.a,q)
 }
 function apply(m){
  if(conditions.current()!==m.weather){
   const w=conditions.select(m.weather,false,true)
   if(m.t!=="hello")announce("Pogoda · "+w)
  }
  const id=m.target?.index??null
  if(id!==share&&id!==null)announce("Zbiórka · "+pois[id].name)
  share=id
 }
 function emit(m){
  switch(m.t){
   case "fall":
    if(player.onFoot&&m.epoch===net.epoch&&Math.abs(net.now()-m.time)<1150&&
       Math.hypot(player.x-m.event.x,player.z-m.event.z)<8&&context.foot?.hit(m.event)){
     net.tick(performance.now(),true)
    }
    break
   case "brush":
    if(!player.onFoot&&m.epoch===net.epoch&&Math.abs(net.now()-m.time)<1150){
     applyRecoil(player,m)
     gamepad.personImpact(m)
     net.tick(performance.now(),true)
    }
    break
   case "space":makeSpace(m);break
   case "hit":contacts.apply(m);break
   case "strike":contacts.witness(m);break
   case "break":{
    for(const fields of m.items||[m.item]){
     const hit=applyBreak(d,context.wrecks,player,fields)
     if(!hit)continue
     if(hit.range<90){
      context.flow.people?.commotion(hit)
      gamepad.collision({...hit,speed:hit.speed/(1+hit.range*.116)})
      if(hit.range<72)context.fx.impact({...hit,online:true,nx:-hit.ix,nz:-hit.iz})
     }
    }
    break
   }
   case "say":panel.chat.receive(m);break
   case "slow":panel.chat.again();break
   case "street":streets.assign(m.source);break
   case "flow":streets.receive(m);break
   case "bump":streets.bump(m);break
   case "ped":streets.pedestrian(m);break
   case "status":
    if(m.phase!=="live"){streets.assign(0);contacts.reset()}
    if(m.phase==="idle"){
      follow=-1;share=null;race.update();debris.length=0
      if(solo){context.switchScenery(solo);solo=null}
    }
    cars.sync();panel.status(m)
    if(m.phase==="retry"&&!panel.visible())gamepad.toast("Utracono połączenie · ponawiam…")
    break
   case "hello":
    if(!m.again)solo=context.switchScenery()
    for(const e of m.broken||[])applyBreak(d,context.wrecks,player,e,true)
    apply(m)
    if(!m.create&&!m.again){context.garage.onlinePaint(net.id);follow=m.leader;panel.close()}
    race.update(m.race)
    if(m.again)announce("Połączenie przywrócone")
    panel.paint()
    break
   case "first":
    if(follow===m.peer.id){follow=-1;if(!meet(m.peer,true))announce("Dołączono do pokoju")}
    break
   case "joined":
   case "left":
    cars.sync();panel.paint();race.paint()
    if(!m.resume&&!panel.visible()){
     const who=m.player||m.peer
     if(who)announce(who.name+(m.t==="joined"?" dołącza do gry":" opuszcza pokój"))
    }
    break
   case "race":race.update(m);break
   case "settings":apply(m);panel.paint();break
   case "signal":{
    const source=net.peers.get(m.id)
    if(!source)return
    if(m.index===0)gamepad.horn?.(source.track.last)
    announce((m.id===net.id?"Ty":source.name)+" · "+signals[m.index])
    break
   }
  }
 }
 conditions.policy(index=>{
   if(!net.sharing)return true
   if(!net.hosting){announce("Pogodę ustawia gospodarz");return false}
   net.send({t:"weather",index});return true
 })
 function step(now,dt,time){
   if(net.phase==="idle")return
   if(net.sharing){streets.step(now,dt);cars.step(now,dt,time);race.step();contacts.begin(now,dt)}
   if(gamepad.mode()!=="drive")net.tick(now)
   if(gamepad.mode()==="map"&&now-previousMap>260){gamepad.map.redraw();previousMap=now}
   panel.step(now)
 }
 function after(now){
   if(!net.sharing)return
   cars.project();net.tick(now)
   if(debris.length&&now-lastBreak>=112&&net.send({t:"break",items:debris.slice(0,batchLimit)})){
    debris.splice(0,batchLimit);lastBreak=now
   }
 }
 const code=location.hash.slice(1)
 if(window.__driveInvite){
  const v=window.__driveInvite;delete window.__driveInvite
  requestAnimationFrame(()=>panel.invite(v))
 }else if(!__BRDA_LOCAL__&&code==="online"){
  requestAnimationFrame(panel.open)
 }else if(validCode(code)){
  requestAnimationFrame(()=>panel.invite({code,name:"Gracz "+(10+Math.floor(Math.random()*90))}))
 }
 function broken(h){if(net.active&&debris.length<batchLimit*3)debris.push(breakData(h))}
 return {net,cars,race,streets,launchSite:opts=>launchSite(net,opts),constrain:contacts.constrain,chat:panel.chat.show,open:panel.open,step,after,signal,broken,...maps}
}
