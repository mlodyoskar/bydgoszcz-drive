// Shared by the game and the room server. All coordinates are in game metres.
export const PROTOCOL="brda.3", CAPACITY=16, WIDTH=80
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
export const kindOf=p=>p.onFoot?7:!p.flying?p.vehicle||0:p.winged?6:p.helicopter?5:4
export const VEHICLES=["Brda GT","Brda Trail","Brda RS","Koparka KX","Brda Aero","Brda Heli","KX Aero","Pieszo"]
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
 if(p.onFoot){writePerson(b,p);return buffer}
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
 const kind=b.getUint8(1)
 if(kind===7){
  const k=b.getUint8(56)
  if(b.getUint8(9)>=actions.length||b.getUint8(10)>3||k>6&&k!==255)return false
  if(k!==255){
   const X=b.getFloat32(60,true),Y=b.getFloat32(64,true),Z=b.getFloat32(68,true)
   if(!(X>=-9050&&X<=14250&&Y>=-40&&Y<=2250&&Z>=-9950&&Z<=8950))return false
  }
  if(!Number.isFinite(b.getFloat32(48,true)))return false
 }
 return kind<=7&&b.getUint8(2)<8&&x>=-9050&&x<=14250&&y>=-40&&y<=2250&&z>=-9950&&z<=8950
}
export function stamp(buffer,id,now){
 const b=new DataView(buffer)
 b.setUint8(0,id);b.setUint32(4,now,true)
 return buffer
}
export function readPose(buffer){
 const b=new DataView(buffer),i=k=>b.getInt16(k,true),u=k=>b.getUint8(k)/255
 const kind=b.getUint8(1),flags=b.getUint8(3),ridePose=readRide(b,kind)
 if(kind===7)return readPerson(b,flags,i,u)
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
// For a pedestrian reuse the suspension and flight-control bytes. The
// independently parked vehicle stays visible as its owner walks away.
const actions=["idle","walk","run","jump","land","wade","swim","freefall","chute","enter","exit","climb","ragdoll","recover","jetpack"]
function writePerson(b,p){
 const s=p.person||p,q=p.parked
 b.setUint8(9,Math.max(0,actions.indexOf(s.mode)))
 b.setUint8(10,p.vehicle||0)
 b.setUint8(11,(s.grounded?1:0)|(s.wet?2:0)|(s.side>0?4:0)|(s.shield>0?8:0)|(s.vault?16:0)|(s.lip&&s.mode==="climb"?32:0)|(s.overWater?64:0)|(s.mode==="jetpack"&&s.suit?128:0))
 b.setInt16(36,angle(s.bank||0),true)
 b.setUint16(38,Math.min(65535,(s.age||0)*1000),true)
 b.setUint8(40,unit(s.open));b.setUint8(41,unit(s.flare));b.setUint8(42,unit(s.progress));b.setUint8(43,unit(s.door))
 b.setUint16(44,Math.min(65535,Math.max(0,(s.agl||0)*16)),true)
 b.setUint8(46,unit(s.stroke));b.setUint8(47,unit((s.swimSpeed||0)*.2))
 b.setFloat32(48,s.waterY||0,true)
 b.setInt16(52,i16(s.hit?.spin*1600),true);b.setInt16(54,i16(s.hit?.pitch*10000),true)
 if(s.mode==="freefall"||s.mode==="chute")b.setUint8(52,unit(s.dive))
 if(s.mode==="jetpack"){
  // Swimming, free fall and powered flight are mutually exclusive.
  // Reuse the stroke, speed and dive channels in the same 80-byte frame.
  b.setUint8(52,s.suit?unit(s.overdrive||0):0)
  b.setUint8(53,s.suit?unit(s.hyper||0):0)
  b.setInt16(34,angle(s.pitch),true)
  b.setUint8(46,unit(s.thrust));b.setUint8(47,unit(s.boost))
 }
 if(s.lip&&s.mode==="climb"){
  b.setInt16(44,i16((s.lip.x-s.x)*1000),true)
  b.setInt16(46,i16((s.lip.y-s.y)*1000),true)
  b.setInt16(52,i16((s.lip.z-s.z)*1000),true)
 }
 b.setUint8(56,q?kindOf(q):255)
 if(!q)return
 b.setUint8(57,unit(q.damage));b.setInt16(58,angle(q.a),true)
 b.setFloat32(60,q.x,true);b.setFloat32(64,q.y,true);b.setFloat32(68,q.z,true)
 b.setInt16(72,angle(q.pitch),true);b.setInt16(74,angle(q.bank),true)
 b.setInt16(76,i16(q.armHeight*30000),true);b.setInt16(78,angle(q.steer),true)
}
function readPerson(b,flags,i,u){
 const type=b.getUint8(56),id=b.getUint8(0),epoch=b.getUint8(8),stamp=b.getUint32(4,true),bits=b.getUint8(11),paint=b.getUint8(2)
 const parked=type===255?null:{id,epoch,stamp,kind:type,vehicle:type===6?3:type,flying:type>=4,winged:type===6,helicopter:type===5,
  paint,damage:u(57),a:i(58)/10000,x:b.getFloat32(60,true),y:b.getFloat32(64,true),z:b.getFloat32(68,true),
  pitch:i(72)/10000,bank:i(74)/10000,armHeight:i(76)/30000,steer:i(78)/10000,paused:true,hand:true,
  flight:{gear:1,compression:0,onGround:true,agl:0,aoa:0,slip:0,morph:0,roll:0,brake:1,thrust:0,elevator:0,rudder:0,flaps:1,collective:0,cyclicX:0,cyclicZ:0},
  v:0,vx:0,vy:0,vz:0,lat:0,acc:0,spin:0,omega:0,bump:0,suspension:0,boost:0,rotor:.427,slip:0}
 const vehicle=b.getUint8(10),mode=actions[b.getUint8(9)],speed=i(30)/64
 const vx=i(24)/64,vy=i(26)/64,vz=i(28)/64
 const lip=bits&32&&mode==="climb"?{x:b.getFloat32(12,true)+i(44)/1000,y:b.getFloat32(16,true)+i(46)/1000,z:b.getFloat32(20,true)+i(52)/1000}:null
 const pack=mode==="jetpack"
 const hit=mode==="ragdoll"||mode==="recover"?{vx,vy,vz,spin:i(52)/1600,pitch:i(54)/10000}:null
 return {id,epoch,stamp,kind:7,paint,onFoot:true,walker:true,mode,parked,vehicle,speed,v:speed,pace:speed,
  age:b.getUint16(38,true)*.001,air:!!(flags&4),paused:!!(flags&8),grounded:!!(bits&1),wetFeet:!!(bits&2),wet:!!(bits&2),
  side:bits&4?1:-1,shield:bits&8?1:0,seat:parked?.helicopter?1.09:parked?.kind===4?1.89:vehicle===1?.84:vehicle===3?1.5:.48,down:!!hit,hit,
  x:b.getFloat32(12,true),y:b.getFloat32(16,true),z:b.getFloat32(20,true),vx,vy,vz,a:i(32)/10000,pitch:pack?i(34)/10000:0,bank:i(36)/10000,
  dive:mode==="freefall"||mode==="chute"?u(52):0,thrust:pack?u(46):0,suit:pack&&!!(bits&128),overdrive:pack&&(bits&128)?u(52):0,hyper:pack&&(bits&128)?u(53):0,
  overWater:!!(bits&64),vault:!!(bits&16),lip,open:u(40),flare:u(41),progress:u(42),door:u(43),agl:lip?0:b.getUint16(44,true)/16,stroke:lip||pack?0:u(46),swimSpeed:lip||pack?0:u(47)*5,
  waterY:b.getFloat32(48,true),depth:bits&2?Math.max(0,b.getFloat32(48,true)-b.getFloat32(16,true)):0,omega:0,steer:0,boost:pack?u(47):0,spin:0,slip:0,lat:0,acc:0,armHeight:0,bump:0,suspension:0,rotor:0,
  flying:false,flight:{agl:0}}
}

