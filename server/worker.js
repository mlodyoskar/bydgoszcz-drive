import {DurableObject} from "cloudflare:workers"
import {PROTOCOL,CAPACITY,validCode,decodeAuth} from "../net/wire.js"
import {DriveRoom} from "./room.js"

// No accounts, cookies or public room index. An installation can open a room.
// An invite only gives access to the current session and the guest build.
const privacy={
 "Cache-Control":"private, no-store","Referrer-Policy":"no-referrer",
 "X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY",
 "X-Robots-Tag":"noindex, nofollow, noarchive","Cross-Origin-Resource-Policy":"same-origin",
 "Permissions-Policy":"geolocation=(), microphone=(), camera=(), payment=()"
}
const reply=(status,t)=>Response.json({error:t},{status,headers:privacy})
const headers={Upgrade:"websocket","Sec-WebSocket-Protocol":PROTOCOL}
const accept=(socket,protocol=PROTOCOL)=>new Response(null,{status:101,webSocket:socket,
 headers:{...headers,"Sec-WebSocket-Protocol":protocol}})
function deny(error,protocol){
 const [client,server]=Object.values(new WebSocketPair())
 server.accept()
 server.send(JSON.stringify({t:"error",error}))
 server.close(4003,error)
 return accept(client,protocol)
}
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,"0")).join("")
const stub=(env,code)=>env.ROOMS.getByName(code,{locationHint:"eeur"})
async function asset(env,path,type){
 const r=await env.ASSETS.fetch("https://assets.local/"+path)
 if(!r.ok)return reply(404,"missing")
 const h=new Headers(privacy)
 h.set("Content-Type",type)
 if(r.headers.has("content-length"))h.set("Content-Length",r.headers.get("content-length"))
 return new Response(r.body,{headers:h})
}
export default {
 async fetch(req,env){
  const u=new URL(req.url),path=u.pathname
  if(req.method!=="GET")return reply(405,"method")
  if(path==="/live"&&req.headers.get("Upgrade")?.toLowerCase()==="websocket"){
   const origin=req.headers.get("Origin")
   if(origin&&origin!=="null"&&origin!==u.origin)return reply(403,"origin")
   const offered=req.headers.get("Sec-WebSocket-Protocol")
   const version=offered?.split(",")[0]
   if(version==="brda.1"||version==="brda.2")return deny("version",version)
   const entry=decodeAuth(offered)
   if(!entry)return reply(400,"version")
   const open=entry.auth.length===40&&!!env.OPEN_HASH&&env.OPEN_HASH.length===64&&
    crypto.subtle.timingSafeEqual(new TextEncoder().encode(await digest(entry.auth)),new TextEncoder().encode(env.OPEN_HASH))
   if(entry.auth&&!open)return deny("access")
   delete entry.auth
   entry.open=open
   return stub(env,entry.code).fetch(new Request("https://room.internal/live",{
    headers:{...headers,"x-entry":encodeURIComponent(JSON.stringify(entry))}
   }))
  }
  if(path==="/")return asset(env,"invite.html","text/html; charset=utf-8")
  if(path==="/health")return Response.json({ok:true,protocol:PROTOCOL,capacity:CAPACITY},{headers:privacy})
  if(path==="/robots.txt")return new Response("User-agent: *\nDisallow: /",{headers:privacy})
  if(path==="/favicon.ico")return new Response(null,{status:204,headers:privacy})
  if(path==="/join"||/^\/pack\/[0-9]{1,2}$/.test(path)){
   const code=req.headers.get("X-Brda-Code")
   if(!validCode(code))return reply(403,"code")
   const count=await stub(env,code).count()
   if(!count)return reply(404,"gone")
   const phone=req.headers.get("X-Brda-Profile")==="phone1"
   if(path==="/join"){
    if(count>=CAPACITY)return reply(409,"full")
    return asset(env,phone?"mobile.json":"bundle.json","application/json")
   }
   return asset(env,(phone?"mobile-":"piece-")+path.slice(6)+".bin","application/octet-stream")
  }
  return reply(404,"missing")
 }
}

// Socket attachments survive hibernation. Positions are transient and never
// written to a player database. A new room starts empty after the last socket.
export class BrdaRoom extends DurableObject{
 constructor(ctx,env){
  super(ctx,env)
  this.room=new DriveRoom(Date.now,ctx.storage.kv)
  for(const ws of ctx.getWebSockets()){
   const seat=ws.deserializeAttachment()
   if(seat&&ws.readyState===1)this.room.restore(ws,seat)
  }
  this.room.recover()
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("?","!"))
 }
 count(){return this.room.size}
 fetch(req){
  const entry=JSON.parse(decodeURIComponent(req.headers.get("x-entry")))
  const seat=this.room.admit(entry)
  if(typeof seat==="string")return deny(seat)
  const [client,ws]=Object.values(new WebSocketPair())
  this.ctx.acceptWebSocket(ws)
  this.room.add(ws,seat,entry)
  return accept(client)
 }
 webSocketMessage(ws,data){this.room.message(ws,data)}
 webSocketClose(ws){
  try{ws.close(1000,"ok")}catch{}
  this.room.remove(ws)
 }
 webSocketError(ws){this.room.remove(ws);try{ws.close(1011,"error")}catch{}}
}
