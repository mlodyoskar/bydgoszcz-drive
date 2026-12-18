import {localSocket} from "./local.js"
import {PROTOCOL,CAPACITY,kindOf,randomString,encodeAuth,poseOK,encodePose,readPose} from "./wire.js"
import {streetPacket,readStreet} from "./streetWire.js"
import {Track} from "./track.js"

// build.cjs fixes the transport at compile time. Do not select an arbitrary
// endpoint from a URL parameter or pass the owner capability to a guest.
const key=typeof __BRDA_CREATE__==="string"?__BRDA_CREATE__:""
export const multiplayerOrigin=__BRDA_LOCAL__?location.href.split("#")[0]:
 typeof __BRDA_ORIGIN__==="string"&&__BRDA_ORIGIN__||(/^https?:$/.test(location.protocol)?location.origin:"")
export const canCreate=__BRDA_LOCAL__||!!(multiplayerOrigin&&key)
export const problems={
 full:"W pokoju jest już "+CAPACITY+" graczy.",gone:__BRDA_LOCAL__?"Brak pokoju w tej przeglądarce. Otwórz drugie okno z menu gospodarza.":"Pokój jest już zamknięty. Sprawdź kod lub poproś o nowe zaproszenie.",
 invalid:"Połączenie zostało przerwane. Spróbuj ponownie.",access:"Ten plik nie może tworzyć pokoi na tym serwerze.",
 offline:__BRDA_LOCAL__?"Nie udało się połączyć okien. Otwórz pokój w tym samym profilu przeglądarki.":"Nie udało się połączyć z serwerem. Sprawdź połączenie z internetem i spróbuj ponownie.",
 version:"Wersje gry są różne. Otwórz aktualne zaproszenie.",
 replaced:"Sesja jest już otwarta w innym oknie.",duplicate:"Ta sesja jest już połączona.",
 exists:"Kod był już zajęty. Utwórz pokój jeszcze raz."
}
export function connection({player,garage,conditions,mode,emit}){
 const peers=new Map(),session=randomString(26)
 let ws=null,seq=0,ack=0,intent,timer,deadline,heartbeat,epoch=0,attempt=0,welcomed=false
 let lastSent=-Infinity,lastPacket=null,lastIn=0,syncAt=0,prevPing=0,lastKind=-1,urgentAt=-Infinity
 const net={phase:"idle",id:0,leader:0,ping:null,peers,code:"",name:"",target:null,offset:0,
   get epoch(){return epoch},
   get active(){return this.phase==="live"},
   get hosting(){return this.active&&this.id===this.leader},
   get sharing(){return this.active||this.phase==="retry"},
   get link(){return this.code?multiplayerOrigin+(__BRDA_LOCAL__?"#":"/#")+this.code:""},
   now:()=>performance.now()+net.offset,
   start,leave,tick,send,confirm(serial){ack=serial;lastSent=-Infinity},teleport(){epoch=(epoch+1)&255;lastSent=-Infinity;lastPacket=null},
   reconnect(){if(ws&&net.sharing)ws.close(4100,"retry")}
 }
 function state(phase,reason){
  net.phase=phase
  emit({t:"status",phase,reason})
 }
 function clear(depart=false){
  seq++
  clearTimeout(timer);clearTimeout(deadline);clearInterval(heartbeat)
  if(ws){
   ws.onclose=ws.onmessage=ws.onerror=ws.onopen=null
   const closing=ws
   if(depart&&closing.readyState===1){
    try{closing.send(JSON.stringify({t:"leave"}))}catch{}
    setTimeout(()=>{if(closing.readyState<2)closing.close(1000,"leave")},1200)
   }else try{closing.close(1000,"leave")}catch{}
  }
  ws=null
 }
 function leave(why){
  clear(!why&&net.active)
  intent=null;welcomed=false;attempt=0
  net.id=net.leader=0;net.code="";net.ping=net.target=null
  peers.clear();lastPacket=null
  state("idle",why)
 }
 function start(name,code){
  leave()
  intent={name,code:code||randomString(10),create:!code}
  net.name=name
  open()
 }
 function open(){
  clear()
  if(!multiplayerOrigin||!intent){leave("offline");return}
  const index=seq
  state(welcomed?"retry":"opening")
  try{
   if(__BRDA_LOCAL__)ws=localSocket({name:intent.name,code:intent.code,weather:conditions.current(),id:session,open:intent.create,resume:welcomed})
   else ws=new WebSocket(multiplayerOrigin.replace(/^http/,"ws")+"/live",[PROTOCOL,encodeAuth({
    name:intent.name,code:intent.code,scenery:1,weather:conditions.current(),id:session,
    auth:intent.create?key:"",resume:welcomed
   })])
  }catch{leave("offline");return}
  ws.binaryType="arraybuffer"
  const dropped=()=>{
   if(index!==seq)return
   clear()
   if(attempt>=(welcomed?7:2)){leave("offline");return}
   state(welcomed?"retry":"opening")
   timer=setTimeout(open,Math.min(7000,420*2**attempt++)+Math.random()*180)
  }
  deadline=setTimeout(dropped,13000)
  ws.onclose=e=>{
   if(index!==seq)return
   if(e.code===4001||e.code===4002||e.code===4003){leave(problems[e.reason]?e.reason:"invalid");return}
   dropped()
  }
  ws.onmessage=e=>{
   if(index!==seq)return
   lastIn=performance.now()
   if(e.data==="!")return
   if(typeof e.data!=="string"){
    if(streetPacket(e.data)&&net.active){
     const frame=readStreet(e.data)
     if(frame)emit({t:"flow",frame,now:lastIn})
     return
    }
    if(!poseOK(e.data))return
    const pose=readPose(e.data),peer=peers.get(pose.id)
    if(!peer||pose.id===net.id)return
    const first=!peer.track.last
    peer.track.push(pose,lastIn)
    if(first)emit({t:"first",peer})
    return
   }
   let m
   try{m=JSON.parse(e.data)}catch{return}
   if(m.t==="error"){
    if(welcomed&&m.error==="gone"&&attempt<5){dropped();return}
    leave(m.error);return
   }
   if(m.t==="hello"){
    clearTimeout(deadline)
    const again=welcomed
    ack=0;net.id=m.id;net.leader=m.leader;net.code=intent.code
    net.target=m.target;net.offset=m.time-lastIn;net.ping=null
    if(!again)peers.clear()
    const active=new Set(m.people.map(p=>p.id))
    for(const id of peers.keys())if(!active.has(id))peers.delete(id)
    for(const p of m.people)upsert(p)
    net.name=peers.get(net.id).name
    intent.name=net.name
    welcomed=true;attempt=0;syncAt=0;prevPing=0
    state("live")
    emit({...m,again,create:intent.create})
    net.teleport();tick(lastIn);send({t:"street"})
    syncAt=lastIn;send({t:"sync",at:lastIn})
    heartbeat=setInterval(()=>{
     const now=performance.now()
     if(now-lastIn>31000&&!document.hidden){dropped();return}
     if(now-syncAt>6400||(!prevPing&&now-syncAt>750)){syncAt=now;send({t:"sync",at:now})}
     if(now-lastSent>4200)tick(now)
    },1000)
    return
   }
   if(!net.active)return
   if(m.t==="sync"){
    const lag=lastIn-m.at
    if(lag<0||lag>5000)return
    const delta=m.time-(m.at+lastIn)/2
    if(!prevPing||lag<prevPing*1.6)net.offset=prevPing?net.offset*.6+delta*.4:delta
    prevPing=lag;net.ping=Math.round(lag)
   }else if(m.t==="joined"){
    upsert(m.player);net.leader=m.leader
    lastPacket=null;lastSent=-Infinity
   }else if(m.t==="left"){
    m.peer=peers.get(m.id);peers.delete(m.id);net.leader=m.leader
   }else if(m.t==="settings")net.target=m.target
   emit(m)
  }
 }
 function upsert(p){
  const old=peers.get(p.id)
  if(old&&old.joined===p.joined){Object.assign(old,p);return}
  peers.set(p.id,{...p,track:new Track()})
 }
 function send(message){
  if(!net.active||ws?.readyState!==1||ws.bufferedAmount>16384)return false
  ws.send(message instanceof ArrayBuffer?message:JSON.stringify(message))
  return true
 }
 function tick(now,urgent=false){
  if(!net.active)return
  const kind=kindOf(player)
  if(kind!==lastKind){lastKind=kind;net.teleport()}
  if(urgent&&now-urgentAt>=86)urgentAt=now
  else if(now-lastSent<54)return
  const paused=mode()!=="drive"||document.hidden
  if(lastPacket&&peers.size===1&&now-lastSent<950)return
  const packet=encodePose(player,garage.paint(),epoch,paused,ack)
  const bytes=new Uint8Array(packet)
  if(lastPacket&&now-lastSent<4000&&bytes.every((x,i)=>lastPacket[i]===x))return
  if(send(packet)){lastPacket=bytes;lastSent=now}
 }
 window.addEventListener("pagehide",e=>{if(!e.persisted)leave()})
 window.addEventListener("online",()=>{if(intent&&net.phase==="retry")open()})
 return net
}
