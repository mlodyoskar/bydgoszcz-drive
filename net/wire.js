// Shared by the game and the room server. All coordinates are in game metres.
export const PROTOCOL="brda.2", CAPACITY=16, WIDTH=80
export const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
export const validCode=v=>typeof v==="string"&&/^[A-HJ-NP-Z2-9]{10}$/.test(v)
export const pretty=v=>v.slice(0,5)+"–"+v.slice(5)
export function normalizeCode(raw){
 const s=String(raw).trim().split("#").pop().replace(/[\s–-]/g,"").toUpperCase()
 return validCode(s)?s:""
}
export function normalizeName(raw){
 return typeof raw!=="string"?"":[...raw.slice(0,72).normalize("NFC").replace(/[^\p{L}\p{N}_. -]/gu,"").trim().replace(/\s+/g," ")].slice(0,16).join("").trim()
}
export function chatText(raw){
 if(typeof raw!=="string")return ""
 return [...raw.slice(0,320).normalize("NFC").replace(/\s+/gu," ").replace(/[\p{Cc}\p{Cf}]/gu,"").trim()].slice(0,140).join("")
}
export function uniqueName(people,name){
 const used=new Set(people.map(v=>v.name.toLowerCase()))
 for(let i=1;i<=CAPACITY;i++){
  const n=i===1?name:[...name].slice(0,15-String(i).length).join("")+" "+i
  if(!used.has(n.toLowerCase()))return n
 }
}
export const kindOf=p=>!p.flying?p.vehicle||0:p.winged?6:p.helicopter?5:4
export const VEHICLES=["Brda GT","Brda Trail","Brda RS","Koparka KX","Brda Aero","Brda Heli","KX Aero"]
export const COLORS=["#66f3c8","#ffbe66","#91b7ff","#ff8eb2","#c9a0ff","#b8ea72","#ff8869","#63e5ff",
 "#ffc5e8","#e2df71","#55d2a4","#b5ccff","#ffa0a1","#b2e4a6","#ccb5fd","#ffdbad"]
export function randomString(n){
 return Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>alphabet[x&31]).join("")
}
export function encodeAuth(payload){
 const data=String.fromCharCode(...new TextEncoder().encode(JSON.stringify(payload)))
 return "join."+btoa(data).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"")
}
export function decodeAuth(header){
 if(!header||header.length>640)return null
 const [v,s,extra]=header.split(/,\s*/)
 if(v!==PROTOCOL||!s?.startsWith("join.")||extra)return null
 try{
  const data=atob(s.slice(5).replace(/-/g,"+").replace(/_/g,"/"))
  const value=JSON.parse(new TextDecoder().decode(Uint8Array.from(data,c=>c.charCodeAt(0))))
  if(!value||!validCode(value.code)||!normalizeName(value.name)||typeof value.id!=="string"||!/^[A-HJ-NP-Z2-9]{26}$/.test(value.id))return null
  return {code:value.code,id:value.id,name:normalizeName(value.name),auth:typeof value.auth==="string"?value.auth:"",
    ...(value.scenery===1?{scenery:1}:{}),resume:value.resume===true,weather:Number.isInteger(value.weather)&&value.weather>=0&&value.weather<=4?value.weather:0}
 }catch{return null}
}
// A fixed length pose keeps relaying predictable even with the whole room
// flying. Only the server stamps the sender and clock. Angles wrap at pi.
const i16=x=>Math.round(Math.max(-32767,Math.min(32767,x||0)))
const unit=x=>Math.round(Math.max(0,Math.min(1,x||0))*255)
// Controls for aircraft and suspension poses for road cars are mutually
// exclusive. The optional marker leaves older car packets unambiguous.
const suspensionTag=0x5dca
function readRide(b,id){
 if(id>2||b.getUint16(62,true)!==suspensionTag)return null
 const component=(i,max)=>Math.max(-max,Math.min(max,b.getInt16(i,true)*.00001))
 return {id,pitch:component(64,.08),roll:component(66,.114),heave:component(68,.148),
         travel:[component(70,.16),component(72,.16),component(74,.16),component(76,.16)]}
}
const angle=x=>i16(Math.atan2(Math.sin(x),Math.cos(x))*10000)
export function encodePose(p,paint=0,epoch=0,paused=false,ack=0){
 const f=p.flight||{},buffer=new ArrayBuffer(WIDTH),b=new DataView(buffer)
 b.setUint8(1,kindOf(p));b.setUint8(2,paint)
 b.setUint8(3,(p.hand?1:0)|(p.brake?2:0)|(p.air?4:0)|(paused?8:0)|(f.crashed?16:0)|(f.light?32:0)|(f.onGround?64:0)|(p.injecting?128:0))
 // Before stamping, the clock field acknowledges the last applied impact.
 b.setUint32(4,ack,true)
 b.setUint8(8,epoch)
 b.setUint8(9,unit(p.boost));b.setUint8(10,unit(p.damage));b.setUint8(11,unit(p.skid))
 for(const [i,n] of [p.x,p.y,p.z].entries())b.setFloat32(12+i*4,n,true)
 for(const [i,n] of [p.vx,p.vy,p.vz,p.v].entries())b.setInt16(24+i*2,i16(n*64),true)
 for(const [i,n] of [p.a,p.pitch,p.bank,p.steer].entries())b.setInt16(32+i*2,angle(n),true)
 for(const [i,n] of [p.omega*1000,p.acc*64,p.lat*64,p.armHeight*30000,p.bump*15000,p.suspension*15000,p.spin*64,f.agl*8].entries())
  b.setInt16(40+i*2,i16(n),true)
 for(const [i,n] of [f.thrust,f.gear,f.morph,p.rotor,f.compression,f.brake,f.flaps,f.collective].entries())
  b.setUint8(56+i,unit(n))
 for(const [i,n] of [f.roll,f.elevator,f.rudder,f.cyclicX,f.cyclicZ,f.slip,f.aoa,p.slip].entries())
  b.setInt16(64+i*2,i16(n*10000),true)
 const ride=p.ridePose
 if(ride&&ride.id===b.getUint8(1)&&ride.id<3){
  b.setUint16(62,suspensionTag,true)
  b.setInt16(64,i16(ride.pitch*1e5),true)
  b.setInt16(66,i16(ride.roll*1e5),true)
  b.setInt16(68,i16(ride.heave*1e5),true)
  for(let i=0;i<4;i++)b.setInt16(70+i*2,i16(ride.travel[i]*1e5),true)
 }
 return buffer
}
export function poseOK(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength!==WIDTH)return false
 const b=new DataView(buffer),x=b.getFloat32(12,true),y=b.getFloat32(16,true),z=b.getFloat32(20,true)
 return b.getUint8(1)<=6&&b.getUint8(2)<8&&x>=-9050&&x<=14250&&y>=-40&&y<=2250&&z>=-9950&&z<=8950
}
export function stamp(buffer,id,now){
 const b=new DataView(buffer)
 b.setUint8(0,id);b.setUint32(4,now,true)
 return buffer
}
export function readPose(buffer){
 const b=new DataView(buffer),i=k=>b.getInt16(k,true),u=k=>b.getUint8(k)/255
 const kind=b.getUint8(1),flags=b.getUint8(3),ridePose=readRide(b,kind)
 return {id:b.getUint8(0),kind,paint:b.getUint8(2),stamp:b.getUint32(4,true),epoch:b.getUint8(8),
  ridePose,vehicle:kind===6?3:kind,flying:kind>=4,winged:kind===6,helicopter:kind===5,
  hand:!!(flags&1),brake:!!(flags&2),air:!!(flags&4),paused:!!(flags&8),injecting:!!(flags&128),
  x:b.getFloat32(12,true),y:b.getFloat32(16,true),z:b.getFloat32(20,true),
  vx:i(24)/64,vy:i(26)/64,vz:i(28)/64,v:i(30)/64,
  a:i(32)/10000,pitch:i(34)/10000,bank:i(36)/10000,steer:i(38)/10000,
  omega:i(40)/1000,acc:i(42)/64,lat:i(44)/64,armHeight:i(46)/30000,bump:i(48)/15000,
  suspension:i(50)/15000,spin:i(52)/64,slip:i(78)/10000,boost:u(9),damage:u(10),skid:u(11),rotor:u(59),
  flight:{crashed:!!(flags&16),light:!!(flags&32),onGround:!!(flags&64),agl:i(54)/8,
   thrust:u(56),gear:u(57),morph:u(58),compression:u(60),brake:u(61),flaps:ridePose?0:u(62),collective:ridePose?0:u(63),
   roll:ridePose?0:i(64)/10000,elevator:ridePose?0:i(66)/10000,rudder:ridePose?0:i(68)/10000,
   cyclicX:ridePose?0:i(70)/10000,cyclicZ:ridePose?0:i(72)/10000,
   slip:ridePose?0:i(74)/10000,aoa:ridePose?0:i(76)/10000}}
}
export const distances=(p,v)=>Math.hypot(p.x-v.x,p.y-v.y,p.z-v.z)
export const formatDistance=n=>n<999.5?Math.round(n)+" m":(n/1000).toFixed(1).replace(".",",")+" km"
