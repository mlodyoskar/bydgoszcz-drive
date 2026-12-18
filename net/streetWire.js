import {walkSizeOK,walkSize,readWalkers,writeWalkers} from "./walkWire.js"
// One compact snapshot per nearby group, five times a second.
// Local offsets keep centimetre precision across the whole city.
const cars=30,lines=6,carLen=24,lineLen=16,base=16,lineBase=base+cars*carLen
const bytes=lineBase+lineLen*lines
const si=(x,k)=>Math.max(-32767,Math.min(32767,Math.round(x*k)))
export const streetPacket=b=>b instanceof ArrayBuffer&&(b.byteLength===bytes||walkSizeOK(b.byteLength-bytes))&&new Uint8Array(b)[1]===139
export function streetFrame(flow,center){
 const packet=new ArrayBuffer(bytes+(flow.people?walkSize(flow.people.walkers,center):0)),v=new DataView(packet)
 v.setUint8(1,139)
 v.setFloat32(8,center.x,true);v.setFloat32(12,center.z,true)
 for(let i=0;i<cars;i++){
  const p=flow.fleet[i],b=base+i*carLen
  if(!p?.group.visible||!p.s||Math.abs(p.x-center.x)>480||Math.abs(p.z-center.z)>480)continue
  v.setUint8(b,1+(p.braking?2:0)+(p.free?4:0)+(p.dir<0?8:0)+(p.indicator===1?16:p.indicator===-1?32:0))
  const a=Math.atan2(Math.sin(p.angle),Math.cos(p.angle))
  for(const [j,n] of [si(p.x-center.x,64),si(p.z-center.z,64),si(p.y,64),si(a,10000),
    si(p.vx,64),si(p.vz,64),si(p.spin,1000)].entries())v.setInt16(b+2+j*2,n,true)
  v.setUint32(b+16,p.s.segmentId,true);v.setFloat32(b+20,p.t,true)
 }
 for(let i=0;i<lines;i++){
  const h=flow.transit.pool[i],b=lineBase+i*lineLen
  if(!h?.active)continue
  v.setUint16(b,flow.transit.routes.indexOf(h.r)+1,true)
  v.setUint8(b+2,h.stop?1:0);v.setUint8(b+3,Math.round(h.open*255))
  v.setFloat32(b+4,h.t,true);v.setUint16(b+8,Math.round(h.speed*512),true)
  v.setUint16(b+10,Math.round(h.stay*1000),true);v.setFloat32(b+12,h.travel,true)
 }
 if(flow.people)writeWalkers(v,bytes,flow.people.walkers,center)
 return packet
}
export function readStreet(packet){
 if(!streetPacket(packet))return
 const v=new DataView(packet)
 const x=v.getFloat32(8,true),z=v.getFloat32(12,true)
 if(!(x>=-9050&&x<=14250&&z>=-9950&&z<=8950))return
 const fleet=[],services=[]
 for(let i=0;i<cars;i++){
  const b=base+i*carLen,bits=v.getUint8(b)
  if(!(bits&1))continue
  const get=off=>v.getInt16(b+off,true),t=v.getFloat32(b+20,true)
  if(!Number.isFinite(t)||Math.abs(t)>50000)return
  fleet[i]={x:x+get(2)/64,z:z+get(4)/64,y:get(6)/64,angle:get(8)/10000,
   vx:get(10)/64,vz:get(12)/64,spin:get(14)/1000,segment:v.getUint32(b+16,true),
   t,brake:!!(bits&2),indicator:bits&16?1:bits&32?-1:0,free:!!(bits&4),dir:bits&8?-1:1}
 }
 for(let i=0;i<lines;i++){
  const b=lineBase+i*lineLen,id=v.getUint16(b,true)-1
  if(id<0)continue
  const t=v.getFloat32(b+4,true),travel=v.getFloat32(b+12,true),speed=v.getUint16(b+8,true)/512
  if(!Number.isFinite(t+travel)||speed>31||Math.abs(t)>90000||Math.abs(travel)>120000)return
  services[i]={id,stop:!!v.getUint8(b+2),open:v.getUint8(b+3)/255,t,speed,stay:v.getUint16(b+10,true)*.001,travel}
 }
 const walkers=packet.byteLength===bytes?null:readWalkers(v,bytes,x,z)
 if(walkers===undefined)return
 return {id:v.getUint8(0),time:v.getUint32(4,true),x,z,fleet,services,walkers}
}
