import * as T from "three"
import {start,finish} from "./course.js"
import {runway} from "../strip.js"

// Instanced steel trusses, lane boards, overhead lamps, chequered line.
export function courseGates(scene,d){
 const root=new T.Group()
 root.name="Sprint EPBY"
 scene.add(root)
 const origin=runway.position(start)
 root.position.set(origin.x,d.drawY(origin.x,origin.z),origin.z)
 root.rotation.y=-runway.a
 const ground=(s,x)=>{
  const q=runway.position(start+s,x)
  return d.drawY(q.x,q.z)+.074-root.position.y
 }
 const shapes=[],lights=[]
 function box(x,y,z,w,h,b,color,angle=0){shapes.push({x,y,z,w,h,b,color,angle})}
 function sign(s,x,y,w,h,label,checker=false){
  const c=document.createElement("canvas")
  c.width=checker?1024:512;c.height=192
  const p=c.getContext("2d"),W=c.width,H=c.height
  p.fillStyle="#101f2a";p.fillRect(0,0,W,H)
  p.fillStyle="#6ef3cb";p.fillRect(0,H-11,W,11)
  for(const side of [0,1]){
   const n=checker?4:1
   for(let j=0;j<4;j++)for(let i=0;i<n;i++){
    p.fillStyle=(j+i)%2?"#f8f6e8":"#182229"
    p.fillRect((side?W-45*n:0)+i*45,j*45,45,45)
   }
  }
  p.font="italic 900 "+(checker?145:107)+"px Arial"
  p.fillStyle="#f1faf6";p.textBaseline="middle";p.textAlign="center";p.fillText(label,W/2,H*.49,W-(checker?408:108))
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
  panel.position.set(x,y,-s);root.add(panel)
 }
 function gate(s,final){
  const y=ground(s,0)
  for(const side of [-1,1]){
   const x=side*30.4
   for(const v of [-.42,.42]){
    box(x+v,y+4,-s,.17,9.3,.55,0x35444a)
    for(let i=0;i<8;i++)box(x,y+.5+i,-s,.105,1.3,.25,0xabb7b5,v*1.65)
   }
   box(x,y+1,-s,1.65,2.7,1.6,0x151d27)
   box(x,y+1.9,-s,1.68,.17,1.64,0x39e3b2)
  }
  for(const h of [6.9,8.5])box(0,y+h,-s,61.86,.19,.56,0x414f54)
  for(let i=0;i<60;i++)box(i-29.5,y+7.7,-s,.11,1.93,.32,0xc0c7c3,(i%2?.54:-.54))
  box(0,y+7.7,-s+.28,60,1.59,.18,0x152434)
  box(0,y+6.97,-s+.39,60,.089,.065,0x70f9ce)
  for(const x of [-24,-12,0,12,24]){
   sign(s-.44,x,y+7.7,9.4,1.68,final?"META":"SPRINT",true)
   if(final)continue
   box(x,y+5.88,-s,4.2,1.69,.55,0x111a22)
   const cluster=[]
   for(let k=-1;k<=1;k++){
    const lamp=new T.Mesh(bulb,new T.MeshBasicMaterial({color:0x402835}))
    lamp.position.set(x+1.25*k,y+5.92,-s+.35)
    root.add(lamp);cluster.push(lamp)
   }
   lights.push(cluster)
  }
 }
 const bulb=new T.CircleGeometry(.443,20)
 gate(23,false);gate(finish-start,true)
 for(const s of [250,500,750,900]){
  for(const side of [-1,1]){
   const x=side*28.5,y=ground(s,x)
   box(x,y+1.1,-s,.12,2.6,.15,0x718078)
   box(x,y+1.9,-s,3.98,1.55,.18,0x17342e)
   sign(s-.11,x,y+1.9,3.95,1.52,String(1000-s)+" m")
  }
 }
 for(let i=0;i<80;i++){
  const x=(i-39.5)*.75
  for(let j=-1;j<2;j++){
   const s=1000+j*.75
   box(x,ground(s,x)+.04,-s,.752,.064,.75,(i+j)%2?0x162028:0xf6f9ee)
  }
  box(x,ground(3.35,x)+.036,-3.35,.752,.06,.24,0xfbf9ed)
 }
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.65,metalness:.18}),shapes.length)
 const tmp=new T.Object3D(),color=new T.Color()
 shapes.forEach(({x,y,z,w,h,b,color:tint,angle},i)=>{
  tmp.position.set(x,y,z);tmp.scale.set(w,h,b);tmp.rotation.z=angle;tmp.updateMatrix()
  batch.setMatrixAt(i,tmp.matrix);batch.setColorAt(i,color.set(tint))
 })
 batch.receiveShadow=true;root.add(batch)
 let current=-1
 function step(ms){
  const num=ms>=0?4:Math.max(0,4-Math.ceil(-ms/1000))
  if(num===current)return
  current=num
  for(const lamps of lights)lamps.forEach((lamp,i)=>lamp.material.color.set(num===4?0x60ffd0:i<num?0xff3225:0x53333d))
 }
 return {show:on=>{root.visible=on},step}
}
