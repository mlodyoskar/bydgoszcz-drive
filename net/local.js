import {DriveRoom} from "../server/room.js"
import {randomString,normalizeName,validCode} from "./wire.js"

// One room lives in its creator's window. There is deliberately no fetch,
// WebSocket, backend key, public address or persistence in this transport.
// A second window can use a MessagePort even in browsers which partition
// file: origins. BroadcastChannel also allows manually opened sibling tabs.
const channelName=code=>"bydgoszcz-drive.local.34."+code
const validKey=id=>typeof id==="string"&&/^[A-HJ-NP-Z2-9]{26}$/.test(id)
const allowed=e=>location.protocol==="file:"?e.origin==="null"||e.origin==="file://":e.origin===location.origin
function hostRoom(code){
 const room=new DriveRoom(),routes=new Map()
 const channel=typeof BroadcastChannel==="undefined"?null:new BroadcastChannel(channelName(code))
 let ended=false
 function add(token,request,deliver){
  if(ended||!validKey(token)||!validKey(request?.id)||!normalizeName(request.name)||!validCode(code)||code!==request.code)return
  const existing=routes.get(token)
  if(existing)return
  const socket={readyState:1,send:data=>deliver({data}),serializeAttachment(){},
   close(status,reason){
    if(socket.readyState===3)return
    socket.readyState=3;routes.delete(token)
    deliver({close:true,status,reason})
   }}
  const entry={id:request.id,open:!!request.open&&room.size===0,resume:!!request.resume,
   name:normalizeName(request.name),scenery:1,weather:Number.isInteger(request.weather)&&request.weather>=0&&request.weather<=4?request.weather:0}
  const accept=room.admit(entry)
  if(typeof accept==="string"){socket.close(4003,accept);return}
  routes.set(token,socket)
  room.add(socket,accept,entry)
 }
 function input(token,payload){
  const socket=routes.get(token)
  if(!socket)return
  if(payload?.close){
   room.remove(socket);socket.close(1000,"leave");return
  }
  const data=payload?.data
  if(typeof data==="string"||data instanceof ArrayBuffer)room.message(socket,data)
 }
 function opened(e){
  const m=e.data
  if(!allowed(e)||!e.source||!m?.localDrive||m.code!==code||!validKey(m.key)||!e.ports?.[0])return
  const port=e.ports[0],token=m.key
  port.onmessage=event=>input(token,event.data)
  add(token,{...m.join,open:false},payload=>port.postMessage(payload))
 }
 window.addEventListener("message",opened)
 if(channel)channel.onmessage=e=>{
  const m=e.data
  if(!validKey(m?.from))return
  if(m.join)add(m.from,{...m.join,open:false},payload=>channel.postMessage({to:m.from,...payload}))
  else input(m.from,m)
 }
 const watch=setInterval(()=>{
  for(const p of room.seats)if(Date.now()-p.last>46000){
   room.remove(p.socket);p.socket.close(4003,"gone")
  }
 },6000)
 function destroy(){
  if(ended)return
  ended=true
  clearInterval(watch);window.removeEventListener("message",opened)
  for(const socket of [...routes.values()]){
   socket.close(4003,"gone");room.remove(socket)
  }
  channel?.close()
 }
 return {add,input,destroy}
}

export function localSocket(entry){
 const key=randomString(26),code=entry.code
 let channel,port,host,timer,closed=false,opened=false
 const link={readyState:0,bufferedAmount:0,send(data){if(!closed)send({data})},close}
 function send(message){
  if(host)host.input(key,message.data instanceof ArrayBuffer?{data:message.data.slice(0)}:message)
  else if(port)port.postMessage(message)
  else channel?.postMessage({from:key,...message})
 }
 function clear(){
  closed=true;link.readyState=3;clearTimeout(timer)
  channel?.close();port?.close()
  host?.destroy()
 }
 function close(status=1000,reason="leave"){
  if(closed)return
  send({close:true})
  clear()
  queueMicrotask(()=>link.onclose?.({code:status,reason}))
 }
 function receive(m){
  if(closed)return
  if(m.close){clear();link.onclose?.({code:m.status,reason:m.reason});return}
  if(!opened){
   opened=true;clearTimeout(timer)
   link.readyState=1;link.onopen?.()
  }
  link.onmessage?.({data:m.data})
 }
 function broadcast(){
  if(opened||closed)return
  if(typeof BroadcastChannel!=="undefined"){
   channel=new BroadcastChannel(channelName(code))
   channel.onmessage=e=>{if(e.data?.to===key)receive(e.data)}
   channel.postMessage({from:key,join:entry})
  }
  timer=setTimeout(()=>{if(!opened)close(4003,"gone")},2300)
 }
 queueMicrotask(()=>{
  if(closed)return
  if(entry.open){
   host=hostRoom(code)
   host.add(key,entry,m=>queueMicrotask(()=>receive(m)))
  }else if(window.opener&&location.hash==="#"+code){
   const pipe=new MessageChannel()
   port=pipe.port1
   port.onmessage=e=>receive(e.data)
   try{
    window.opener.postMessage({localDrive:true,key,code,join:entry},location.protocol==="file:"?"*":location.origin,[pipe.port2])
    timer=setTimeout(()=>{port.close();port=null;broadcast()},1150)
   }catch{port.close();port=null;broadcast()}
  }else broadcast()
 })
 return link
}

