import {runway} from "../strip.js"
import {pads} from "../helipads.js"
import {CAPACITY} from "./wire.js"
import {reach} from "./hulls.js"

export function freeSpace(net,x,z,kind,air=false){
 for(const peer of net.peers.values()){
  const p=peer.track.last
  if(!p||peer.id===net.id)continue
  if(air!==!!(p.flying&&p.flight.agl>22))continue
  if(Math.hypot(p.x-x,p.z-z)<reach[kind]+reach[p.kind]+.28)return false
  if(p.parked&&Math.hypot(p.parked.x-x,p.parked.z-z)<reach[kind]+reach[p.parked.kind]+.28)return false
 }
 return true
}
// A stable first choice per seat also separates simultaneous starts before
// any of their first position packets have arrived. Prefer the normal spot
// during solo play. Explicit in-flight coordinates and KX morphs stay exact.
export function launchSite(net,opts){
 if(!net.active||net.peers.size<2||opts.winged||opts.air||opts.x!=null||opts.z!=null)return opts
 for(let j=0;j<CAPACITY*2;j++){
  const i=(net.id-1+j)%(CAPACITY*2)
  if(opts.heli){
   const pad=pads[opts.pad]||pads[0]
   if(!i){
    if(freeSpace(net,pad.x,pad.z,5))return opts
    continue
   }
   const ring=Math.floor((i-1)/8)
   const theta=pad.a+((i-1)%8+ring*.5)*Math.PI/4
   const x=pad.x+(31+ring*24)*Math.sin(theta),z=pad.z-(31+ring*24)*Math.cos(theta)
   if(freeSpace(net,x,z,5,true))return {...opts,air:true,x,z,a:pad.a,height:65+ring*9}
  }else{
   const row=Math.floor(i/3),side=[0,17,-17][i%3]
   const u=opts.approach?-1430-row*40:row<6?114-18*row:132+18*(row-6)
   const q=runway.position(u,side)
   if(freeSpace(net,q.x,q.z,4,!!opts.approach))return {...opts,...q}
  }
 }
 return opts
}

export function* formation(id,air=false,fast=false){
 const step=air?22:7
 const dist=air?fast?75:33:11
 for(let i=0;i<32;i++){
  const idx=((id+CAPACITY-2)%CAPACITY+i)%32
  const side=(air?[1,-1,2,-2]:[.12,-.88,1.12,-1.88])[idx%4]
  yield [dist+Math.floor(idx/4)*step,side*step]
 }
 if(!air)for(const d of [8,16,23,30,39,50,-10,-15])for(const w of [0,3.8,-3.8,6,-6])yield [d,w]
}
